const fs = require('node:fs');
const path = require('node:path');

function getLocalEnvValue(name) {
  if (process.env[name]) {
    return process.env[name];
  }

  for (const filename of ['.env.local', '.env']) {
    const envPath = path.join(__dirname, filename);
    if (!fs.existsSync(envPath)) {
      continue;
    }

    const line = fs
      .readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .find((entry) => new RegExp(`^\\s*${name}\\s*=`).test(entry));

    if (line) {
      const value = line.slice(line.indexOf('=') + 1).trim();
      const localValue = value.replace(/^(['"])(.*)\1$/, '$2');
      if (localValue) {
        return localValue;
      }
    }
  }

  return undefined;
}

module.exports = ({ config }) => {
  const projectId = getLocalEnvValue('EAS_PROJECT_ID');
  const webClientId = getLocalEnvValue('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID');
  const iosClientId = getLocalEnvValue('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID');
  const extra = {
    ...config.extra,
    eas: { ...config.extra.eas },
  };

  if (projectId) {
    extra.eas.projectId = projectId;
  } else {
    delete extra.eas.projectId;
  }

  const googleAuthOptions = {
    ...(webClientId ? { webClientId } : {}),
    ...(iosClientId ? { iosClientId } : {}),
  };

  return {
    ...config,
    extra,
    plugins: [
      ...config.plugins,
      ['react-native-google-auth', googleAuthOptions],
    ],
  };
};
