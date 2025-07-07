// src/controllers/UIController.js
import { UIConfig } from '@/config';
import { MessageConfig } from '@/config';

export class UIController {
  constructor() {
    this.messageElement = null;
    this.loadingScreen = null;
    this.progressBar = null;
    this.progressFill = null;
    this.statusElement = null;
    this.hideTimeout = null;

    this.createLoadingScreen();
  }

  createLoadingScreen() {
    const config = UIConfig.loadingScreen;

    this.loadingScreen = document.createElement('div');
    this.loadingScreen.style.position = 'fixed';
    this.loadingScreen.style.top = '0';
    this.loadingScreen.style.left = '0';
    this.loadingScreen.style.width = '100%';
    this.loadingScreen.style.height = '100%';
    this.loadingScreen.style.backgroundColor = config.backgroundColor;
    this.loadingScreen.style.display = 'flex';
    this.loadingScreen.style.flexDirection = 'column';
    this.loadingScreen.style.justifyContent = 'center';
    this.loadingScreen.style.alignItems = 'center';
    this.loadingScreen.style.zIndex = '2000';

    const title = document.createElement('h1');
    title.textContent = config.titleText;
    title.style.color = config.titleColor;
    title.style.marginBottom = '20px';
    title.style.fontFamily = config.fontFamily;

    this.statusElement = document.createElement('div');
    this.statusElement.textContent = config.defaultStatus;
    this.statusElement.style.color = config.statusColor;
    this.statusElement.style.fontFamily = config.fontFamily;
    this.statusElement.style.fontSize = '18px';
    this.statusElement.style.marginBottom = '30px';
    this.statusElement.style.textAlign = 'center';
    this.statusElement.style.minHeight = '24px';
    this.statusElement.style.transition = `opacity ${config.transitions.statusFade}ms`;

    this.progressBar = document.createElement('div');
    this.progressBar.style.width = config.progressBarWidth;
    this.progressBar.style.height = config.progressBarHeight;
    this.progressBar.style.backgroundColor = config.progressBarBackground;
    this.progressBar.style.borderRadius = '5px';
    this.progressBar.style.overflow = 'hidden';

    this.progressFill = document.createElement('div');
    this.progressFill.style.width = '0%';
    this.progressFill.style.height = '100%';
    this.progressFill.style.backgroundColor = config.progressFillColor;
    this.progressFill.style.transition = 'width 0.3s';

    this.progressBar.appendChild(this.progressFill);
    this.loadingScreen.appendChild(title);
    this.loadingScreen.appendChild(this.statusElement);
    this.loadingScreen.appendChild(this.progressBar);
  }

  showLoadingScreen() {
    if (!this.loadingScreen) {
      this.createLoadingScreen();
    }
    document.body.appendChild(this.loadingScreen);
  }

  hideLoadingScreen() {
    if (this.loadingScreen && this.loadingScreen.parentNode) {
      const config = UIConfig.loadingScreen;
      this.loadingScreen.style.transition = `opacity ${config.transitions.screenFade}ms`;
      this.loadingScreen.style.opacity = '0';
      setTimeout(() => {
        if (this.loadingScreen.parentNode) {
          this.loadingScreen.parentNode.removeChild(this.loadingScreen);
        }
      }, config.transitions.screenFade);
    }
  }

  updateLoadingStatus(stage) {
    if (!this.statusElement) return;

    const message = this.getMessageForStage(stage);

    // Animation de transition
    const config = UIConfig.loadingScreen;
    this.statusElement.style.opacity = '0';
    setTimeout(() => {
      this.statusElement.textContent = message;
      this.statusElement.style.opacity = '1';
    }, config.transitions.statusFade);
  }

  getMessageForStage(stage) {
    const messages = MessageConfig.loadingMessages.start[stage] || [];
    if (messages.length === 0) return "Chargement en cours...";

    return messages[Math.floor(Math.random() * messages.length)];
  }

  updateLoadingProgress(percentage) {
    if (this.progressFill) {
      this.progressFill.style.width = `${percentage}%`;
    }
  }

  showAmbientMessage() {
    const messages = MessageConfig.loadingMessages.ambient || [];
    if (messages.length === 0) return;

    const message = messages[Math.floor(Math.random() * messages.length)];
    this.showMessage(message, 8000);
  }

  showMessage(message, duration = UIConfig.gameMessages.defaultDuration) {
    if (!this.messageElement) {
      const config = UIConfig.gameMessages;

      this.messageElement = document.createElement('div');
      this.messageElement.style.position = 'fixed';
      this.messageElement.style.bottom = config.position.bottom;
      this.messageElement.style.left = '50%';
      this.messageElement.style.transform = 'translateX(-50%)';
      this.messageElement.style.backgroundColor = config.backgroundColor;
      this.messageElement.style.color = config.textColor;
      this.messageElement.style.padding = config.padding;
      this.messageElement.style.borderRadius = config.borderRadius;
      this.messageElement.style.fontFamily = UIConfig.loadingScreen.fontFamily;
      this.messageElement.style.zIndex = '1000';
      this.messageElement.style.transition = `opacity ${config.transition}ms`;

      document.body.appendChild(this.messageElement);
    }

    this.messageElement.textContent = message;
    this.messageElement.style.opacity = '1';

    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }

    if (duration > 0) {
      this.hideTimeout = setTimeout(() => this.hideMessage(), duration);
    }
  }

  hideMessage() {
    if (this.messageElement) {
      this.messageElement.style.opacity = '0';
    }
  }
}
