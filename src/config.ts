const ENV_VARIABLES = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  appId: 'VITE_FIREBASE_APP_ID',
} as const;

export type FirebaseConfig = Record<keyof typeof ENV_VARIABLES, string>;

export function parseFirebaseConfig(env: Record<string, unknown>): FirebaseConfig {
  const config: Partial<FirebaseConfig> = {};
  const missing: string[] = [];

  for (const [key, name] of Object.entries(ENV_VARIABLES) as [keyof FirebaseConfig, string][]) {
    const value = env[name];

    if (typeof value === 'string' && value.trim()) {
      config[key] = value.trim();
    } else {
      missing.push(name);
    }
  }

  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }

  return config as FirebaseConfig;
}
