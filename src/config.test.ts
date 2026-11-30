import { describe, expect, it } from 'vitest';
import { parseFirebaseConfig } from './config';

const env = {
  VITE_FIREBASE_API_KEY: 'key',
  VITE_FIREBASE_AUTH_DOMAIN: 'app.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: ' app ',
  VITE_FIREBASE_APP_ID: 'app-id',
};

describe('parseFirebaseConfig', () => {
  it('maps environment variables to the Firebase config', () => {
    expect(parseFirebaseConfig(env)).toEqual({
      apiKey: 'key',
      authDomain: 'app.firebaseapp.com',
      projectId: 'app',
      appId: 'app-id',
    });
  });

  it('lists every missing or blank variable', () => {
    expect(() => parseFirebaseConfig({ ...env, VITE_FIREBASE_API_KEY: ' ', VITE_FIREBASE_APP_ID: undefined })).toThrow(
      'Missing environment variables: VITE_FIREBASE_API_KEY, VITE_FIREBASE_APP_ID',
    );
  });
});
