import * as CANNON from 'cannon-es';
import { UniverseConfig } from '@/config';

export class NavigationService {
  constructor(spaceship) {
    // Stocker à la fois le vaisseau et son corps physique
    this.spaceship = spaceship;
    this.spaceshipBody = spaceship.getBody();

    this.keys = {
      // Déplacement
      forward: false,    // Flèche haut
      backward: false,   // Flèche bas
      left: false,       // Flèche gauche
      right: false,      // Flèche droite
      ascend: false,     // Shift
      descend: false,    // Ctrl

      // Rotation
      pitchUp: false,    // Z
      pitchDown: false,  // S
      rollLeft: false,   // Q
      rollRight: false,  // D
      yawLeft: false,    // Flèche gauche
      yawRight: false,   // Flèche droite

      // Boost
      boost: false       // Espace
    };

    // Configuration physique
    this.spaceshipBody.linearDamping = 0.85;
    this.spaceshipBody.angularDamping = 0.95;

    // Variables de lissage
    this.currentPitch = 0;
    this.currentRoll = 0;
    this.currentYaw = 0;
    this.lerpFactor = 0.08; // Légèrement réduit pour des transitions plus douces

    // Événements clavier
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
    // Le relâchement n'est pas reçu si la fenêtre perd le focus
    window.addEventListener('blur', () => this.releaseKeys());
  }

  releaseKeys() {
    for (const key of Object.keys(this.keys)) this.keys[key] = false;
  }

  // La barre espace est repérée par sa position : avec AltGr, e.key change
  keyName(e) {
    return e.code === 'Space' ? ' ' : e.key.toLowerCase();
  }

  onKeyDown(e) {
    // Les touches destinées à un bouton ou à une page ne pilotent pas
    if (e.target.closest?.('button, a, dialog')) return;
    switch(this.keyName(e)) {
      case 'arrowdown': this.keys.forward = true; break;
      case 'arrowup': this.keys.backward = true; break;
      case 'arrowleft': this.keys.yawLeft = true; break;
      case 'arrowright': this.keys.yawRight = true; break;
      case 'shift': this.keys.ascend = true; break;
      case 'control': this.keys.descend = true; break;
      case 'z': this.keys.pitchUp = true; break;
      case 's': this.keys.pitchDown = true; break;
      case 'd': this.keys.rollLeft = true; break;
      case 'q': this.keys.rollRight = true; break;
      case ' ':
        this.keys.boost = true;
        e.preventDefault();
        break;
    }
  }

  onKeyUp(e) {
    switch(this.keyName(e)) {
      case 'arrowdown': this.keys.forward = false; break;
      case 'arrowup': this.keys.backward = false; break;
      case 'arrowleft': this.keys.yawLeft = false; break;
      case 'arrowright': this.keys.yawRight = false; break;
      case 'shift': this.keys.ascend = false; break;
      case 'control': this.keys.descend = false; break;
      case 'z': this.keys.pitchUp = false; break;
      case 's': this.keys.pitchDown = false; break;
      case 'd': this.keys.rollLeft = false; break;
      case 'q': this.keys.rollRight = false; break;
      case ' ':
        this.keys.boost = false;
        e.preventDefault();
        break;
    }
  }

  update(delta) {
    if (!this.spaceshipBody) return;

    // Paramètres de base
    const baseSpeed = UniverseConfig.spaceship.baseForce || 1.0;
    const boostMultiplier = UniverseConfig.spaceship.boostForce || 2.0;

    // ROTATIONS - Calcul des angles cibles
    const targetPitch = (this.keys.pitchUp ? 1 : 0) - (this.keys.pitchDown ? 1 : 0);
    const targetRoll = (this.keys.rollLeft ? 1 : 0) - (this.keys.rollRight ? 1 : 0);
    const targetYaw = (this.keys.yawLeft ? 1 : 0) - (this.keys.yawRight ? 1 : 0);

    // Lissage des rotations
    this.currentPitch += (targetPitch - this.currentPitch) * this.lerpFactor;
    this.currentRoll += (targetRoll - this.currentRoll) * this.lerpFactor;
    this.currentYaw += (targetYaw - this.currentYaw) * this.lerpFactor;

    // IMPORTANT: Sauvegarder la position avant d'appliquer les rotations
    const currentPos = this.spaceshipBody.position.clone();

    // Appliquer les rotations
    const rotationSpeed = 0.05;

    const pitchQuat = new CANNON.Quaternion();
    pitchQuat.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), this.currentPitch * rotationSpeed);

    const yawQuat = new CANNON.Quaternion();
    yawQuat.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), this.currentYaw * rotationSpeed);

    const rollQuat = new CANNON.Quaternion();
    rollQuat.setFromAxisAngle(new CANNON.Vec3(0, 0, 1), this.currentRoll * rotationSpeed);

    const rotQuat = new CANNON.Quaternion();
    rotQuat.copy(yawQuat);
    rotQuat.mult(pitchQuat, rotQuat);
    rotQuat.mult(rollQuat, rotQuat);

    this.spaceshipBody.quaternion.mult(rotQuat, this.spaceshipBody.quaternion);

    // CRUCIAL: Restaurer la position pour ne pas déplacer le vaisseau lors de la rotation
    this.spaceshipBody.position.copy(currentPos);

    // Maintenant gérer les déplacements
    let movement = new CANNON.Vec3(0, 0, 0);

    // Avant/arrière
    if (this.keys.forward) {
      const forward = new CANNON.Vec3(0, 0, -1);
      const worldForward = this.spaceshipBody.quaternion.vmult(forward);
      worldForward.scale(baseSpeed, worldForward);
      movement.vadd(worldForward, movement);
      if (this.keys.boost) {
        const boost = new CANNON.Vec3(0, 0, -1);
        const worldBoost = this.spaceshipBody.quaternion.vmult(boost);
        worldBoost.scale(baseSpeed * boostMultiplier, worldBoost);
        movement.vadd(worldBoost, movement);
      }
    }

    if (this.keys.backward) {
      const backward = new CANNON.Vec3(0, 0, 1);
      const worldBackward = this.spaceshipBody.quaternion.vmult(backward);
      worldBackward.scale(baseSpeed, worldBackward);
      movement.vadd(worldBackward, movement);
      if (this.keys.boost) {
        const boost = new CANNON.Vec3(0, 0, 1);
        const worldBoost = this.spaceshipBody.quaternion.vmult(boost);
        worldBoost.scale(baseSpeed * boostMultiplier, worldBoost);
        movement.vadd(worldBoost, movement);
      }
    }

    // Haut/bas
    if (this.keys.ascend) {
      const up = new CANNON.Vec3(0, 1, 0);
      const worldUp = this.spaceshipBody.quaternion.vmult(up);
      worldUp.scale(baseSpeed * boostMultiplier, worldUp);
      movement.vadd(worldUp, movement);
    }

    if (this.keys.descend) {
      const down = new CANNON.Vec3(0, -1, 0);
      const worldDown = this.spaceshipBody.quaternion.vmult(down);
      worldDown.scale(baseSpeed * boostMultiplier, worldDown);
      movement.vadd(worldDown, movement);
    }

    // Virage coordonné basé sur le roulis (quand on avance ou recule)
    if (Math.abs(this.currentRoll) > 0.05 && (this.keys.forward || this.keys.backward)) {
      // Direction du mouvement (avant/arrière)
      const isMovingForward = this.keys.forward;
      const moveDir = isMovingForward ? 1 : -1;

      // Force latérale proportionnelle au roulis (inversée pour que ça soit intuitif)
      const lateral = new CANNON.Vec3(this.currentRoll * -0.3, 0, 0);
      const worldLateral = this.spaceshipBody.quaternion.vmult(lateral);

      worldLateral.scale(baseSpeed * moveDir * boostMultiplier, worldLateral);
      movement.vadd(worldLateral, movement);
    }

    // Appliquer le mouvement final
    if (movement.length() > 0) {
      currentPos.vadd(movement, currentPos);
      this.spaceshipBody.position.copy(currentPos);
    }

    // Réinitialiser les vitesses pour éviter l'inertie
    this.spaceshipBody.velocity.set(0, 0, 0);
    this.spaceshipBody.angularVelocity.set(0, 0, 0);

    // Effets visuels - moteurs
    if (this.spaceship && typeof this.spaceship.setEngineLight === 'function') {
      const intensity = this.keys.forward ? (this.keys.boost ? 5.0 : 2.0) : 0;
      this.spaceship.setEngineLight(intensity);
    }
  }


  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
