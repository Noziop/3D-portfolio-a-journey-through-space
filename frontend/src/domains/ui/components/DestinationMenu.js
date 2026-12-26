import { Device } from '@/config/device';

// Ordre de lecture du portfolio
const ORDER = ['Terre', 'Mercure', 'Vénus', 'Mars', 'Jupiter', 'Saturne', 'Lune'];

/**
 * Menu des rubriques, toujours visible : la façon principale de se déplacer.
 */
export class DestinationMenu {
  constructor(bodies, onSelect, onLand) {
    this.landable = null;
    this.root = document.createElement('nav');
    this.root.setAttribute('aria-label', 'Destinations');
    const side = Device.small ? 0 : 150; // le radar occupe le coin sur grand écran
    this.root.style.cssText = `position:fixed;left:${side}px;right:${side}px;`
      + 'bottom:calc(12px + env(safe-area-inset-bottom));z-index:6;'
      + 'display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;'
      + 'font:13px system-ui,sans-serif;color:#fff';

    this.landButton = document.createElement('button');
    this.landButton.type = 'button';
    this.landButton.hidden = true;
    this.landButton.style.cssText = 'pointer-events:auto;cursor:pointer;padding:10px 22px;color:#08101f;'
      + 'background:#fff;border:0;border-radius:999px;font:600 14px system-ui,sans-serif';
    this.landButton.addEventListener('click', () => {
      this.landButton.blur();
      onLand();
    });

    this.status = document.createElement('div');
    this.status.setAttribute('role', 'status');
    this.status.style.cssText = 'text-shadow:0 0 4px #000;min-height:18px';

    const list = document.createElement('div');
    // Petit écran : une seule rangée que l'on fait défiler au doigt
    list.style.cssText = Device.small
      ? 'display:flex;gap:6px;overflow-x:auto;max-width:100%;padding:0 10px;'
        + 'box-sizing:border-box;pointer-events:auto;scrollbar-width:none'
      : 'display:flex;flex-wrap:wrap;justify-content:center;gap:6px';

    for (const name of ORDER) {
      const body = bodies.find((candidate) => candidate.name === name);
      if (!body) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = body.section;
      button.title = body.name;
      button.style.cssText = 'flex:none;pointer-events:auto;cursor:pointer;padding:10px 14px;color:#fff;'
        + 'background:rgba(10,14,30,.75);border:1px solid rgba(255,255,255,.3);'
        + 'border-radius:999px;font:inherit';
      button.addEventListener('click', () => {
        button.blur(); // sinon Espace (boost) relancerait le voyage
        onSelect(body);
      });
      list.appendChild(button);
    }

    this.root.append(this.landButton, this.status, list);
    document.body.appendChild(this.root);
  }

  /** Propose de se poser sur `body`, ou retire la proposition */
  setLanding(body) {
    if (body === this.landable) return;
    this.landable = body;
    this.landButton.hidden = !body;
    if (body) {
      this.landButton.textContent = `Se poser sur ${body.name} : ${body.section}`
        + (Device.touch ? '' : ' (Entrée)');
    }
  }

  setStatus(text) {
    this.status.textContent = text;
  }

  dispose() {
    this.root.remove();
  }
}
