import * as THREE from 'three';

/**
 * Classe représentant une planète de lave
 */
export class LavaWorldPlanet {
  /**
   * Crée un monde de lave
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

    // Matériau avec émission pour la lave
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.colors.base),
      roughness: 0.7,
      metalness: 0.2,
      emissive: new THREE.Color(config.colors.lava.active),
      emissiveIntensity: config.emissiveIntensity || 0.5
    });

    // Créer le mesh principal de la planète
    const planet = new THREE.Mesh(geometry, material);
    group.add(planet);

    // Ajouter des éruptions de lave si configurées
    if (config.eruptions) {
      this.addLavaEruptions(planet, size, config);
    }

    // Ajouter une atmosphère rougeoyante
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
   * Ajoute des zones d'éruptions de lave à la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {number} size - Taille de la planète
   * @param {Object} config - Configuration de la planète
   */
  static addLavaEruptions(planetMesh, size, config) {
    const eruptionCount = config.eruptions.count.min +
                         Math.floor(Math.random() * (config.eruptions.count.max - config.eruptions.count.min));

    for (let i = 0; i < eruptionCount; i++) {
      // Position aléatoire sur la planète
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);

      // Taille de l'éruption
      const eruptionSize = config.eruptions.size.min +
                          Math.random() * (config.eruptions.size.max - config.eruptions.size.min);
      const scaledSize = size * eruptionSize / 100;

      // Création de l'éruption (disque avec émission)
      const eruptionGeometry = new THREE.CircleGeometry(scaledSize, 32);
      const eruptionMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(config.colors.lava.active),
        roughness: 0.3,
        metalness: 0.3,
        emissive: new THREE.Color(config.colors.lava.active),
        emissiveIntensity: config.emissiveIntensity * 2,
        side: THREE.DoubleSide
      });

      const eruption = new THREE.Mesh(eruptionGeometry, eruptionMaterial);

      // Positionner l'éruption sur la surface
      const x = size * Math.sin(theta) * Math.cos(phi);
      const y = size * Math.sin(theta) * Math.sin(phi);
      const z = size * Math.cos(theta);

      eruption.position.set(x, y, z);
      eruption.lookAt(planetMesh.position);

      // Légèrement au-dessus de la surface pour éviter le z-fighting
      eruption.translateZ(0.1);

      // Ajouter des particules d'étincelles pour les éruptions actives
      if (Math.random() > 0.5) {
        this.addLavaParticles(eruption, scaledSize);
      }

      planetMesh.add(eruption);
    }
  }

  /**
   * Ajoute des particules pour simuler des étincelles de lave
   * @param {THREE.Mesh} eruptionMesh - Mesh de l'éruption
   * @param {number} size - Taille de l'éruption
   */
  static addLavaParticles(eruptionMesh, size) {
    // Créer une géométrie pour les particules
    const particleCount = Math.floor(size * 2);
    const particlesGeometry = new THREE.BufferGeometry();

    // Positions aléatoires des particules
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      // Position dans un disque au-dessus de l'éruption
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * size;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = Math.random() * size * 0.5;

      // Couleur variant du jaune au rouge
      colors[i * 3] = 1.0; // R
      colors[i * 3 + 1] = 0.3 + Math.random() * 0.7; // G
      colors[i * 3 + 2] = 0.0; // B
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Matériau pour les particules
    const particlesMaterial = new THREE.PointsMaterial({
      size: size * 0.05,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      sizeAttenuation: true
    });

    // Créer le système de particules
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);

    // Ajouter les particules à l'éruption
    eruptionMesh.add(particles);

    // Stocker des données pour l'animation
    particles.userData.animationData = {
      positions: positions,
      initialPositions: positions.slice(0),
      time: 0
    };
  }
}
