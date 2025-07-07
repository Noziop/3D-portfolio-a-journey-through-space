import * as THREE from 'three';
import { GasGiantPlanet } from './GasGiantPlanet';

/**
 * Classe représentant une planète avec anneaux
 */
export class RingedPlanet {
  /**
   * Crée une planète avec anneaux
   * @param {number} size - Taille de la planète
   * @param {Object} options - Options de configuration
   * @param {Object} config - Configuration du type de planète
   * @returns {THREE.Group} - Groupe contenant la planète et ses anneaux
   */
  static create(size, options = {}, config) {
    // 1. Créer une planète gazeuse géante en base
    const group = GasGiantPlanet.create(size, options, config.planetType === 'gasGiant' ?
                                      config : { ...config, hasAtmosphere: false });

    // 2. Ajouter les anneaux
    this.addRings(group, size, config.rings);

    return group;
  }

  /**
   * Ajoute des anneaux à la planète
   * @param {THREE.Group} group - Groupe contenant la planète
   * @param {number} size - Taille de la planète
   * @param {Object} ringsConfig - Configuration des anneaux
   */
  static addRings(group, size, ringsConfig) {
    // Calculer les rayons des anneaux
    const innerRadiusFactor = ringsConfig.innerRadius.min +
                            Math.random() * (ringsConfig.innerRadius.max - ringsConfig.innerRadius.min);
    const outerRadiusFactor = ringsConfig.outerRadius.min +
                            Math.random() * (ringsConfig.outerRadius.max - ringsConfig.outerRadius.min);

    const innerRadius = size * innerRadiusFactor;
    const outerRadius = size * outerRadiusFactor;
    const segments = ringsConfig.segments || 64;

    // Créer la géométrie de l'anneau
    const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, segments);

    // Choisir une couleur pour l'anneau
    const colorVariation = ringsConfig.colorVariations[0];
    const ringColor = new THREE.Color(colorVariation.base);

    // Créer un matériau avec transparence
    const ringMaterial = new THREE.MeshPhongMaterial({
      color: ringColor,
      transparent: true,
      opacity: ringsConfig.opacity,
      side: THREE.DoubleSide
    });

    // Ajuster les UV pour le mapping de texture correct
    const positionAttribute = ringGeometry.getAttribute('position');
    const vector = new THREE.Vector3();

    for (let i = 0; i < positionAttribute.count; i++) {
      vector.fromBufferAttribute(positionAttribute, i);
      ringGeometry.attributes.uv.setXY(
        i,
        (vector.length() - innerRadius) / (outerRadius - innerRadius),
        0.5
      );
    }

    // Créer le mesh des anneaux
    const rings = new THREE.Mesh(ringGeometry, ringMaterial);

    // Incliner les anneaux par rapport à l'équateur de la planète
    rings.rotation.x = Math.PI / 2 + Math.random() * 0.5 - 0.25;

    // Ajouter les anneaux au groupe
    group.add(rings);

    // Stocker une référence aux anneaux dans les userData
    group.userData.rings = rings;

    // Si le mode multi-anneaux est activé, ajouter des anneaux supplémentaires
    if (ringsConfig.multiRing && ringsConfig.multiRing.enabled) {
      this.addMultipleRings(group, size, outerRadius, ringsConfig);
    }
  }

  /**
   * Ajoute des anneaux multiples à la planète
   * @param {THREE.Group} group - Groupe contenant la planète
   * @param {number} size - Taille de la planète
   * @param {number} startRadius - Rayon de départ pour les anneaux supplémentaires
   * @param {Object} ringsConfig - Configuration des anneaux
   */
  static addMultipleRings(group, size, startRadius, ringsConfig) {
    const mainRing = group.userData.rings;
    const mainRingRotation = mainRing.rotation.clone();

    const ringCount = ringsConfig.multiRing.count.min +
                     Math.floor(Math.random() * (ringsConfig.multiRing.count.max - ringsConfig.multiRing.count.min));

    for (let i = 1; i < ringCount; i++) {
      // Calculer les rayons pour cet anneau supplémentaire
      const spacing = ringsConfig.multiRing.spacing || 0.1;
      const innerRadius = startRadius + spacing * i * size;
      const thicknessVariation = 1 - Math.random() * ringsConfig.multiRing.thicknessVariation;
      const thickness = (startRadius - size * ringsConfig.innerRadius.min) * thicknessVariation;
      const outerRadius = innerRadius + thickness;

      // Créer la géométrie
      const additionalRingGeometry = new THREE.RingGeometry(innerRadius, outerRadius, ringsConfig.segments);

      // Choisir une couleur aléatoire parmi les variations
      const colorIndex = i % ringsConfig.colorVariations.length;
      const colorVariation = ringsConfig.colorVariations[colorIndex];
      const color = new THREE.Color(colorVariation.base);

      // Appliquer une légère variation à la couleur
      const hsl = {};
      color.getHSL(hsl);
      hsl.h += (Math.random() - 0.5) * colorVariation.variation;
      hsl.s += (Math.random() - 0.5) * colorVariation.variation * 0.5;
      color.setHSL(hsl.h, hsl.s, hsl.l);

      // Créer le matériau
      const additionalRingMaterial = new THREE.MeshPhongMaterial({
        color: color,
        transparent: true,
        opacity: ringsConfig.opacity * (1 - 0.1 * i), // Anneaux plus lointains légèrement plus transparents
        side: THREE.DoubleSide
      });

      // Ajuster les UV
      const positionAttribute = additionalRingGeometry.getAttribute('position');
      const vector = new THREE.Vector3();

      for (let j = 0; j < positionAttribute.count; j++) {
        vector.fromBufferAttribute(positionAttribute, j);
        additionalRingGeometry.attributes.uv.setXY(
          j,
          (vector.length() - innerRadius) / (outerRadius - innerRadius),
          0.5
        );
      }

      // Créer le mesh et l'ajouter
      const additionalRing = new THREE.Mesh(additionalRingGeometry, additionalRingMaterial);
      additionalRing.rotation.copy(mainRingRotation);

      // Ajouter une légère variation à l'inclinaison
      additionalRing.rotation.x += (Math.random() - 0.5) * 0.1;
      additionalRing.rotation.z += (Math.random() - 0.5) * 0.05;

      group.add(additionalRing);
    }
  }
}
