import * as THREE from 'three';

/**
 * Classe représentant une planète glacée
 */
export class IceWorldPlanet {
  /**
   * Crée un monde de glace
   * @param {number} size - Taille de la planète
   * @param {Object} options - Options de configuration
   * @param {Object} config - Configuration du type de planète
   * @returns {THREE.Group} - Groupe contenant la planète et ses éléments
   */
  static create(size, options = {}, config) {
    const group = new THREE.Group();

    // Paramètres de base
    const segments = options.segments || config.geometry.defaultSegments;

    // Créer la géométrie de base
    const geometry = new THREE.SphereGeometry(size, segments, segments);

    // Créer un matériau avec apparence glacée
    const color = new THREE.Color(config.colors.base);
    const variationColor = new THREE.Color(config.colors.variation);

    // Mélanger les couleurs pour créer un effet de variations glacées
    color.lerp(variationColor, Math.random() * 0.3);

    const material = new THREE.MeshPhongMaterial({
      color: color,
      shininess: 80, // Surface brillante pour la glace
      specular: new THREE.Color(0x99bbff),
      reflectivity: 0.3
    });

    // Créer le mesh principal de la planète
    const planet = new THREE.Mesh(geometry, material);
    group.add(planet);

    // Ajouter des crevasses glaciaires si configurées
    if (config.crevasses) {
      this.addIceCrevasses(planet, size, config.crevasses);
    }

    // Ajouter une atmosphère fine
    if (config.hasAtmosphere) {
      const atmosphere = this.createAtmosphere(
        size * config.atmosphereParams.size,
        config.atmosphereParams.color,
        config.atmosphereParams.opacity
      );
      group.add(atmosphere);
    }

    return group;
  }

  /**
   * Crée une atmosphère pour la planète
   * @param {number} size - Taille de l'atmosphère
   * @param {number} color - Couleur de l'atmosphère
   * @param {number} opacity - Opacité de l'atmosphère
   * @returns {THREE.Mesh} - Mesh de l'atmosphère
   */
  static createAtmosphere(size, color, opacity) {
    const geometry = new THREE.SphereGeometry(size, 32, 32);
    const material = new THREE.MeshPhongMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });

    return new THREE.Mesh(geometry, material);
  }

  /**
   * Ajoute des crevasses glaciaires à la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {number} size - Taille de la planète
   * @param {Object} crevassesConfig - Configuration des crevasses
   */
  static addIceCrevasses(planetMesh, size, crevassesConfig) {
    // Nombre de crevasses à ajouter
    const crevassesCount = 8 + Math.floor(Math.random() * 8);

    for (let i = 0; i < crevassesCount; i++) {
      // Position aléatoire - plus probable près des pôles
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() > 0.5 ?
        Math.random() * Math.PI * 0.3 : // Pôle nord
        Math.PI - Math.random() * Math.PI * 0.3; // Pôle sud

      // Dimensions de la crevasse
      const crevassLength = size * 0.1 * (1 + Math.random());
      const crevassWidth = crevassLength * 0.15;
      const crevassDepth = crevassWidth * 0.5;

      // Création de la crevasse (boîte allongée et enfoncée)
      const crevassGeometry = new THREE.BoxGeometry(
        crevassLength,
        crevassWidth,
        crevassDepth
      );

      const crevassMaterial = new THREE.MeshPhongMaterial({
        color: new THREE.Color(crevassesConfig.color),
        transparent: false,
        shininess: 90,
        specular: new THREE.Color(0xaaddff)
      });

      const crevass = new THREE.Mesh(crevassGeometry, crevassMaterial);

      // Positionner la crevasse sur la surface
      const x = size * Math.sin(theta) * Math.cos(phi);
      const y = size * Math.sin(theta) * Math.sin(phi);
      const z = size * Math.cos(theta);

      crevass.position.set(x, y, z);

      // Orienter perpendiculairement à la surface
      crevass.lookAt(planetMesh.position);

      // Légèrement enfoncée dans la surface
      crevass.translateZ(-crevassDepth * 0.3);

      // Rotation aléatoire
      crevass.rotateZ(Math.random() * Math.PI * 2);

      planetMesh.add(crevass);
    }
  }
}
