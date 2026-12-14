import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.vidguknys.app',
  appName: 'Відгукнись',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
