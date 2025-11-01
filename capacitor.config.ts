import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bosswallet.app',
  appName: 'Boss Wallet',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#0A0E27",
      showSpinner: true,
      spinnerColor: "#9D4EDD"
    }
  }
};

export default config;
