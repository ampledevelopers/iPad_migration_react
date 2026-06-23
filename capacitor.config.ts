import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ample.icare',
  appName: 'iCare Ample',
  webDir: 'dist',
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    backgroundColor: '#f2f2f7',
  },
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
  },
};

export default config;
