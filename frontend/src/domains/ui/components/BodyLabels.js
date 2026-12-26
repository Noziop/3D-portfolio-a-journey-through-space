import * as THREE from 'three';
import { Device } from '@/config/device';

const MARGIN_X = Device.small ? 60 : 90;
const MARGIN_Y = 36;
const MARGIN_BOTTOM = 160; // place du menu et du bouton « Se poser »
const LINE_HEIGHT = 40;

/**
 * Étiquettes des astres. Hors champ, elles restent au bord de l'écran avec une
 * flèche indiquant la direction à prendre.
 */
export class BodyLabels {
  constructor(bodies, onSelect) {
    this.onSelect = onSelect;
    this.container = document.createElement('div');
    this.container.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5';
    this.labels = bodies.map((body) => this.createLabel(body));
    document.body.appendChild(this.container);
    this.point = new THREE.Vector3();
  }

  createLabel(body) {
    const element = document.createElement('div');
    element.style.cssText = 'position:absolute;left:0;top:0;transform:translate(-50%,-50%);'
      + `text-align:center;white-space:nowrap;font:${Device.small ? 11 : 13}px/1.3 system-ui,sans-serif;`
      + 'color:#fff;text-shadow:0 0 4px #000,0 0 8px #000;'
      + 'pointer-events:auto;cursor:pointer;padding:4px 8px';
    element.addEventListener('click', () => this.onSelect(body));

    const title = document.createElement('div');
    title.style.fontWeight = '600';
    const detail = document.createElement('div');
    detail.style.cssText = 'font-size:11px;opacity:.7';
    element.append(title, detail);
    this.container.appendChild(element);

    const text = body.section ? `${body.name} · ${body.section}` : body.name;
    return { body, element, title, detail, text };
  }

  update(camera) {
    camera.updateMatrixWorld();
    const width = window.innerWidth;
    const height = window.innerHeight;
    const focal = height / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const placed = [];

    for (const label of this.labels) {
      const { body } = label;
      const distance = camera.position.distanceTo(body.position);
      const view = this.point.copy(body.position).applyMatrix4(camera.matrixWorldInverse);
      const inFront = view.z < 0;

      let x = width / 2 + (view.x / -view.z) * focal;
      let y = height / 2 - (view.y / -view.z) * focal;
      let arrow = '';
      const onScreen = inFront && x > 0 && x < width && y > 0 && y < height;

      // Petit écran : le menu suffit, on n'affiche que les astres visibles
      label.visible = onScreen || !Device.small;
      label.element.hidden = !label.visible;
      if (!label.visible) continue;

      if (onScreen) {
        y -= (body.size / -view.z) * focal + 24; // au-dessus de l'astre
      } else {
        const dx = view.x || 0;
        const dy = view.y || (view.x ? 0 : -1);
        const scale = Math.min(
          (width / 2 - MARGIN_X) / Math.abs(dx || 1e-6),
          (height / 2 - (dy < 0 ? MARGIN_BOTTOM : MARGIN_Y)) / Math.abs(dy || 1e-6)
        );
        x = width / 2 + dx * scale;
        y = height / 2 - dy * scale;
        arrow = Math.abs(dx) * height > Math.abs(dy) * width
          ? (dx > 0 ? '▶ ' : '◀ ')
          : (dy > 0 ? '▲ ' : '▼ ');
      }

      label.x = THREE.MathUtils.clamp(x, MARGIN_X, width - MARGIN_X);
      label.y = THREE.MathUtils.clamp(y, MARGIN_Y, height - MARGIN_BOTTOM);
      this.setText(label.title, arrow + label.text);
      this.setText(label.detail, `${Math.max(0, Math.round(distance - body.size))} u`);
    }

    // Écarter les étiquettes qui se chevauchent, en remontant depuis le bas
    // pour ne jamais recouvrir le menu
    for (const label of this.labels.filter((l) => l.visible).sort((a, b) => b.y - a.y)) {
      let other;
      while ((other = placed.find((o) =>
        Math.abs(label.x - o.x) < 160 && Math.abs(label.y - o.y) < LINE_HEIGHT))) {
        label.y = other.y - LINE_HEIGHT;
      }
      placed.push(label);
      label.element.style.left = `${label.x}px`;
      label.element.style.top = `${label.y}px`;
    }
  }

  setText(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }

  dispose() {
    this.container.remove();
  }
}
