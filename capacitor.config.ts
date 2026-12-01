import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tamnova.hospitality',
  appName: 'TAMNOVA',
  webDir: 'public',
  server: {
    url: 'https://tamnova-pms-production.up.railway.app',

    cleartext: true
  }
};

export default config;