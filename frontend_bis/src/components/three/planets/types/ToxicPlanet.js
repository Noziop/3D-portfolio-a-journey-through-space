import * as THREE from 'three';

/**
 * Classe représentant une planète toxique
 */
export class ToxicPlanet {
  /**
   * Crée une planète toxique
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

    // Matériau avec apparence toxique
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.colors.base),
      roughness: 0.6,
      metalness: 0.3,
      emissive: new THREE.Color(config.colors.emission || 0x223322),
      emissiveIntensity: config.emissiveIntensity || 0.2
    });

    // Créer le mesh principal de la planète
    const planet = new THREE.Mesh(geometry, material);
    group.add(planet);

    // Ajouter une atmosphère toxique épaisse
    if (config.hasAtmosphere) {
      const atmosphere = this.createAtmosphere(
        size * config.atmosphereParams.size,
        config.atmosphereParams.color,
        config.atmosphereParams.opacity
      );
      group.add(atmosphere);
    }

    // Ajouter des nuages de gaz toxiques
    if (config.cloudsParams && config.cloudsParams.enabled) {
      const clouds = this.createToxicClouds(
        size * config.cloudsParams.height,
        config.cloudsParams.color,
        config.cloudsParams.opacity
      );
      group.add(clouds);

      // Stocker une référence aux nuages pour l'animation
      group.userData.clouds = clouds;
    }

    // Ajouter des lacs toxiques
    if (config.features && config.features.toxicLakes && config.features.toxicLakes.enabled) {
      this.addToxicLakes(planet, size, config.features.toxicLakes);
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
   * Crée une couche de nuages toxiques pour la planète
   * @param {number} size - Taille de la couche de nuages
   * @param {number} color - Couleur des nuages
   * @param {number} opacity - Opacité des nuages
   * @returns {THREE.Mesh} - Mesh des nuages
   */
  static createToxicClouds(size, color, opacity) {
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
   * Ajoute des lacs toxiques à la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {number} size - Taille de la planète
   * @param {Object} lakesConfig - Configuration des lacs
   */
  static addToxicLakes(planetMesh, size, lakesConfig) {
    const lakeCount = lakesConfig.count.min +
                     Math.floor(Math.random() * (lakesConfig.count.max - lakesConfig.count.min));

    for (let i = 0; i < lakeCount; i++) {
      // Position aléatoire sur la planète
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);

      // Taille du lac
      const lakeSize = lakesConfig.size.min +
                      Math.random() * (lakesConfig.size.max - lakesConfig.size.min);
      const scaledSize = size * lakeSize / 100;

      // Forme irrégulière pour le lac
      const lakeGeometry = new THREE.CircleGeometry(scaledSize, 16);

      // Déformer pour rendre irrégulier
      const positions = lakeGeometry.attributes.position.array;
      for (let j = 3; j < positions.length; j += 3) {
        if (Math.random() > 0.5) {
          const distortionFactor = 0.7 + Math.random() * 0.6;
          positions[j] *= distortionFactor;
          positions[j + 1] *= distortionFactor;
        }
      }

      // Choisir une couleur pour le lac
      const colorIndex = Math.floor(Math.random() * lakesConfig.colors.length);
      const lakeColor = new THREE.Color(lakesConfig.colors[colorIndex]);

      // Matériau brillant et émissif pour le lac toxique
      const lakeMaterial = new THREE.MeshPhysicalMaterial({
        color: lakeColor,
        roughness: 0.1,
        metalness: 0.2,
        transmission: 0.3,
        ior: 1.5,
        reflectivity: 0.5,
        clearcoat: 0.3,
        side: THREE.DoubleSide,
        emissive: lakeColor.clone().multiplyScalar(0.5),
        emissiveIntensity: 0.3
      });

      const lake = new THREE.Mesh(lakeGeometry, lakeMaterial);

      // Positionner le lac sur la surface
      const x = size * Math.sin(theta) * Math.cos(phi);
      const y = size * Math.sin(theta) * Math.sin(phi);
      const z = size * Math.cos(theta);

      lake.position.set(x, y, z);
      lake.lookAt(planetMesh.position);

      // Légèrement au-dessus de la surface pour éviter le z-fighting
      lake.translateZ(0.1);

      // Ajouter un effet de vapeur si configuré
      if (lakesConfig.effects && lakesConfig.effects.vapor && Math.random() < 0.5) {
        this.addToxicVapor(lake, scaledSize, lakesConfig.effects.vapor);
      }

      // Ajouter le lac à la planète
      planetMesh.add(lake);
    }
  }

  /**
   * Ajoute un effet de vapeur toxique au-dessus d'un lac
   * @param {THREE.Mesh} lakeMesh - Mesh du lac
   * @param {number} lakeSize - Taille du lac
   * @param {Object} vaporConfig - Configuration de la vapeur
   */
  static addToxicVapor(lakeMesh, lakeSize, vaporConfig) {
    // Nombre de particules
    const particleCount = Math.floor(lakeSize * vaporConfig.density);

    // Créer une géométrie pour les particules
    const particlesGeometry = new THREE.BufferGeometry();

    // Positions aléatoires des particules
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    // Couleur de base pour la vapeur
    const baseColor = new THREE.Color(vaporConfig.color);
    const hsl = {};
    baseColor.getHSL(hsl);

    for (let i = 0; i < particleCount; i++) {
      // Position dans un disque au-dessus du lac
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * lakeSize * 0.8;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = Math.random() * lakeSize * vaporConfig.height;

      // Variation de couleur
      const color = new THREE.Color().setHSL(
        hsl.h + (Math.random() - 0.5) * 0.1,
        hsl.s,
        hsl.l + (Math.random() - 0.5) * 0.2
      );

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Matériau pour les particules
    const particlesMaterial = new THREE.PointsMaterial({
      size: lakeSize * 0.05,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: vaporConfig.opacity,
      sizeAttenuation: true
    });

    // Créer le système de particules
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);

    // Ajouter les particules au lac
    lakeMesh.add(particles);

    // Stocker des données pour l'animation
    particles.userData.animationData = {
      positions: positions,
      initialPositions: positions.slice(0),
      time: 0
    };
  }
}
