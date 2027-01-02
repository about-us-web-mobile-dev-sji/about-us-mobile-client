// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const FEATURES = ['auth', 'chat', 'documents', 'offline', 'onboarding', 'settings'];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  // Règles d'architecture (voir README, « Project structure »).
  {
    files: ['src/core/**', 'src/shared/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/src/features/*'], message: 'core et shared ne dépendent d’aucune feature.' }] },
      ],
    },
  },
  ...FEATURES.flatMap((feature) => {
    const otherFeature = {
      group: FEATURES.filter((other) => other !== feature).map((other) => `@/src/features/${other}/**`),
      message: 'Passez par le index.ts de l’autre feature.',
    };
    const infrastructure = {
      group: ['@/src/features/*/infrastructure/**', '@/src/core/api/*'],
      message: 'Un écran passe par application/ (hooks, dépôts), jamais par l’infrastructure.',
    };
    return [
      {
        files: [`src/features/${feature}/**`],
        rules: { 'no-restricted-imports': ['error', { patterns: [otherFeature] }] },
      },
      {
        files: [`src/features/${feature}/presentation/**`],
        rules: { 'no-restricted-imports': ['error', { patterns: [otherFeature, infrastructure] }] },
      },
    ];
  }),
]);
