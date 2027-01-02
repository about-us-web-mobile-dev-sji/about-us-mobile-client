// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// Règles d'architecture : voir README, « Architecture ».
const FEATURES = ['auth', 'chat', 'documents', 'offline', 'onboarding', 'settings'];

const layer = (name) => ({
  group: [`@/src/features/*/${name}/**`],
  message: `Cette couche ne dépend pas de ${name}/ (règle de dépendance, voir README).`,
});
const frameworks = {
  group: ['react', 'react-native', 'expo-*', 'axios', '@/src/core/http/**', '@/src/app.module'],
  message: 'Le domaine et les cas d’usage ne connaissent ni React, ni Expo, ni axios.',
};
const composition = {
  group: ['@/src/app.module'],
  message: 'Seuls les view models lisent la composition (src/app.module.ts).',
};
const httpInPresentation = {
  group: ['axios', '@/src/core/http/**'],
  message: 'La présentation passe par les cas d’usage, jamais par le client HTTP.',
};

const RULES_BY_LAYER = {
  domain: [layer('application'), layer('infrastructure'), layer('presentation'), frameworks],
  application: [layer('infrastructure'), layer('presentation'), frameworks],
  infrastructure: [layer('application'), layer('presentation'), composition],
  presentation: [layer('infrastructure'), httpInPresentation],
};

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*'] },
  {
    files: ['src/core/**', 'src/shared/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/src/features/*', '@/src/app.module'], message: 'core et shared ne dépendent d’aucune feature.' }] },
      ],
    },
  },
  ...FEATURES.flatMap((feature) => {
    const otherFeatures = {
      group: FEATURES.filter((other) => other !== feature).map((other) => `@/src/features/${other}/**`),
      message: 'Passez par le index.ts de l’autre feature.',
    };
    return [
      {
        files: [`src/features/${feature}/**`],
        rules: { 'no-restricted-imports': ['error', { patterns: [otherFeatures] }] },
      },
      ...Object.entries(RULES_BY_LAYER).map(([name, patterns]) => ({
        files: [`src/features/${feature}/${name}/**`],
        rules: { 'no-restricted-imports': ['error', { patterns: [otherFeatures, ...patterns] }] },
      })),
      {
        // Les view models sont les seuls à lire la composition.
        files: [`src/features/${feature}/presentation/view-models/**`],
        rules: { 'no-restricted-imports': ['error', { patterns: [otherFeatures, layer('infrastructure'), httpInPresentation] }] },
      },
    ];
  }),
]);
