import * as THREE from 'three';

/**
 * Classe représentant une planète désertique
 */
export class DesertPlanet {
  /**
   * Crée une planète désertique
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

    // Matériau avec apparence sablonneuse
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.colors.base),
      roughness: 0.9, // Surface très rugueuse (sable)
      metalness: 0.1, // Légèrement métallique pour le mica dans le sable
    });

    // Créer le mesh principal de la planète
    const planet = new THREE.Mesh(geometry, material);
    group.add(planet);

    // Ajouter des cratères si configurés
    if (config.features && config.features.craters && config.features.craters.enabled) {
      this.addCraters(planet, size, config.features.craters);
    }

    // Ajouter des dunes si configurées
    if (config.features && config.features.dunes && config.features.dunes.enabled) {
      this.addDunes(planet, size, config.features.dunes);
    }

    // Ajouter une atmosphère poussiéreuse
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
   * Ajoute des cratères à la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {number} size - Taille de la planète
   * @param {Object} cratersConfig - Configuration des cratères
   */
  static addCraters(planetMesh, size, cratersConfig) {
    const craterCount = cratersConfig.count.min +
                       Math.floor(Math.random() * (cratersConfig.count.max - cratersConfig.count.min));

    for (let i = 0; i < craterCount; i++) {
      // Position aléatoire sur la planète
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);

      // Taille du cratère
      const craterSize = cratersConfig.size.min +
                        Math.random() * (cratersConfig.size.max - cratersConfig.size.min);
      const scaledSize = size * craterSize / 100;

      // Création du cratère (anneau enfoncé)
      const outerRadius = scaledSize;
      const innerRadius = scaledSize * 0.8;
      const craterGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 16);

      const craterMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x8b7355), // Couleur sable plus sombre
        roughness: 0.8,
        metalness: 0.1,
        side: THREE.DoubleSide,
        depthWrite: true
      });

      const crater = new THREE.Mesh(craterGeometry, craterMaterial);

      // Positionner le cratère sur la surface
      const x = size * Math.sin(theta) * Math.cos(phi);
      const y = size * Math.sin(theta) * Math.sin(phi);
      const z = size * Math.cos(theta);

      crater.position.set(x, y, z);
      crater.lookAt(planetMesh.position);

      // Légèrement enfoncé dans la surface
      crater.translateZ(-0.1);

      planetMesh.add(crater);

      // Ajouter le centre du cratère
      const centerGeometry = new THREE.CircleGeometry(innerRadius, 16);
      const centerMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x9b8365), // Couleur sable légèrement différente
        roughness: 0.7,
        metalness: 0.1,
        side: THREE.DoubleSide,
        depthWrite: true
      });

      const center = new THREE.Mesh(centerGeometry, centerMaterial);
      center.position.copy(crater.position);
      center.lookAt(planetMesh.position);
      center.translateZ(-0.2); // Plus enfoncé que l'anneau

      planetMesh.add(center);
    }
  }

  /**
   * Ajoute des dunes à la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {number} size - Taille de la planète
   * @param {Object} dunesConfig - Configuration des dunes
   */
  static addDunes(planetMesh, size, dunesConfig) {
    const duneCount = dunesConfig.count.min +
                     Math.floor(Math.random() * (dunesConfig.count.max - dunesConfig.count.min));

    // Créer des zones de dunes plutôt que des dunes individuelles
    for (let i = 0; i < duneCount; i++) {
      // Zones équatoriales pour les dunes (plus probable)
      const phi = Math.random() * Math.PI * 2;
      const theta = (Math.random() * 0.6 + 0.2) * Math.PI;

      // Taille de la zone de dunes
      const duneSize = dunesConfig.size.min +
                      Math.random() * (dunesConfig.size.max - dunesConfig.size.min);
      const scaledSize = size * duneSize / 100;

      // Créer un groupe de "vagues" de dunes (représentées par des ondulations)
      const duneGroup = new THREE.Group();

      // Nombre de dunes dans ce groupe
      const wavesCount = 3 + Math.floor(Math.random() * 3);

      for (let j = 0; j < wavesCount; j++) {
        // Chaque vague est un segment d'anneau légèrement surélevé
        const waveRadius = scaledSize * (0.5 + j * 0.2);
        const waveGeometry = new THREE.TorusGeometry(
          waveRadius, // Rayon du tore
          scaledSize * 0.05, // Épaisseur du tore
          8, // Segments radiaux
          12, // Segments tubulaires
          Math.PI / 3 // Arc (segment partiel)
        );

        // Choisir une variation de couleur sable
        const waveMaterial = new THREE.MeshStandardMaterial({
          color: new THREE.Color(0xd2b48c), // Tan
          roughness: 0.8,
          metalness: 0.1
        });

        const wave = new THREE.Mesh(waveGeometry, waveMaterial);

        // Rotation aléatoire de la vague
        wave.rotation.z = Math.random() * Math.PI * 2;

        duneGroup.add(wave);
      }

      // Positionner le groupe de dunes sur la surface
      const x = size * Math.sin(theta) * Math.cos(phi);
      const y = size * Math.sin(theta) * Math.sin(phi);
      const z = size * Math.cos(theta);

      duneGroup.position.set(x, y, z);
      duneGroup.lookAt(planetMesh.position);

      // Légèrement au-dessus de la surface
      duneGroup.translateZ(size * 0.01);

      planetMesh.add(duneGroup);
    }
  }
}
