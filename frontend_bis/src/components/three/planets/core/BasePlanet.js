import * as THREE from 'three';

/**
 * Classe de base pour tous les types de planètes
 * Responsabilité unique : Définir l'interface commune et les propriétés de base d'une planète
 */
export class BasePlanet {
  /**
   * Constructeur de la planète de base
   * @param {number} size - Taille de la planète
   * @param {Object} options - Options de configuration
   * @param {Object} config - Configuration spécifique au type
   */
  constructor(size, options = {}, config = {}) {
    this.size = size;
    this.options = options;
    this.config = config;

    // Groupe principal qui contiendra tous les éléments de la planète
    this.group = new THREE.Group();
    this.group.userData = {
      isPlanet: true,
      planetType: this.constructor.name
    };

    // Propriétés de base
    this.rotationSpeed = config.rotationSpeed || 0.001;
    this.detailLevel = options.detailLevel || "high";
    this.segments = options.segments || 32;
  }

  /**
   * Initialise la planète avec sa géométrie et ses matériaux de base
   * @returns {THREE.Group} - Groupe contenant la planète
   */
  initialize() {
    // Cette méthode doit être implémentée par les classes dérivées
    throw new Error("La méthode initialize() doit être implémentée par les classes dérivées");
  }

  /**
   * Méthode statique pour créer une instance de cette planète
   * @param {number} size - Taille de la planète
   * @param {Object} options - Options de configuration
   * @param {Object} config - Configuration spécifique au type
   * @returns {THREE.Group} - Groupe contenant la planète et ses éléments
   */
  static create(size, options = {}, config = {}) {
    const planet = new this(size, options, config);
    return planet.initialize();
  }

  /**
   * Crée une géométrie de base pour la planète
   * @returns {THREE.SphereGeometry} - Géométrie sphérique
   */
  createBaseGeometry() {
    return new THREE.SphereGeometry(this.size, this.segments, this.segments);
  }

  /**
   * Crée un matériau de base pour la planète
   * @param {Object} materialOptions - Options pour le matériau
   * @returns {THREE.Material} - Matériau créé
   */
  createBaseMaterial(materialOptions = {}) {
    return new THREE.MeshStandardMaterial({
      color: materialOptions.color || 0x888888,
      roughness: materialOptions.roughness || 0.7,
      metalness: materialOptions.metalness || 0.2,
      ...materialOptions
    });
  }

  /**
   * Libère les ressources utilisées par la planète
   */
  dispose() {
    // Cette méthode peut être implémentée par les classes dérivées
    // pour libérer des ressources spécifiques
  }

  /**
   * Met à jour le niveau de détail de la planète
   * @param {number} segments - Nouveau nombre de segments
   */
  updateLOD(segments) {
    this.segments = segments;
    // L'implémentation spécifique sera faite dans les classes dérivées
  }
}
