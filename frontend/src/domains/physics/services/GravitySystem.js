import * as THREE from 'three';

/**
 * Attraction des planètes et surface solide pour le vaisseau.
 *
 * Les planètes sont relues à chaque image : celles générées en arrière-plan
 * sont donc prises en compte. Le pas de temps est fixe (1/60 par image), comme
 * pour les commandes du vaisseau, afin que le rapport entre poussée et gravité
 * ne dépende pas de la fréquence d'affichage.
 */
export class GravitySystem {
  constructor(config) {
    this.config = config;
    this.drift = new THREE.Vector3(); // vitesse acquise par la gravité (unités/s)
  }

  reset() {
    this.drift.set(0, 0, 0);
  }

  /** Liste des sphères qui attirent : { center, radius, solid } */
  getAttractors(planets) {
    const attractors = [];
    for (const planet of planets) {
      if (!planet?.mesh) continue;

      if (planet.planet1 && planet.planet2) { // système binaire
        attractors.push(
          { center: planet.planet1.getWorldPosition(new THREE.Vector3()), radius: planet.planet1Size, solid: true },
          { center: planet.planet2.getWorldPosition(new THREE.Vector3()), radius: planet.planet2Size, solid: true }
        );
        continue;
      }

      attractors.push({
        center: planet.mesh.position,
        radius: planet.size,
        solid: planet.type !== 'dimensionalRift', // une faille se traverse
        // Réglages propres à un astre (facultatifs)
        surfaceGravity: planet.surfaceGravity,
        influenceFactor: planet.influenceFactor
      });
    }
    return attractors;
  }

  /**
   * Déplace le vaisseau sous l'effet de la gravité et l'empêche d'entrer
   * dans une planète. `position` est modifiée sur place.
   */
  update(position, planets) {
    const { surfaceGravity, referenceRadius, influenceFactor, damping, shipRadius } = this.config;
    const dt = 1 / 60;
    const ship = new THREE.Vector3(position.x, position.y, position.z);
    const attractors = this.getAttractors(planets);
    const toCenter = new THREE.Vector3();

    for (const attractor of attractors) {
      const { center, radius } = attractor;
      toCenter.subVectors(center, ship);
      const distance = toCenter.length();
      const range = radius * (attractor.influenceFactor ?? influenceFactor);
      if (distance >= range || distance === 0) continue;

      // Loi en 1/d², ramenée progressivement à zéro en limite d'influence
      const atSurface = attractor.surfaceGravity
        ?? surfaceGravity * Math.min(1, radius / referenceRadius);
      const ratio = radius / Math.max(distance, radius);
      const fade = 1 - (distance / range) ** 2;
      this.drift.addScaledVector(toCenter.divideScalar(distance), atSurface * ratio * ratio * fade * dt);
    }

    this.drift.multiplyScalar(Math.max(0, 1 - damping * dt));
    ship.addScaledVector(this.drift, dt);

    for (const { center, radius, solid } of attractors) {
      if (!solid) continue;
      const normal = ship.clone().sub(center);
      const minDistance = radius + shipRadius;
      const distance = normal.length();
      if (distance >= minDistance) continue;

      // Reposer sur la surface et annuler la vitesse dirigée vers le centre
      if (distance === 0) normal.set(0, 1, 0);
      normal.normalize();
      ship.copy(center).addScaledVector(normal, minDistance);
      const inward = this.drift.dot(normal);
      if (inward < 0) this.drift.addScaledVector(normal, -inward);
    }

    position.x = ship.x;
    position.y = ship.y;
    position.z = ship.z;
  }
}
