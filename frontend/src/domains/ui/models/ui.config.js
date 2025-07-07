// src/config/ui.config.js
export const UIConfig = {
    loadingScreen: {
      backgroundColor: 'rgba(0,0,0,0.9)',
      titleColor: '#ffffff',
      titleText: 'Préparation de l\'univers...',
      statusColor: '#3399ff',
      defaultStatus: 'Initialisation...',
      progressBarWidth: '60%',
      progressBarHeight: '10px',
      progressBarBackground: '#333333',
      progressFillColor: '#3399ff',
      transitions: {
        statusFade: 300,  // ms
        screenFade: 500   // ms
      },
      fontFamily: 'Arial, sans-serif'
    },

    gameMessages: {
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      textColor: 'white',
      padding: '10px 20px',
      borderRadius: '5px',
      position: {
        bottom: '30px'
      },
      defaultDuration: 3000,  // ms
      transition: 300         // ms
    }
  };
