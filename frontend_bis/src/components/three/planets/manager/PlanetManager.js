import * as THREE from 'three';
import { planetFactory } from '../factory/PlanetFactory';

/**
 * Classe responsable de la gestion du cycle de vie des planètes
 * Responsabilité unique : Gérer les planètes dans la scène (ajout, suppression, animation, etc.)
 */
export class PlanetManager {
  constructor(scene) {
    this.scene = scene;
    this.planets = new Map();
    this.clock = new THREE.Clock();
    this.animationEnabled = true;
  }

  /**
   * Ajoute une planète à la scène
   * @param {string} id - Identifiant unique de la planète
   * @param {THREE.Group} planetGroup - Groupe contenant la planète
   * @param {Object} options - Options supplémentaires
   * @returns {string} - Identifiant de la planète
   */
  addPlanet(id, planetGroup, options = {}) {
    // Générer un ID aléatoire si non fourni
    if (!id) {
      id = `planet_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Ajouter la planète à la scène
    this.scene.add(planetGroup);

    // Positionner la planète si des coordonnées sont fournies
    if (options.position) {
      planetGroup.position.copy(options.position);
    }

    // Rotation initiale si fournie
    if (options.rotation) {
      planetGroup.rotation.set(
        options.rotation.x || 0,
        options.rotation.y || 0,
        options.rotation.z || 0
      );
    }

    // Enregistrer la planète avec ses options
    this.planets.set(id, {
      group: planetGroup,
      options: {
        ...options,
        rotationSpeed: options.rotationSpeed || 0.001,
        type: options.type || 'generic'
      }
    });

    return id;
  }

  /**
   * Crée et ajoute une planète à la scène
   * @param {string} type - Type de planète
   * @param {number} size - Taille de la planète
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<string>} - Identifiant de la planète
   */
  async createAndAddPlanet(type, size, options = {}) {
    try {
      const planetGroup = await planetFactory.createPlanet(type, size, options);
      return this.addPlanet(options.id, planetGroup, { ...options, type });
    } catch (error) {
      console.error(`Erreur lors de la création de la planète de type ${type}:`, error);
      return null;
    }
  }

  /**
   * Crée et ajoute une planète aléatoire à la scène
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<string>} - Identifiant de la planète
   */
  async createAndAddRandomPlanet(options = {}) {
    const minSize = options.minSize || 1;
    const maxSize = options.maxSize || 5;

    try {
      const { type, group } = await planetFactory.createRandomPlanet(minSize, maxSize, options);
      return this.addPlanet(options.id, group, { ...options, type });
    } catch (error) {
      console.error("Erreur lors de la création d'une planète aléatoire:", error);
      return null;
    }
  }

  /**
   * Supprime une planète de la scène
   * @param {string} id - Identifiant de la planète
   * @returns {boolean} - True si la planète a été supprimée
   */
  removePlanet(id) {
    if (!this.planets.has(id)) {
      console.warn(`Planète avec l'id ${id} non trouvée`);
      return false;
    }

    const { group } = this.planets.get(id);
    this.disposePlanetResources(group);
    this.scene.remove(group);
    this.planets.delete(id);

    return true;
  }

  /**
   * Libère les ressources GPU associées à un mesh de planète
   * @param {THREE.Object3D} object - L'objet à nettoyer
   */
  disposePlanetResources(object) {
    if (object.geometry) {
      object.geometry.dispose();
    }

    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach(material => this.disposeMaterial(material));
      } else {
        this.disposeMaterial(object.material);
      }
    }

    // Nettoyer récursivement les enfants
    if (object.children && object.children.length > 0) {
      for (let i = object.children.length - 1; i >= 0; i--) {
        this.disposePlanetResources(object.children[i]);
      }
    }
  }

  /**
   * Libère les ressources associées à un matériau
   * @param {THREE.Material} material - Le matériau à nettoyer
   */
  disposeMaterial(material) {
    // Libérer les textures
    for (const key of Object.keys(material)) {
      const value = material[key];
      if (value && typeof value === 'object' && 'isTexture' in value) {
        value.dispose();
      }
    }

    material.dispose();
  }

  /**
   * Met à jour toutes les planètes (animation, rotation, etc.)
   */
  update() {
    if (!this.animationEnabled) return;

    const delta = this.clock.getDelta();

    // Mettre à jour chaque planète
    for (const [id, planet] of this.planets.entries()) {
      const { group, options } = planet;

      // Rotation de la planète
      if (options.rotationSpeed) {
        group.rotation.y += options.rotationSpeed * delta * 60;
      }

      // Animations spéciales selon le type de planète
      this.animateSpecialFeatures(planet, delta);

      // Appeler la fonction de mise à jour personnalisée si définie
      if (options.onUpdate) {
        options.onUpdate(group, delta, id);
      }
    }
  }

  /**
   * Anime les caractéristiques spéciales d'une planète selon son type
   * @param {Object} planet - La planète à animer
   * @param {number} delta - Delta temps pour l'animation
   */
  animateSpecialFeatures(planet, delta) {
    const { group, options } = planet;

    // Nuages qui tournent plus vite que la planète
    if (group.userData && group.userData.cloudsMesh) {
      group.userData.cloudsMesh.rotation.y +=
        (options.rotationSpeed * 1.2 || group.userData.cloudsRotationSpeed || 0.0004) * delta * 60;
    }

    // Animation des anneaux pour les planètes avec anneaux
    if (group.userData && group.userData.ringsMesh && options.type === 'gasGiant') {
      // Oscillation légère des anneaux
      group.userData.ringsMesh.rotation.z += 0.0001 * delta * 60;
    }

    // Animation des systèmes planétaires binaires
    if (options.type === 'binary' && group.userData) {
      // Le userData.update peut contenir une fonction d'animation spécifique
      if (typeof group.userData.update === 'function') {
        group.userData.update(delta * 60);
      }
    }
  }

  /**
   * Active ou désactive l'animation des planètes
   * @param {boolean} enabled - État d'activation
   */
  setAnimationEnabled(enabled) {
    this.animationEnabled = enabled;
    if (enabled) {
      this.clock.start();
    } else {
      this.clock.stop();
    }
  }

  /**
   * Génère un système de planètes autour d'une étoile
   * @param {Object} options - Options de génération
   * @returns {Promise<Array>} - Tableau d'identifiants des planètes créées
   */
  async generatePlanetarySystem(options = {}) {
    const planetIds = [];
    const center = options.center || new THREE.Vector3(0, 0, 0);
    const count = options.count || 5;
    const minDistance = options.minDistance || 5;
    const maxDistance = options.maxDistance || 30;
    const maxIncline = options.maxIncline || 0.3;

    // Créer les planètes du système
    for (let i = 0; i < count; i++) {
      // Calculer la distance du centre
      const distance = minDistance + (i * (maxDistance - minDistance) / count);

      // Calculer l'inclinaison aléatoire
      const incline = Math.random() * maxIncline;

      // Calculer la position
      const angle = Math.random() * Math.PI * 2;
      const x = center.x + distance * Math.cos(angle);
      const z = center.z + distance * Math.sin(angle);
      const y = center.y + distance * Math.sin(incline);

      const position = new THREE.Vector3(x, y, z);

      // Type aléatoire ou par index
      let type;
      if (options.types && i < options.types.length) {
        type = options.types[i];
      } else {
        // Types de planètes possibles
        const types = ['earthLike', 'gasGiant', 'iceWorld', 'ringed', 'toxicWorld', 'oceanic'];
        type = types[Math.floor(Math.random() * types.length)];
      }

      // Taille selon la distance (les planètes intérieures sont plus petites)
      const sizeScale = 0.5 + ((distance - minDistance) / (maxDistance - minDistance)) * 1.5;
      const size = (0.5 + Math.random() * 0.5) * sizeScale;

      // Créer et ajouter la planète
      const planetId = await this.createAndAddPlanet(type, size, {
        position,
        rotationSpeed: 0.001 - Math.random() * 0.0005, // Vitesse de rotation aléatoire
        systemCenter: center,
        systemDistance: distance,
        systemAngle: angle
      });

      if (planetId) {
        planetIds.push(planetId);
      }
    }

    return planetIds;
  }

  /**
   * Modifie la position d'une planète
   * @param {string} id - Identifiant de la planète
   * @param {THREE.Vector3} position - Nouvelle position
   * @returns {boolean} - True si la position a été modifiée
   */
  setPlanetPosition(id, position) {
    if (!this.planets.has(id)) {
      console.warn(`Planète avec l'id ${id} non trouvée`);
      return false;
    }

    const { group } = this.planets.get(id);
    group.position.copy(position);

    return true;
  }

  /**
   * Obtient une planète par son identifiant
   * @param {string} id - Identifiant de la planète
   * @returns {THREE.Group|null} - Groupe de la planète ou null si non trouvée
   */
  getPlanet(id) {
    if (!this.planets.has(id)) {
      return null;
    }

    return this.planets.get(id).group;
  }

  /**
   * Supprime toutes les planètes de la scène
   */
  removeAllPlanets() {
    for (const [id, planet] of this.planets.entries()) {
      this.scene.remove(planet.group);
      this.disposePlanetResources(planet.group);
    }

    this.planets.clear();
  }
}

// Factory function pour créer une instance du gestionnaire
export function createPlanetManager(scene) {
  return new PlanetManager(scene);
}
