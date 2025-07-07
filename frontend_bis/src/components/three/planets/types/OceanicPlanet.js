import * as THREE from 'three';

/**
 * Classe représentant une planète océanique
 */
export class OceanicPlanet {
  /**
   * Crée une planète océanique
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

    // Matériau avec apparence océanique
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(config.colors.ocean),
      roughness: 0.2, // Surface peu rugueuse (eau)
      metalness: 0.1,
      transmission: 0.1, // Légèrement transparent
      clearcoat: 0.5,
      clearcoatRoughness: 0.1
    });

    // Créer le mesh principal de la planète
    const planet = new THREE.Mesh(geometry, material);
    group.add(planet);

    // Ajouter des îles si configurées
    if (config.features && config.features.islands && config.features.islands.enabled) {
      this.addIslands(planet, size, config.features.islands);
    }

    // Ajouter une atmosphère
    if (config.hasAtmosphere) {
      const atmosphere = this.createAtmosphere(
        size * config.atmosphereParams.size,
        config.atmosphereParams.color,
        config.atmosphereParams.opacity
      );
      group.add(atmosphere);
    }

    // Ajouter des nuages
    if (config.cloudsParams && config.cloudsParams.enabled) {
      const clouds = this.createClouds(
        size * config.cloudsParams.height,
        config.cloudsParams.color,
        config.cloudsParams.opacity
      );
      group.add(clouds);

      // Stocker une référence aux nuages pour l'animation
      group.userData.clouds = clouds;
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
   * Crée une couche de nuages pour la planète
   * @param {number} size - Taille de la couche de nuages
   * @param {number} color - Couleur des nuages
   * @param {number} opacity - Opacité des nuages
   * @returns {THREE.Mesh} - Mesh des nuages
   */
  static createClouds(size, color = 0xffffff, opacity = 0.7) {
    const geometry = new THREE.SphereGeometry(size, 32, 32);
    const material = new THREE.MeshPhongMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      blending: THREE.NormalBlending
    });

    return new THREE.Mesh(geometry, material);
  }

  /**
   * Ajoute des îles à la planète océanique
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {number} size - Taille de la planète
   * @param {Object} islandsConfig - Configuration des îles
   */
  static addIslands(planetMesh, size, islandsConfig) {
    const islandCount = islandsConfig.count.min +
                       Math.floor(Math.random() * (islandsConfig.count.max - islandsConfig.count.min));

    for (let i = 0; i < islandCount; i++) {
      // Position aléatoire sur la planète - éviter les pôles
      const phi = Math.random() * Math.PI * 2;
      const theta = (Math.random() * 0.7 + 0.15) * Math.PI; // 0.15π à 0.85π (évite les pôles)

      // Taille de l'île
      const islandSize = islandsConfig.size.min +
                        Math.random() * (islandsConfig.size.max - islandsConfig.size.min);
      const scaledSize = size * islandSize / 100;

      // Créer la forme de l'île (disque irrégulier)
      const islandGeometry = new THREE.CircleGeometry(scaledSize, 12);

      // Déformer légèrement la géométrie pour rendre l'île irrégulière
      const positions = islandGeometry.attributes.position.array;
      for (let j = 3; j < positions.length; j += 3) {
        const distortionFactor = 0.8 + Math.random() * 0.4;
        positions[j] *= distortionFactor;
        positions[j + 1] *= distortionFactor;
      }

      // Choisir une couleur pour l'île parmi les variations
      const colorIndex = Math.floor(Math.random() * islandsConfig.colorVariations.length);
      const islandColor = new THREE.Color(islandsConfig.colorVariations[colorIndex]);

      const islandMaterial = new THREE.MeshStandardMaterial({
        color: islandColor,
        roughness: 0.8,
        metalness: 0.1,
        side: THREE.DoubleSide
      });

      const island = new THREE.Mesh(islandGeometry, islandMaterial);

      // Positionner l'île sur la surface
      const x = size * Math.sin(theta) * Math.cos(phi);
      const y = size * Math.sin(theta) * Math.sin(phi);
      const z = size * Math.cos(theta);

      island.position.set(x, y, z);
      island.lookAt(planetMesh.position);

      // Légèrement au-dessus de la surface pour éviter le z-fighting
      island.translateZ(0.1);

      // Si configuration activée, ajouter une "montagne" au centre de l'île
      if (islandsConfig.features && islandsConfig.features.mountains) {
        if (Math.random() < islandsConfig.features.mountains.probability) {
          this.addMountain(island, scaledSize, islandsConfig.features.mountains);
        }
      }

      // Ajouter l'île à la planète
      planetMesh.add(island);
    }
  }

  /**
   * Ajoute une montagne au centre d'une île
   * @param {THREE.Mesh} islandMesh - Mesh de l'île
   * @param {number} islandSize - Taille de l'île
   * @param {Object} mountainConfig - Configuration de la montagne
   */
  static addMountain(islandMesh, islandSize, mountainConfig) {
    // Taille de la montagne proportionnelle à l'île
    const mountainSize = islandSize * (mountainConfig.sizeRatio || 0.5);
    const mountainHeight = mountainSize * (mountainConfig.heightRatio || 1.5);

    // Créer la géométrie de la montagne (cône)
    const mountainGeometry = new THREE.ConeGeometry(
      mountainSize,
      mountainHeight,
      8,
      1
    );

    // Couleur de la montagne (plus sombre que l'île)
    const mountainColor = islandMesh.material.color.clone();
    mountainColor.multiplyScalar(0.7); // Assombrir

    const mountainMaterial = new THREE.MeshStandardMaterial({
      color: mountainColor,
      roughness: 0.9,
      metalness: 0.1
    });

    const mountain = new THREE.Mesh(mountainGeometry, mountainMaterial);

    // Orientation de la montagne (pointe vers le haut)
    mountain.rotation.x = -Math.PI / 2;

    // Positionner au centre de l'île
    mountain.position.z = mountainHeight / 2;

    // Ajouter la montagne à l'île
    islandMesh.add(mountain);
  }
}
