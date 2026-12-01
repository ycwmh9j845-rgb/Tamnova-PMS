import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tamnova.hospitality',
  appName: 'TAMNOVA',
  webDir: 'public',
  server: {
    url: 'https://railway.app',

    cleartext: true
  }
};

export default config;
