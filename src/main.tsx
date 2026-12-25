import React from 'react';
import {
  Capacitor,
  SystemBars,
  SystemBarsStyle,
} from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { upgradeOldPin } from './services/appLock';
import { applyTheme, getTheme } from './services/theme';

applyTheme(getTheme());

if (Capacitor.isNativePlatform()) {
  Promise.allSettled([
    SystemBars.setStyle({ style: SystemBarsStyle.Dark }),
    StatusBar.setStyle({ style: Style.Dark }),
  ]).catch((error) => {
    console.warn('Could not configure Android system bars:', error);
  });
}

// A PIN saved by an older version is swapped for a hash before anything is drawn.
upgradeOldPin()
  .catch((error) => console.warn('Could not upgrade the saved PIN:', error))
  .finally(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
