import * as THREE from 'three';
import { UniverseConfig } from '@/config';
import { fieldOfView } from '@/config/device';

export class CameraController {
  constructor(camera, target = null) {
    this.camera = camera;
    this.target = target;  // Le vaisseau ou autre objet à suivre
    this.offset = new THREE.Vector3(
      UniverseConfig.camera.offset.x,
      UniverseConfig.camera.offset.y,
      UniverseConfig.camera.offset.z
    );

    // Autres paramètres depuis la configuration
    this.lerpFactor = UniverseConfig.camera.lerpFactor;
    this.mode = UniverseConfig.camera.mode || 'adaptive';

    // État interne
    this.isIntensiveManeuver = false;
    this.lastIntensiveTime = 0;
    this.lookAtOffset = new THREE.Vector3(0, 3, 0);

    // Orientation et point d'ancrage suivis avec un léger retard
    this.orientation = null;
    this.anchor = null;
    this.rotationLerpFactor = 0.1; // Part rattrapée par image à 60 i/s
  }

  setTarget(target) {
    this.target = target;
  }

  notifyIntensiveManeuver() {
    this.isIntensiveManeuver = true;
  }

  endIntensiveManeuver() {
    this.isIntensiveManeuver = false;
  }


  update(delta) {
    if (!this.target || !this.camera) return;

    // Obtenir position et orientation du vaisseau
    const targetPosition = this.target.getPosition?.();
    if (!targetPosition) return;

    const targetQuaternion = this.target.getQuaternion?.();
    if (!targetQuaternion) return;

    // Vérifier si getVelocity existe avant de l'appeler
    let speed = 0;
    if (typeof this.target.getVelocity === 'function') {
      const velocity = this.target.getVelocity();
      speed = velocity ? velocity.length() : 0;
    }

    // Recul dynamique selon la vitesse
    const offset = this.offset.clone();
    const dynamic = UniverseConfig.camera.dynamicOffset;
    if (dynamic && dynamic.enabled) {
      offset.z -= Math.min(speed * dynamic.speedFactor, dynamic.maxDistance);
    }

    // Premier passage : partir de la position actuelle de la caméra
    if (!this.orientation) {
      this.orientation = targetQuaternion.clone();
      this.anchor = this.camera.position.clone().sub(offset.clone().applyQuaternion(this.orientation));
    }

    // Interpolation indépendante de la fréquence d'images, qui ne dépasse jamais la cible
    const smoothing = (factor) => 1 - Math.pow(1 - factor, delta * 60);

    this.orientation.slerp(targetQuaternion, smoothing(this.rotationLerpFactor));

    if (this.mode === 'immediate' || (this.mode === 'adaptive' && this.isIntensiveManeuver)) {
      this.anchor.copy(targetPosition);
    } else {
      const factor = this.mode === 'adaptive'
        ? Math.min(0.2, this.lerpFactor * (1 + speed / 20))
        : this.lerpFactor;
      this.anchor.lerp(targetPosition, smoothing(factor));
    }

    // Position, "haut" et point de visée partagent la même orientation :
    // sans cela, l'image bascule de 180° quand le vaisseau passe à la verticale
    this.camera.position.copy(this.anchor).add(offset.applyQuaternion(this.orientation));
    this.camera.up.set(0, 1, 0).applyQuaternion(this.orientation);
    this.camera.lookAt(targetPosition.clone().add(
      this.lookAtOffset.clone().applyQuaternion(this.orientation)
    ));
  }

  shake(intensity = 0.5, duration = 300) {
    if (!this.camera) return;

    // Effet secousse de caméra
    const originalPosition = this.camera.position.clone();
    const shakeInterval = setInterval(() => {
      const shakeOffset = new THREE.Vector3(
        (Math.random() - 0.5) * intensity,
        (Math.random() - 0.5) * intensity,
        (Math.random() - 0.5) * intensity
      );
      this.camera.position.add(shakeOffset);
    }, 50);

    // Arrêter après la durée
    setTimeout(() => {
      clearInterval(shakeInterval);
    }, duration);
  }

  handleResize() {
    if (!this.camera) return;

    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.fov = fieldOfView(UniverseConfig.camera.fov, this.camera.aspect);
    this.camera.updateProjectionMatrix();
  }
}
