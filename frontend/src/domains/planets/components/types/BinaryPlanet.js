// filepath: /volume1/Dev/projects/portfolio/frontend/src/components/three/planets/types/BinaryPlanet.js
import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les systèmes planétaires binaires
 * Deux planètes en orbite l'une autour de l'autre
 */
export default class BinaryPlanet extends Planet {
  /**
   * Crée un système planétaire binaire
   * @param {THREE.Vector3} position - Position du centre du système binaire
   * @param {Number} size - Taille du système (utilisée comme référence pour les deux planètes)
   */
  constructor(position, size) {
    super('binary', position, size);

    // Propriétés spécifiques au système binaire
    this.isBinary = true;
    this.orbitRadius = size * 1.2; // Distance entre les deux planètes
    this.orbitSpeed = PlanetsConfig.rotationDefaults.binary_orbit;
    this.orbitAngle = Math.random() * Math.PI * 2; // Angle initial aléatoire

    // Tailles relatives des deux planètes (plus petites que la taille référence)
    this.planet1Size = size * (0.4 + Math.random() * 0.2); // 40-60% de la taille principale
    this.planet2Size = size * (0.3 + Math.random() * 0.2); // 30-50% de la taille principale

    // Choisir aléatoirement deux types pour les planètes
    this.planet1Type = this.getRandomPlanetType();
    this.planet2Type = this.getRandomPlanetType(this.planet1Type); // Différent du premier

    // Rotations individuelles
    this.planet1RotationSpeed = PlanetsConfig.rotationDefaults.normal * (0.8 + Math.random() * 0.4);
    this.planet2RotationSpeed = PlanetsConfig.rotationDefaults.normal * (0.8 + Math.random() * 0.4);

    // Création du placeholder initial
    this.createPlaceholder();

    // Planifier le développement progressif
    this.scheduleDevelopment();
  }

  /**
   * Retourne un type de planète aléatoire
   * @param {String} excludeType - Type à exclure (pour éviter d'avoir deux planètes identiques)
   * @returns {String} Type de planète
   */
  getRandomPlanetType(excludeType = null) {
    const types = ['earthLike', 'gasGiant', 'iceWorld', 'lavaWorld', 'toxic', 'desert'];

    // Filtrer le type exclu s'il est spécifié
    const availableTypes = excludeType ? types.filter(type => type !== excludeType) : types;

    // Retourner un type aléatoire
    return availableTypes[Math.floor(Math.random() * availableTypes.length)];
  }

  /**
   * Crée le placeholder initial pour le système binaire
   * @override
   */
  createPlaceholder() {
    // Groupe pour contenir les deux planètes
    this.mesh = new THREE.Group();
    this.mesh.position.copy(this.position);

    // Créer les deux planètes simplifiées
    this.createSimplePlanet1();
    this.createSimplePlanet2();

    // Ajouter une connexion visuelle entre les planètes
    this.createSimpleConnection();

    // Positionner les planètes selon l'angle d'orbite initial
    this.updateBinaryPositions();
  }

  /**
   * Crée une version simplifiée de la première planète
   */
  createSimplePlanet1() {
    // Géométrie simple basse résolution
    const geometry = new THREE.SphereGeometry(this.planet1Size, 16, 16);

    // Couleur basée sur le type
    const material = new THREE.MeshBasicMaterial({
      color: this.getColorForType(this.planet1Type)
    });

    this.planet1 = new THREE.Mesh(geometry, material);
    this.mesh.add(this.planet1);
  }

  /**
   * Crée une version simplifiée de la seconde planète
   */
  createSimplePlanet2() {
    // Géométrie simple basse résolution
    const geometry = new THREE.SphereGeometry(this.planet2Size, 16, 16);

    // Couleur basée sur le type
    const material = new THREE.MeshBasicMaterial({
      color: this.getColorForType(this.planet2Type)
    });

    this.planet2 = new THREE.Mesh(geometry, material);
    this.mesh.add(this.planet2);
  }

  /**
   * Crée une connexion visuelle simple entre les planètes
   */
  createSimpleConnection() {
    // Créer une ligne droite entre les planètes
    const points = [
      new THREE.Vector3(-this.orbitRadius, 0, 0),  // Position planète 1
      new THREE.Vector3(this.orbitRadius, 0, 0)    // Position planète 2
    ];

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: 0x88aaff,
      transparent: true,
      opacity: 0.4
    });

    this.connection = new THREE.Line(geometry, material);
    this.mesh.add(this.connection);
  }

  /**
   * Met à jour les positions des planètes selon l'angle d'orbite
   */
  updateBinaryPositions() {
    // Calculer les positions selon l'angle d'orbite
    const x1 = -Math.cos(this.orbitAngle) * this.orbitRadius;
    const z1 = -Math.sin(this.orbitAngle) * this.orbitRadius;

    const x2 = Math.cos(this.orbitAngle) * this.orbitRadius;
    const z2 = Math.sin(this.orbitAngle) * this.orbitRadius;

    // Appliquer les positions
    if (this.planet1) {
      this.planet1.position.set(x1, 0, z1);
    }

    if (this.planet2) {
      this.planet2.position.set(x2, 0, z2);
    }

    // Mettre à jour la connexion si elle existe
    if (this.connection) {
      // Supprimer l'ancienne connexion
      this.mesh.remove(this.connection);
      if (this.connection.geometry) this.connection.geometry.dispose();
      if (this.connection.material) this.connection.material.dispose();

      // Créer une nouvelle connexion entre les positions actuelles
      const points = [
        new THREE.Vector3(x1, 0, z1),
        new THREE.Vector3(x2, 0, z2)
      ];

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: 0x88aaff,
        transparent: true,
        opacity: 0.4
      });

      this.connection = new THREE.Line(geometry, material);
      this.mesh.add(this.connection);
    }
  }

  /**
   * Retourne une couleur simple basée sur le type de planète
   * @param {String} type - Type de planète
   * @returns {Number} Couleur THREE.js
   */
  getColorForType(type) {
    switch(type) {
      case 'earthLike': return PlanetsConfig.typeSpecific.earthLike.colors.land || 0x0099cc;
      case 'gasGiant': return PlanetsConfig.typeSpecific.gasGiant.colors.base[0].hue || 0xffcc33;
      case 'iceWorld': return PlanetsConfig.typeSpecific.iceWorld.colors.base || 0xe0e8ff;
      case 'lavaWorld': return PlanetsConfig.typeSpecific.lavaWorld.colors.base || 0xff3300;
      case 'toxic': return PlanetsConfig.typeSpecific.toxic.colors.base || 0x5a6e28;
      case 'desert': return PlanetsConfig.typeSpecific.desert.colors.base || 0xC2B280;
      default: return 0xaaaaaa; // Gris par défaut
    }
  }

  /**
   * Planifie le développement progressif du système binaire
   * @override
   */
  scheduleDevelopment() {
    // Utiliser la file d'attente pour améliorer progressivement
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Planètes avec textures de base
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Système déjà détruit

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `binary-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Planètes détaillées et effets
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Système déjà détruit

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `binary-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore le système binaire à une qualité moyenne (première étape)
   */
  upgradeToMediumQuality() {
    // Améliorer la première planète
    this.upgradePlanet1ToMedium();

    // Améliorer la seconde planète
    this.upgradePlanet2ToMedium();

    // Améliorer la connexion
    this.upgradeConnectionToMedium();
  }

  /**
   * Améliore la première planète à une qualité moyenne
   */
  upgradePlanet1ToMedium() {
    if (!this.planet1) return;

    // Remplacer la géométrie par une version plus détaillée
    const newGeometry = new THREE.SphereGeometry(this.planet1Size, 32, 32);

    // Créer une texture de base
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture simple pour la planète
    this.generatePlanetTexture(texCtx, textureCanvas.width, textureCanvas.height, this.planet1Type);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.planet1.material) this.planet1.material.dispose();
    this.planet1.material = new THREE.MeshLambertMaterial({
      map: texture
    });

    // Remplacer la géométrie
    if (this.planet1.geometry) this.planet1.geometry.dispose();
    this.planet1.geometry = newGeometry;

    // Ajouter une légère atmosphère si le type le justifie
    if (['earthLike', 'toxic', 'iceWorld'].includes(this.planet1Type)) {
      this.addSimpleAtmosphere(this.planet1, this.planet1Type, this.planet1Size);
    }
  }

  /**
   * Améliore la seconde planète à une qualité moyenne
   */
  upgradePlanet2ToMedium() {
    if (!this.planet2) return;

    // Remplacer la géométrie par une version plus détaillée
    const newGeometry = new THREE.SphereGeometry(this.planet2Size, 32, 32);

    // Créer une texture de base
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture simple pour la planète
    this.generatePlanetTexture(texCtx, textureCanvas.width, textureCanvas.height, this.planet2Type);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.planet2.material) this.planet2.material.dispose();
    this.planet2.material = new THREE.MeshLambertMaterial({
      map: texture
    });

    // Remplacer la géométrie
    if (this.planet2.geometry) this.planet2.geometry.dispose();
    this.planet2.geometry = newGeometry;

    // Ajouter une légère atmosphère si le type le justifie
    if (['earthLike', 'toxic', 'iceWorld'].includes(this.planet2Type)) {
      this.addSimpleAtmosphere(this.planet2, this.planet2Type, this.planet2Size);
    }
  }

  /**
   * Améliore la connexion entre les planètes à une qualité moyenne
   */
  upgradeConnectionToMedium() {
    if (!this.connection) return;

    // Obtenir les positions actuelles des planètes
    const pos1 = this.planet1 ? this.planet1.position.clone() : new THREE.Vector3(-this.orbitRadius, 0, 0);
    const pos2 = this.planet2 ? this.planet2.position.clone() : new THREE.Vector3(this.orbitRadius, 0, 0);

    // Supprimer l'ancienne connexion
    this.mesh.remove(this.connection);
    if (this.connection.geometry) this.connection.geometry.dispose();
    if (this.connection.material) this.connection.material.dispose();

    // Créer une connexion plus élaborée
    // Points de contrôle pour une courbe
    const midPoint = new THREE.Vector3(
      (pos1.x + pos2.x) / 2,
      (pos1.y + pos2.y) / 2 + (this.orbitRadius * 0.2),
      (pos1.z + pos2.z) / 2
    );

    // Créer une courbe de Bézier quadratique
    const curve = new THREE.QuadraticBezierCurve3(pos1, midPoint, pos2);

    // Créer la géométrie à partir de la courbe
    const points = curve.getPoints(50);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    // Matériau plus élaboré pour la connexion
    const material = new THREE.LineBasicMaterial({
      color: 0xaaccff,
      transparent: true,
      opacity: 0.6,
      linewidth: 1.5
    });

    this.connection = new THREE.Line(geometry, material);
    this.mesh.add(this.connection);
  }

  /**
   * Ajoute une atmosphère simplifiée à une planète
   * @param {THREE.Mesh} planetMesh - Le mesh de la planète
   * @param {String} type - Type de planète
   * @param {Number} size - Taille de la planète
   */
  addSimpleAtmosphere(planetMesh, type, size) {
    let color, opacity;

    switch(type) {
      case 'earthLike':
        color = PlanetsConfig.typeSpecific.earthLike.atmosphereParams.color || 0x88ccff;
        opacity = 0.2;
        break;
      case 'toxic':
        color = PlanetsConfig.typeSpecific.toxic.atmosphereParams?.color || 0xaaff66 || 0x99ff77;
        opacity = 0.3;
        break;
      case 'iceWorld':
        color = PlanetsConfig.COLORS.ICE_WORLD.ATMOSPHERE || 0xaaddff;
        opacity = 0.15;
        break;
      default:
        color = 0xffffff;
        opacity = 0.1;
    }

    const atmosphereGeometry = new THREE.SphereGeometry(size * 1.05, 24, 24);
    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.BackSide
    });

    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    planetMesh.add(atmosphere);
  }

  /**
   * Améliore le système binaire à une qualité élevée (dernière étape)
   */
  upgradeToHighQuality() {
    // Améliorer chaque planète
    this.upgradePlanet1ToHigh();
    this.upgradePlanet2ToHigh();

    // Améliorer la connexion
    this.upgradeConnectionToHigh();

    // Ajouter des effets de gravitationnel
    this.addGravitationalEffects();
  }

  /**
   * Améliore la première planète à une qualité élevée
   */
  upgradePlanet1ToHigh() {
    if (!this.planet1) return;

    // Remplacer par une géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.planet1Size, 48, 48);

    // Créer une texture détaillée
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture détaillée
    this.generateDetailedPlanetTexture(texCtx, textureCanvas.width, textureCanvas.height, this.planet1Type);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map pour le relief
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height, this.planet1Type);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Remplacer le matériau
    if (this.planet1.material) this.planet1.material.dispose();
    this.planet1.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.3,
      specular: new THREE.Color(0x333333),
      shininess: 10
    });

    // Remplacer la géométrie
    if (this.planet1.geometry) this.planet1.geometry.dispose();
    this.planet1.geometry = newGeometry;

    // Améliorer l'atmosphère si elle existait déjà
    if (this.planet1.children.length > 0) {
      this.upgradeAtmosphere(this.planet1, this.planet1Type, this.planet1Size);
    }
  }

  /**
   * Améliore la seconde planète à une qualité élevée
   */
  upgradePlanet2ToHigh() {
    if (!this.planet2) return;

    // Remplacer par une géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.planet2Size, 48, 48);

    // Créer une texture détaillée
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture détaillée
    this.generateDetailedPlanetTexture(texCtx, textureCanvas.width, textureCanvas.height, this.planet2Type);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map pour le relief
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height, this.planet2Type);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Remplacer le matériau
    if (this.planet2.material) this.planet2.material.dispose();
    this.planet2.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.3,
      specular: new THREE.Color(0x333333),
      shininess: 10
    });

    // Remplacer la géométrie
    if (this.planet2.geometry) this.planet2.geometry.dispose();
    this.planet2.geometry = newGeometry;

    // Améliorer l'atmosphère si elle existait déjà
    if (this.planet2.children.length > 0) {
      this.upgradeAtmosphere(this.planet2, this.planet2Type, this.planet2Size);
    }
  }

  /**
   * Améliore l'atmosphère d'une planète
   * @param {THREE.Mesh} planetMesh - Le mesh de la planète
   * @param {String} type - Type de planète
   * @param {Number} size - Taille de la planète
   */
  upgradeAtmosphere(planetMesh, type, size) {
    // Supprimer l'ancienne atmosphère si elle existe
    for (let i = planetMesh.children.length - 1; i >= 0; i--) {
      const child = planetMesh.children[i];
      if (child.material && child.material.transparent) {
        planetMesh.remove(child);
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      }
    }

    // Paramètres selon le type
    let color, opacity, scale;

    switch(type) {
      case 'earthLike':
        color = PlanetsConfig.typeSpecific.earthLike.atmosphereParams.color || 0x88ccff;
        opacity = 0.2;
        scale = 1.05;
        break;
      case 'toxic':
        color = PlanetsConfig.typeSpecific.toxic.atmosphereParams?.color || 0xaaff66 || 0x99ff77;
        opacity = 0.35;
        scale = 1.08;
        break;
      case 'iceWorld':
        color = PlanetsConfig.COLORS.ICE_WORLD.ATMOSPHERE || 0xaaddff;
        opacity = 0.18;
        scale = 1.04;
        break;
      default:
        color = 0xffffff;
        opacity = 0.12;
        scale = 1.03;
    }

    // Créer une atmosphère plus détaillée
    const atmosphereGeometry = new THREE.SphereGeometry(size * scale, 36, 36);
    const atmosphereMaterial = new THREE.MeshPhongMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });

    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    planetMesh.add(atmosphere);
  }

  /**
   * Améliore la connexion entre les planètes à une qualité élevée
   */
  upgradeConnectionToHigh() {
    if (!this.connection) return;

    // Obtenir les positions actuelles des planètes
    const pos1 = this.planet1 ? this.planet1.position.clone() : new THREE.Vector3(-this.orbitRadius, 0, 0);
    const pos2 = this.planet2 ? this.planet2.position.clone() : new THREE.Vector3(this.orbitRadius, 0, 0);

    // Supprimer l'ancienne connexion
    this.mesh.remove(this.connection);
    if (this.connection.geometry) this.connection.geometry.dispose();
    if (this.connection.material) this.connection.material.dispose();

    // Créer une connexion avancée avec halo gravitationnel
    // Points pour une courbe plus complexe avec variations
    const curve = new THREE.CubicBezierCurve3(
      pos1,
      new THREE.Vector3(
        pos1.x * 0.6 + pos2.x * 0.4,
        pos1.y * 0.6 + pos2.y * 0.4 + (this.orbitRadius * 0.3),
        pos1.z * 0.6 + pos2.z * 0.4
      ),
      new THREE.Vector3(
        pos1.x * 0.4 + pos2.x * 0.6,
        pos1.y * 0.4 + pos2.y * 0.6 + (this.orbitRadius * 0.3),
        pos1.z * 0.4 + pos2.z * 0.6
      ),
      pos2
    );

    // Créer un tube autour de la courbe
    const tubeGeometry = new THREE.TubeGeometry(curve, 50, this.size * 0.02, 8, false);

    // Ajouter de la variance à la UV pour effet dynamique
    const positions = tubeGeometry.attributes.position;
    const uvs = tubeGeometry.attributes.uv;
    for (let i = 0; i < positions.count; i++) {
      const u = uvs.getX(i);
      const v = uvs.getY(i);

      const distFromCenter = Math.abs(v - 0.5) * 2; // 0 au centre, 1 aux bords
      const noise = Math.sin(u * 50) * 0.05;

      uvs.setXY(i, u, v + noise * (1 - distFromCenter));
    }

    // Créer une texture pour l'effet gravitationnel
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 64;
    const texCtx = textureCanvas.getContext('2d');

    // Générer texture d'énergie gravitationnelle
    this.generateGravitationalFieldTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Configuration de la texture
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(10, 1);

    // Matériau avancé avec effet d'énergie
    const material = new THREE.MeshPhongMaterial({
      map: texture,
      color: 0x88aaff,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(0x4466ff),
      emissiveIntensity: 0.5,
      blending: THREE.AdditiveBlending
    });

    this.connection = new THREE.Mesh(tubeGeometry, material);
    this.mesh.add(this.connection);

    // Animation de la texture pour effet dynamique
    this.connectionScrollSpeed = 0.005;
  }

  /**
   * Ajoute des effets gravitationnels au système binaire
   */
  addGravitationalEffects() {
    // Centre de gravité - particules énergétiques
    const particleCount = 100;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);

    // Positions aléatoires autour du centre de gravité
    for (let i = 0; i < particleCount; i++) {
      // Angle et rayon aléatoires
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * this.size * 0.5;

      // Calculer position
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * this.size * 0.3;
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius;

      // Taille aléatoire
      particleSizes[i] = Math.random() * 2 + 0.5;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));

    // Matériau pour les particules
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xaaddff,
      transparent: true,
      opacity: 0.7,
      size: 1,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    this.centerParticles = new THREE.Points(particleGeometry, particleMaterial);
    this.mesh.add(this.centerParticles);

    // Définir la vitesse de rotation des particules
    this.particleRotationSpeed = this.orbitSpeed * 2;
  }

  /**
   * Génère une texture simple pour une planète du système binaire
   */
  generatePlanetTexture(ctx, width, height, type) {
    // Selon le type, appliquer une génération simplifiée
    switch (type) {
      case 'earthLike':
        this.generateEarthLikeTexture(ctx, width, height);
        break;
      case 'gasGiant':
        this.generateGasGiantTexture(ctx, width, height);
        break;
      case 'iceWorld':
        this.generateIceWorldTexture(ctx, width, height);
        break;
      case 'lavaWorld':
        this.generateLavaWorldTexture(ctx, width, height);
        break;
      case 'toxic':
        this.generateToxicTexture(ctx, width, height);
        break;
      case 'desert':
        this.generateDesertTexture(ctx, width, height);
        break;
      default:
        // Texture par défaut
        ctx.fillStyle = '#aaaaaa';
        ctx.fillRect(0, 0, width, height);
    }
  }

  /**
   * Génère une texture détaillée pour une planète
   */
  generateDetailedPlanetTexture(ctx, width, height, type) {
    // Selon le type, appliquer une génération détaillée
    switch (type) {
      case 'earthLike':
        this.generateDetailedEarthLikeTexture(ctx, width, height);
        break;
      case 'gasGiant':
        this.generateDetailedGasGiantTexture(ctx, width, height);
        break;
      case 'iceWorld':
        this.generateDetailedIceWorldTexture(ctx, width, height);
        break;
      case 'lavaWorld':
        this.generateDetailedLavaWorldTexture(ctx, width, height);
        break;
      case 'toxic':
        this.generateDetailedToxicTexture(ctx, width, height);
        break;
      case 'desert':
        this.generateDetailedDesertTexture(ctx, width, height);
        break;
      default:
        // Texture par défaut améliorée
        this.generateGenericDetailedTexture(ctx, width, height);
    }
  }

  /**
   * Génère une texture simplifiée pour une planète de type Terre
   */
  generateEarthLikeTexture(ctx, width, height) {
    // Fond bleu océan
    ctx.fillStyle = '#0077be';
    ctx.fillRect(0, 0, width, height);

    // Ajouter quelques continents simples
    ctx.fillStyle = '#228B22';

    for (let i = 0; i < 5; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 20 + Math.random() * 40;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture simplifiée pour une planète gazeuse
   */
  generateGasGiantTexture(ctx, width, height) {
    // Teinte de base
    const hue = Math.random() * 60 + 20; // Jaunes à oranges

    // Remplir le fond
    ctx.fillStyle = `hsl(${hue}, 80%, 50%)`;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des bandes horizontales simples
    for (let y = 0; y < height; y++) {
      const bandIntensity = Math.sin(y / height * 15) * 0.5 + 0.5;
      const lightness = 40 + bandIntensity * 20;

      ctx.fillStyle = `hsla(${hue}, 80%, ${lightness}%, 0.3)`;
      ctx.fillRect(0, y, width, 1);
    }
  }

  /**
   * Génère une texture simplifiée pour une planète glacée
   */
  generateIceWorldTexture(ctx, width, height) {
    // Fond blanc bleuté
    ctx.fillStyle = '#e0e8ff';
    ctx.fillRect(0, 0, width, height);

    // Ajouter quelques taches bleues pour les crevasses
    ctx.fillStyle = '#99ccff';

    for (let i = 0; i < 10; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 10 + Math.random() * 20;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture simplifiée pour une planète de lave
   */
  generateLavaWorldTexture(ctx, width, height) {
    // Fond noir
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, width, height);

    // Ajouter des veines de lave
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 10 + Math.random() * 30;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, 'rgba(255, 200, 0, 1)');
      gradient.addColorStop(0.3, 'rgba(255, 100, 0, 0.8)');
      gradient.addColorStop(1, 'rgba(120, 0, 0, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture simplifiée pour une planète toxique
   */
  generateToxicTexture(ctx, width, height) {
    // Fond verdâtre
    ctx.fillStyle = '#5a6e28';
    ctx.fillRect(0, 0, width, height);

    // Ajouter des taches toxiques
    for (let i = 0; i < 12; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 15 + Math.random() * 25;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgba(160, 240, 40, 0.8)');
      gradient.addColorStop(0.7, 'rgba(100, 160, 20, 0.5)');
      gradient.addColorStop(1, 'rgba(80, 100, 10, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture simplifiée pour une planète désertique
   */
  generateDesertTexture(ctx, width, height) {
    // Fond sable
    ctx.fillStyle = '#C2B280';
    ctx.fillRect(0, 0, width, height);

    // Ajouter quelques zones plus foncées
    ctx.fillStyle = '#A89968';

    for (let i = 0; i < 8; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 20 + Math.random() * 40;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture pour le champ gravitationnel
   */
  generateGravitationalFieldTexture(ctx, width, height) {
    // Fond transparent
    ctx.clearRect(0, 0, width, height);

    // Générer un dégradé d'énergie
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, 'rgba(136, 170, 255, 0)');
    gradient.addColorStop(0.5, 'rgba(136, 170, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(136, 170, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des variations pour donner un effet d'énergie
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        if (Math.random() > 0.9) {
          const intensity = Math.random() * 0.7 + 0.3;
          const size = Math.random() * 3 + 1;

          ctx.fillStyle = `rgba(200, 220, 255, ${intensity})`;
          ctx.fillRect(x, y, size, size);
        }
      }
    }

    // Ajouter quelques "pulses" d'énergie
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 5 + Math.random() * 10;

      const pulseGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      pulseGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      pulseGradient.addColorStop(0.7, 'rgba(136, 170, 255, 0.5)');
      pulseGradient.addColorStop(1, 'rgba(136, 170, 255, 0)');

      ctx.fillStyle = pulseGradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une bump map générique
   */
  generateBumpMap(ctx, width, height, type) {
    // Adapte la generation selon le type de planète
    switch (type) {
      case 'earthLike':
        this.generateEarthLikeBumpMap(ctx, width, height);
        break;
      case 'lavaWorld':
        this.generateLavaWorldBumpMap(ctx, width, height);
        break;
      case 'iceWorld':
        this.generateIceWorldBumpMap(ctx, width, height);
        break;
      case 'desert':
        this.generateDesertBumpMap(ctx, width, height);
        break;
      default:
        // Bump map générique
        this.generateGenericBumpMap(ctx, width, height);
    }
  }

  /**
   * Génère une bump map générique
   */
  generateGenericBumpMap(ctx, width, height) {
    // Base grise
    ctx.fillStyle = "#777777";
    ctx.fillRect(0, 0, width, height);

    // Ajouter du bruit pour texture
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        const val = Math.random();
        const gray = Math.floor(val * 60 + 128);
        ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  /**
   * Génère une bump map pour planète de type Terre
   */
  generateEarthLikeBumpMap(ctx, width, height) {
    // Base grise moyenne
    ctx.fillStyle = "#777777";
    ctx.fillRect(0, 0, width, height);

    // Ajouter du relief varié
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        // Variation de hauteur
        const val = this.noise2D(x/width*5, y/height*5) * 0.5 + 0.5;
        const gray = Math.floor(val * 200 + 55);
        ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Ajouter quelques chaînes de montagnes
    for (let i = 0; i < 5; i++) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;
      const length = 50 + Math.random() * 100;
      const angle = Math.random() * Math.PI * 2;

      for (let j = 0; j < length; j++) {
        const x = startX + Math.cos(angle) * j;
        const y = startY + Math.sin(angle) * j;

        if (x >= 0 && x < width && y >= 0 && y < height) {
          const size = 10 + Math.random() * 5 - j/10;
          if (size > 0) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }

  /**
   * Génère une bump map pour planète de lave
   */
  generateLavaWorldBumpMap(ctx, width, height) {
    // Base sombre
    ctx.fillStyle = "#555555";
    ctx.fillRect(0, 0, width, height);

    // Ajouter cratères et coulées de lave
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 10 + Math.random() * 30;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);

      if (Math.random() > 0.5) { // Cratère
        gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
        gradient.addColorStop(0.7, 'rgba(120, 120, 120, 0.8)');
      } else { // Montagne/volcan
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.7, 'rgba(150, 150, 150, 0.8)');
      }
      gradient.addColorStop(1, 'rgba(80, 80, 80, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une bump map pour planète glacée
   */
  generateIceWorldBumpMap(ctx, width, height) {
    // Base gris clair
    ctx.fillStyle = "#aaaaaa";
    ctx.fillRect(0, 0, width, height);

    // Ajouter crevasses et reliefs glacés
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        const val = this.noise2D(x/width*8, y/height*8) * 0.5 + 0.5;

        // Accentuer les crevasses
        const gray = val < 0.4
          ? Math.floor(val * 100)
          : Math.floor(val * 100 + 155);

        ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  /**
   * Génère une bump map pour planète désertique
   */
  generateDesertBumpMap(ctx, width, height) {
    // Base beige
    ctx.fillStyle = "#999999";
    ctx.fillRect(0, 0, width, height);

    // Ajouter dunes et cratères
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        const val = this.noise2D(x/width*4, y/height*4) * 0.5 + 0.5;
        const gray = Math.floor(val * 100 + 100);
        ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Ajouter des cratères
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 10 + Math.random() * 20;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, 'rgba(50, 50, 50, 1)');
      gradient.addColorStop(0.6, 'rgba(180, 180, 180, 1)');
      gradient.addColorStop(0.8, 'rgba(100, 100, 100, 0.8)');
      gradient.addColorStop(1, 'rgba(128, 128, 128, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Fonction simplifiée pour simuler un bruit de Perlin 2D
   */
  noise2D(x, y) {
    return Math.sin(x * 12.9898 + y * 78.233) * 0.5 + 0.5;
  }

  /**
   * Met à jour l'animation du système binaire
   * @param {Number} delta - Temps écoulé depuis la dernière mise à jour
   * @override
   */
  update(delta) {
    super.update(delta);

    // Mise à jour de l'angle orbital
    this.orbitAngle += this.orbitSpeed * delta;

    // Mettre à jour les positions des planètes
    this.updateBinaryPositions();

    // Rotation individuelle des planètes
    if (this.planet1) {
      this.planet1.rotation.y += this.planet1RotationSpeed * delta;
    }

    if (this.planet2) {
      this.planet2.rotation.y += this.planet2RotationSpeed * delta;
    }

    // Animation de la texture du champ gravitationnel
    if (this.connection && this.connection.material && this.connection.material.map) {
      this.connection.material.map.offset.x -= this.connectionScrollSpeed * delta;
    }

    // Animation des particules du centre
    if (this.centerParticles) {
      this.centerParticles.rotation.y += this.particleRotationSpeed * delta;
    }
  }

  /**
   * Génère une texture détaillée générique
   * @param {CanvasRenderingContext2D} ctx - Contexte de canvas
   * @param {Number} width - Largeur du canvas
   * @param {Number} height - Hauteur du canvas
   * @param {String} baseColor - Couleur de base (optionnel)
   * @param {String} featureColor - Couleur des caractéristiques (optionnel)
   */
  generateGenericDetailedTexture(ctx, width, height, baseColor = '#aaaaaa', featureColor = '#777777') {
    // Couleur de base
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des variations de texture
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        // Utiliser un bruit de perlin pour la texture de base
        const noise = this.noise2D(x/width*6, y/height*6) * 0.5 + 0.5;

        if (noise > 0.55) {
          // Variations de la couleur de base
          const alpha = (noise - 0.55) / 0.45; // 0 à 1 basé sur l'intensité
          ctx.fillStyle = `rgba(200, 200, 200, ${alpha * 0.3})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter quelques caractéristiques
    for (let i = 0; i < 12; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 15 + Math.random() * 30;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `rgba(${parseInt(featureColor.substr(1, 2), 16)},
                                    ${parseInt(featureColor.substr(3, 2), 16)},
                                    ${parseInt(featureColor.substr(5, 2), 16)}, 0.8)`);
      gradient.addColorStop(0.7, `rgba(${parseInt(featureColor.substr(1, 2), 16)},
                                      ${parseInt(featureColor.substr(3, 2), 16)},
                                      ${parseInt(featureColor.substr(5, 2), 16)}, 0.3)`);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ajouter des détails de relief
    this.addDetailedTerrainFeatures(ctx, width, height);
  }

  /**
   * Ajoute des caractéristiques de terrain détaillées
   */
  addDetailedTerrainFeatures(ctx, width, height) {
    // Ajouter quelques chaînes de reliefs
    for (let i = 0; i < 3; i++) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;
      const length = 50 + Math.random() * 100;
      const angle = Math.random() * Math.PI * 2;
      const width = 5 + Math.random() * 10;

      // Dessiner une chaîne de reliefs courbe
      for (let j = 0; j < length; j += 3) {
        const deviation = Math.sin(j / 20) * 10;
        const x = startX + Math.cos(angle) * j + Math.cos(angle + Math.PI/2) * deviation;
        const y = startY + Math.sin(angle) * j + Math.sin(angle + Math.PI/2) * deviation;

        if (x >= 0 && x < width && y >= 0 && y < height) {
          const size = width * (1 - j/length);
          if (size > 0) {
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
            gradient.addColorStop(0.6, 'rgba(200, 200, 200, 0.3)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }

  /**
   * Génère une texture détaillée pour une planète de type Terre
   */
  generateDetailedEarthLikeTexture(ctx, width, height) {
    // Remplir avec bleu océan
    ctx.fillStyle = PlanetsConfig.typeSpecific.earthLike.colors?.ocean || "#0077be";
    ctx.fillRect(0, 0, width, height);

    // Générer les continents avec du bruit perlin
    ctx.fillStyle = PlanetsConfig.typeSpecific.earthLike.colors?.land || "#228B22";

    // Cette boucle crée des "continents" avec du bruit
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées [-0.5, 0.5]
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Ajouter un offset pour varier les résultats
        const noiseX = nx + 123.4;
        const noiseY = ny + 567.8;

        // Utiliser le bruit à plusieurs échelles (octaves)
        let val = this.noise2D(noiseX * 2, noiseY * 2) * 0.5;
        val += this.noise2D(noiseX * 4, noiseY * 4) * 0.25;
        val += this.noise2D(noiseX * 8, noiseY * 8) * 0.125;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Accentuer les continents
        val = Math.pow(val, 1.5);

        // Biais latitudinal pour créer des calottes polaires
        const latitude = Math.abs(ny) * 2; // 0 à l'équateur, 1 aux pôles
        const polarBias = Math.pow(latitude, 6) * 0.5;

        // Créer les continents et les pôles
        if (val > 0.5 || latitude > 0.85) {
          // Déterminer si c'est une calotte polaire
          const isPolar = latitude > 0.8;

          if (isPolar) {
            // Calottes polaires (blanc)
            ctx.fillStyle = `rgb(240, 240, 255)`;
          } else {
            // Nuances de vert/brun selon l'élévation et la latitude
            const elevation = val - 0.5; // 0-0.5
            const normalizedElevation = elevation * 2; // 0-1

            // Montagnes à haute élévation
            const isMountain = normalizedElevation > 0.7;

            // Réduire la végétation en s'éloignant de l'équateur
            const vegetationFactor = Math.max(0, 1 - latitude * 1.5);

            if (isMountain) {
              // Montagnes - gris/brun
              const grayVal = 150 + elevation * 150;
              ctx.fillStyle = `rgb(${grayVal}, ${grayVal * 0.9}, ${grayVal * 0.8})`;
            } else {
              // Terrain normal - verdure variable
              const green = 100 + vegetationFactor * 120;
              const red = 70 + vegetationFactor * 30 + (1 - vegetationFactor) * 80;
              const blue = 50 + vegetationFactor * 10;
              ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
            }
          }

          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  /**
   * Génère une texture détaillée pour une planète gazeuse géante
   */
  generateDetailedGasGiantTexture(ctx, width, height) {
    // Choisir une teinte pour cette planète gazeuse
    const hue = (this.hashString(this.id || 'default') % 60) + 20; // 20-80 (tons jaunes/oranges/rouges)

    // Couleur de base
    ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
    ctx.fillRect(0, 0, width, height);

    // Générer des bandes horizontales avec variations
    for (let y = 0; y < height; y++) {
      const v = y / height * 2 - 1; // Position relative (-1 à 1)

      const bandIntensity = Math.sin(v * 15) * 0.5 + 0.5;

      for (let x = 0; x < width; x++) {
        const u = x / width * 5;

        // Ajouter des turbulences
        let turbulence = this.noise2D(u, v * 6) * 0.5;
        turbulence += this.noise2D(u * 2, v * 12) * 0.25;

        // Appliquer les turbulences
        const finalHue = hue + turbulence * 15 - 7.5;
        const finalSaturation = 60 + turbulence * 20;
        const finalLightness = 40 + bandIntensity * 30 + turbulence * 10;

        ctx.fillStyle = `hsl(${finalHue}, ${finalSaturation}%, ${finalLightness}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter quelques formations nuageuses/tempêtes
    const stormCount = 3 + Math.floor(Math.random() * 5);
    for (let i = 0; i < stormCount; i++) {
      const x = Math.random() * width;
      const y = height * 0.3 + Math.random() * (height * 0.4);
      const radius = 10 + Math.random() * 30;

      const stormHue = hue + (Math.random() * 20 - 10);

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `hsla(${stormHue}, 80%, 70%, 0.8)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour une planète de glace
   */
  generateDetailedIceWorldTexture(ctx, width, height) {
    // Base bleuâtre froide
    ctx.fillStyle = PlanetsConfig.typeSpecific.iceWorld.colors.base;
    ctx.fillRect(0, 0, width, height);

    // Générer des crevasses et structures glacées
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit de Perlin pour créer des variations
        let noise = this.noise2D(nx * 4, ny * 4) * 0.5;
        noise += this.noise2D(nx * 8, ny * 8) * 0.25;
        noise += this.noise2D(nx * 16, ny * 16) * 0.125;

        // Normaliser
        noise = (noise + 1) * 0.5;

        // Créer des variations de bleu-blanc
        const blueIntensity = 180 + noise * 75;
        const whiteIntensity = 200 + noise * 55;

        ctx.fillStyle = `rgb(${whiteIntensity}, ${whiteIntensity}, ${blueIntensity})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des crevasses plus foncées
    this.addIceCrevasses(ctx, width, height);
  }

  /**
   * Ajoute des crevasses glacées à la texture
   */
  addIceCrevasses(ctx, width, height) {
    const crevasses = 5 + Math.floor(Math.random() * 10);

    for (let i = 0; i < crevasses; i++) {
      // Position aléatoire
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      // Longueur et direction aléatoires
      const length = 20 + Math.random() * 100;
      const angle = Math.random() * Math.PI * 2;

      // Créer une crevasse avec une ligne courbe
      ctx.strokeStyle = 'rgba(100, 150, 255, 0.5)';
      ctx.lineWidth = 1 + Math.random() * 2;

      ctx.beginPath();
      ctx.moveTo(startX, startY);

      // Points de contrôle pour courbe de Bézier
      const dx = Math.cos(angle) * length;
      const dy = Math.sin(angle) * length;

      // Créer une courbe avec légère déviation
      const ctrlX = startX + dx * 0.5 + (Math.random() * 20 - 10);
      const ctrlY = startY + dy * 0.5 + (Math.random() * 20 - 10);

      ctx.quadraticCurveTo(ctrlX, ctrlY, startX + dx, startY + dy);
      ctx.stroke();
    }
  }

  /**
   * Génère une texture détaillée pour une planète de lave
   */
  generateDetailedLavaWorldTexture(ctx, width, height) {
    // Base foncée
    ctx.fillStyle = '#1a0505';
    ctx.fillRect(0, 0, width, height);

    // Générer des rivières et lacs de lave
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit pour créer des motifs de lave
        let noise = this.noise2D(nx * 3, ny * 3) * 0.5;
        noise += this.noise2D(nx * 6, ny * 6) * 0.25;
        noise += this.noise2D(nx * 12, ny * 12) * 0.125;

        // Normaliser
        noise = (noise + 1) * 0.5;

        if (noise > 0.55) {
          // Zones de lave active
          const intensity = (noise - 0.55) / 0.45; // 0-1 pour la lave

          // Animation de "lave" - pulsation avec le temps
          const pulseVal = (Math.sin(this.id + x * 0.1 + y * 0.1) * 0.5 + 0.5) * intensity;

          // Couleur de la lave - du orange au jaune selon l'intensité
          const red = 200 + pulseVal * 55;
          const green = 100 + pulseVal * 155;
          const blue = 0 + pulseVal * 50;

          ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
          ctx.fillRect(x, y, 1, 1);
        } else {
          // Roche volcanique - variations de gris-rouge
          const rockVal = noise * 1.8;
          const red = 40 + rockVal * 30;
          const green = 20 + rockVal * 20;
          const blue = 20 + rockVal * 10;

          ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  /**
   * Génère une texture détaillée pour une planète toxique
   */
  generateDetailedToxicTexture(ctx, width, height) {
    // Base verdâtre
    ctx.fillStyle = PlanetsConfig.typeSpecific.toxic.colors.base;
    ctx.fillRect(0, 0, width, height);

    // Générer des motifs toxiques
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit pour créer des bassins toxiques
        let noise = this.noise2D(nx * 4, ny * 4) * 0.5;
        noise += this.noise2D(nx * 8, ny * 8) * 0.25;
        noise += this.noise2D(nx * 16, ny * 16) * 0.125;

        // Normaliser
        noise = (noise + 1) * 0.5;

        // Créer des variations de vert toxique
        if (noise > 0.6) {
          // Mares toxiques
          const intensity = (noise - 0.6) / 0.4;

          // Tons verdâtres/jaunâtres fluorescents
          const red = 100 + intensity * 100;
          const green = 180 + intensity * 75;
          const blue = 0 + intensity * 50;

          ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
          ctx.fillRect(x, y, 1, 1);
        } else {
          // Surface normale - variations de brun-vert
          const rockVal = noise / 0.6;
          const red = 60 + rockVal * 40;
          const green = 70 + rockVal * 50;
          const blue = 40 + rockVal * 20;

          ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter quelques nuages toxiques
    this.addToxicClouds(ctx, width, height);
  }

  /**
   * Ajoute des nuages toxiques à la texture
   */
  addToxicClouds(ctx, width, height) {
    const cloudCount = 5 + Math.floor(Math.random() * 8);

    for (let i = 0; i < cloudCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 20 + Math.random() * 60;

      // Couleur verdâtre pour les nuages toxiques
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, 'rgba(160, 255, 100, 0.6)');
      gradient.addColorStop(0.6, 'rgba(120, 220, 80, 0.3)');
      gradient.addColorStop(1, 'rgba(100, 180, 60, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour une planète désertique
   */
  generateDetailedDesertTexture(ctx, width, height) {
    // Base ocre/sable
    ctx.fillStyle = PlanetsConfig.typeSpecific.desert.colors.base;
    ctx.fillRect(0, 0, width, height);

    // Générer des dunes et variations de terrain
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit pour créer des dunes
        let noise = this.noise2D(nx * 5, ny * 5) * 0.5;
        noise += this.noise2D(nx * 10, ny * 10) * 0.25;
        noise += this.noise2D(nx * 20, ny * 20) * 0.125;

        // Normaliser
        noise = (noise + 1) * 0.5;

        // Effet de dunes avec des lignes horizontales subtiles
        const duneEffect = Math.sin(ny * 40) * 0.1;
        noise += duneEffect;

        // Créer des variations de tons sable/ocre
        const red = 200 + noise * 55;
        const green = 170 + noise * 40;
        const blue = 120 + noise * 30;

        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des cratères ou formations rocheuses
    this.addDesertFormations(ctx, width, height);
  }

  /**
   * Ajoute des formations rocheuses à la planète désertique
   */
  addDesertFormations(ctx, width, height) {
    const formationCount = 10 + Math.floor(Math.random() * 15);

    for (let i = 0; i < formationCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 5 + Math.random() * 15;

      // Couleur légèrement plus foncée pour les roches
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, 'rgba(150, 120, 80, 0.7)');
      gradient.addColorStop(0.7, 'rgba(140, 110, 70, 0.5)');
      gradient.addColorStop(1, 'rgba(130, 100, 60, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
