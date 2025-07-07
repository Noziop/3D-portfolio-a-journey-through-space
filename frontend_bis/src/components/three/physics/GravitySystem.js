import * as THREE from 'three';
import { GravityConfig } from '@/config/gravity.config';

/**
 * Système de gravité pour l'univers
 * Gère l'attraction gravitationnelle des planètes sur le vaisseau
 */
export class GravitySystem {
  /**
   * Constructeur
   * @param {Object} universeController - Le contrôleur d'univers
   */
  constructor(universeController) {
    this.universeController = universeController;
    this.config = GravityConfig;
    this.activeGravitySources = new Set();
    this.inGravityField = false;
  }

  /**
   * Met à jour les forces gravitationnelles appliquées au vaisseau
   * @param {Object} spaceship - Le vaisseau spatial
   * @param {number} delta - Intervalle de temps depuis la dernière mise à jour
   * @returns {boolean} - Indique si le vaisseau est sous influence gravitationnelle
   */
  update(spaceship, delta) {
    if (!spaceship || !spaceship.mesh) return false;

    // Réinitialiser les forces gravitationnelles
    const gravityForce = new THREE.Vector3(0, 0, 0);

    // Obtenir toutes les planètes
    const planets = this.universeController.planetManager.planets;

    // Vider la liste des sources de gravité actives
    this.activeGravitySources.clear();
    this.inGravityField = false;

    // Pour chaque planète, calculer la force gravitationnelle
    planets.forEach(planet => {
      if (!planet || !planet.position || !planet.mesh) return;

      // Calculer la distance entre le vaisseau et la planète
      const shipPos = spaceship.mesh.position;
      const planetPos = planet.position;
      const direction = planetPos.clone().sub(shipPos);
      const distance = direction.length();

      // Obtenir le modificateur de gravité pour ce type de planète
      const planetType = planet.type || 'earthLike';
      const typeModifier = this.config.planetTypeModifiers[planetType] || {
        gravityMultiplier: 1.0,
        influenceMultiplier: 1.0
      };

      // Calculer le rayon d'influence gravitationnelle
      const influenceRadius = planet.size * this.config.gravityInfluenceFactor *
                             typeModifier.influenceMultiplier;

      // Si le vaisseau est dans la zone d'influence
      if (distance <= influenceRadius) {
        // Normaliser la direction
        direction.normalize();

        // Force inversement proportionnelle au carré de la distance
        // F = G * M / r²
        const forceMagnitude = this.calculateGravityForce(planet, distance, typeModifier);

        // Appliquer la force dans la direction de la planète
        const force = direction.multiplyScalar(forceMagnitude);
        gravityForce.add(force);

        // Marquer cette planète comme source de gravité active
        this.activeGravitySources.add(planet);
        this.inGravityField = true;
      }
    });

    // Appliquer la force au vaisseau si sous influence gravitationnelle
    if (gravityForce.length() > 0) {
      // Vérifier si le vaisseau est en boost
      const boostFactor = spaceship.isBoostActive ? this.config.boostResistance : 1;

      // Appliquer la force (réduite si en boost)
      spaceship.applyForce(gravityForce.multiplyScalar(boostFactor * delta));

      // Activer l'effet visuel de gravité
      this.activateGravityEffects(spaceship, gravityForce.length());
    } else {
      // Désactiver les effets visuels
      this.deactivateGravityEffects(spaceship);
    }

    return this.inGravityField;
  }

  /**
   * Calcule la force gravitationnelle d'une planète
   * @param {Object} planet - La planète source de gravité
   * @param {number} distance - Distance entre le vaisseau et la planète
   * @param {Object} typeModifier - Modificateurs spécifiques au type de planète
   * @returns {number} - Force gravitationnelle
   */
  calculateGravityForce(planet, distance, typeModifier) {
    // Calculer la masse de la planète basée sur sa taille
    const planetMass = planet.size * this.config.massPerUnitSize;

    // Appliquer le multiplicateur spécifique au type
    const adjustedMass = planetMass * typeModifier.gravityMultiplier;

    // Constante gravitationnelle de l'univers
    const G = this.config.gravitationalConstant;

    // Éviter une division par zéro ou des forces trop élevées près de la surface
    const safeDistance = Math.max(distance, planet.size * 0.5);

    // Formule classique de la gravité: F = G * M / r²
    return (G * adjustedMass) / (safeDistance * safeDistance);
  }

  /**
   * Active les effets visuels d'attraction gravitationnelle
   * @param {Object} spaceship - Le vaisseau spatial
   * @param {number} intensity - Intensité de la force gravitationnelle
   */
  activateGravityEffects(spaceship, intensity) {
    if (!spaceship.gravityEffectsActive) {
      spaceship.gravityEffectsActive = true;

      // Créer et configurer les effets si nécessaire
      if (!spaceship.gravityEffects) {
        spaceship.gravityEffects = this.createGravityEffects(spaceship);
      }
    }

    // Ajuster l'intensité des effets en fonction de la force
    if (spaceship.gravityEffects) {
      // Normaliser l'intensité
      const normalizedIntensity = Math.min(1.0, intensity * 10000);

      // Appliquer à tous les effets visuels
      this.updateGravityEffects(spaceship.gravityEffects, normalizedIntensity);
    }
  }

  /**
   * Désactive les effets visuels d'attraction gravitationnelle
   * @param {Object} spaceship - Le vaisseau spatial
   */
  deactivateGravityEffects(spaceship) {
    if (spaceship.gravityEffectsActive) {
      spaceship.gravityEffectsActive = false;

      // Masquer les effets
      if (spaceship.gravityEffects) {
        this.hideGravityEffects(spaceship.gravityEffects);
      }
    }
  }

  /**
   * Crée les effets visuels pour l'attraction gravitationnelle
   * @param {Object} spaceship - Le vaisseau spatial
   * @returns {Object} - Effets visuels créés
   */
  createGravityEffects(spaceship) {
    const effects = {};

    // Particules de traînée atmosphérique
    if (this.config.visualEffects.dustParticles) {
      const dustGeometry = new THREE.BufferGeometry();
      const dustPositions = new Float32Array(300 * 3); // 300 particules

      // Créer des positions aléatoires autour du vaisseau
      for (let i = 0; i < 300 * 3; i += 3) {
        dustPositions[i] = (Math.random() - 0.5) * 20;
        dustPositions[i+1] = (Math.random() - 0.5) * 20;
        dustPositions[i+2] = (Math.random() - 0.5) * 30;
      }

      dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

      const dustMaterial = new THREE.PointsMaterial({
        color: 0xaaaaaa,
        size: 0.5,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });

      effects.dustParticles = new THREE.Points(dustGeometry, dustMaterial);
      effects.dustParticles.visible = false;
      spaceship.mesh.add(effects.dustParticles);
    }

    // Lueur atmosphérique
    if (this.config.visualEffects.atmosphericGlow) {
      const glowGeometry = new THREE.SphereGeometry(5, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x88ccff,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide
      });

      effects.atmosphericGlow = new THREE.Mesh(glowGeometry, glowMaterial);
      effects.atmosphericGlow.visible = false;
      spaceship.mesh.add(effects.atmosphericGlow);
    }

    // Lignes de vent
    if (this.config.visualEffects.windStreaks) {
      const streakCount = 20;
      effects.windStreaks = [];

      for (let i = 0; i < streakCount; i++) {
        const streakGeometry = new THREE.BufferGeometry();
        const points = [];

        // Ligne simple pour commencer
        points.push(new THREE.Vector3(0, 0, 0));
        points.push(new THREE.Vector3(0, 0, -10 - Math.random() * 20));

        streakGeometry.setFromPoints(points);

        const streakMaterial = new THREE.LineBasicMaterial({
          color: 0xaaddff,
          transparent: true,
          opacity: 0.0,
          blending: THREE.AdditiveBlending
        });

        const streak = new THREE.Line(streakGeometry, streakMaterial);
        streak.visible = false;

        // Position aléatoire autour du vaisseau
        streak.position.set(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 5
        );

        spaceship.mesh.add(streak);
        effects.windStreaks.push(streak);
      }
    }

    return effects;
  }

  /**
   * Met à jour l'intensité des effets visuels
   * @param {Object} effects - Les effets visuels
   * @param {number} intensity - Intensité normalisée (0-1)
   */
  updateGravityEffects(effects, intensity) {
    // Mise à jour des particules de poussière
    if (effects.dustParticles) {
      effects.dustParticles.visible = intensity > 0.1;
      effects.dustParticles.material.opacity = Math.min(0.8, intensity * 0.8);

      // Faire tournoyer les particules
      if (effects.dustParticles.geometry && effects.dustParticles.geometry.attributes.position) {
        const positions = effects.dustParticles.geometry.attributes.position.array;

        for (let i = 0; i < positions.length; i += 3) {
          // Déplacer chaque particule vers l'arrière du vaisseau
          positions[i+2] += 0.5 + Math.random() * 0.5;

          // Si elle sort trop loin, la replacer à l'avant
          if (positions[i+2] > 15) {
            positions[i] = (Math.random() - 0.5) * 10 * intensity;
            positions[i+1] = (Math.random() - 0.5) * 10 * intensity;
            positions[i+2] = -15 - Math.random() * 10;
          }
        }

        effects.dustParticles.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Mise à jour de la lueur atmosphérique
    if (effects.atmosphericGlow) {
      effects.atmosphericGlow.visible = intensity > 0.2;
      effects.atmosphericGlow.material.opacity = intensity * 0.3;

      // Ajuster la couleur de la lueur en fonction de l'intensité
      if (intensity > 0.6) {
        effects.atmosphericGlow.material.color.setRGB(1, 0.8, 0.6); // Orangé pour forte intensité
      } else {
        effects.atmosphericGlow.material.color.setRGB(0.5, 0.7, 1.0); // Bleu pour faible intensité
      }
    }

    // Mise à jour des lignes de vent
    if (effects.windStreaks) {
      effects.windStreaks.forEach((streak, index) => {
        const delay = index * 0.05; // Effet décalé pour chaque ligne
        const adjustedIntensity = Math.max(0, intensity - delay);

        streak.visible = adjustedIntensity > 0.3;
        if (streak.material) {
          streak.material.opacity = adjustedIntensity * 0.5;
        }

        // Faire fluctuer la longueur des lignes
        if (streak.geometry && adjustedIntensity > 0.3) {
          const points = [];
          points.push(new THREE.Vector3(0, 0, 0));

          // Longueur proportionnelle à l'intensité
          const length = -10 - adjustedIntensity * 30 - Math.random() * 10;
          points.push(new THREE.Vector3(0, 0, length));

          streak.geometry.setFromPoints(points);
        }
      });
    }
  }

  /**
   * Masque tous les effets visuels de gravité
   * @param {Object} effects - Les effets visuels
   */
  hideGravityEffects(effects) {
    // Masquer les particules de poussière
    if (effects.dustParticles) {
      effects.dustParticles.visible = false;
    }

    // Masquer la lueur atmosphérique
    if (effects.atmosphericGlow) {
      effects.atmosphericGlow.visible = false;
    }

    // Masquer les lignes de vent
    if (effects.windStreaks) {
      effects.windStreaks.forEach(streak => {
        streak.visible = false;
      });
    }
  }

  /**
   * Retourne les planètes qui exercent actuellement une attraction gravitationnelle
   * @returns {Array} - Liste des planètes actives
   */
  getActiveGravitySources() {
    return Array.from(this.activeGravitySources);
  }

  /**
   * Indique si le vaisseau est actuellement sous influence gravitationnelle
   * @returns {boolean} - État d'influence
   */
  isUnderGravityInfluence() {
    return this.inGravityField;
  }

  /**
   * Nettoie les ressources du système
   */
  dispose() {
    // Nettoyer les éventuelles ressources
    this.activeGravitySources.clear();
  }
}
