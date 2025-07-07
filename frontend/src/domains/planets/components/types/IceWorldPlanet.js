import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes glacées
 * Planètes froides avec des surfaces glacées et des calottes polaires
 */
export default class IceWorldPlanet extends Planet {
  /**
   * Crée une planète glacée
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('iceWorld', position, size);

    // Propriétés spécifiques aux planètes glacées
    this.hasAtmosphere = true;
    this.hasIceCaps = Math.random() > 0.2; // 80% de chance d'avoir des calottes polaires visibles
    this.hasIceCracks = Math.random() > 0.3; // 70% de chance d'avoir des fissures dans la glace
    this.rotationSpeed = PlanetsConfig.typeSpecific.iceWorld.rotationSpeed.min;

    // Variation de couleur (de bleu pâle à bleu-blanc)
    this.iceHue = 0.58 + Math.random() * 0.07; // Entre 0.58 et 0.65 (bleu-cyan)
    this.iceSaturation = 0.2 + Math.random() * 0.3; // Saturation variable

    // Création du placeholder initial
    this.createPlaceholder();

    // Planifier le développement progressif
    this.scheduleDevelopment();
  }

  /**
   * Crée le placeholder initial simple
   * @override
   */
  createPlaceholder() {
    // Géométrie simple basse résolution
    const geometry = new THREE.SphereGeometry(this.size, 16, 16);

    // Couleur de base bleu glacé pour une planète glacée
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.iceWorld.colors.base
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère simple
    this.addSimpleAtmosphere();
  }

  /**
   * Ajoute une atmosphère simplifiée
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.02,
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.COLORS.ICE_WORLD.ATMOSPHERE,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide
    });

    this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(this.atmosphere);
  }

  /**
   * Planifie le développement progressif
   * @override
   */
  scheduleDevelopment() {
    // Utiliser directement la file d'attente depuis this.taskQueue au lieu de this.getTaskQueue()
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Texture de base
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Planète détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `ice-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Texture détaillée et effets
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `ice-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);

    // Amélioration niveau 3: Effets de réfraction de glace (optionnel)
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.addIceRefractionEffects();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.LOW, `ice-refraction-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.LONG);
  }

  /**
   * Améliore la planète à une qualité moyenne
   */
  upgradeToMediumQuality() {
    // Meilleure géométrie
    const newGeometry = new THREE.SphereGeometry(this.size, 32, 32);

    // Créer une texture de base
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture de base avec glace et calottes
    this.generateSimpleIceTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture
      // Suppression des propriétés shininess et specular qui ne sont pas supportées par MeshLambertMaterial
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere();
  }

  /**
   * Améliore la planète à une qualité élevée
   */
  upgradeToHighQuality() {
    // Géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.size, 64, 64);

    // Texture détaillée
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture détaillée avec glace, calottes et fissures
    this.generateDetailedIceTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une normal map pour les reliefs de glace
    const normalCanvas = document.createElement('canvas');
    normalCanvas.width = 1024;
    normalCanvas.height = 512;
    const normalCtx = normalCanvas.getContext('2d');
    this.generateIceNormalMap(normalCtx, normalCanvas.width, normalCanvas.height);
    const normalMap = new THREE.CanvasTexture(normalCanvas);

    // Nouveau matériau avec effets glacés
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      normalMap: normalMap,
      normalScale: new THREE.Vector2(1.5, 1.5),
      shininess: 90, // Très brillant pour la glace
      specular: new THREE.Color(0xaaddff),
      transparent: true,
      opacity: 0.95 // Légèrement transparent
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Ajouter des particules de neige/cristaux si nécessaire
    if (Math.random() > 0.5) {
      this.addSnowParticles();
    }
  }

  /**
   * Ajoute des effets de réfraction de la glace
   */
  addIceRefractionEffects() {
    // Créer un environnement cubique simpliste pour les réflexions
    const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(128);
    const cubeCamera = new THREE.CubeCamera(0.1, 1000, cubeRenderTarget);

    // Positionner la caméra au centre de la planète
    cubeCamera.position.copy(this.mesh.position);

    // Mettre à jour le matériau pour utiliser la cubemap
    if (this.mesh.material) {
      this.mesh.material.envMap = cubeRenderTarget.texture;
      this.mesh.material.envMapIntensity = 0.5;
      this.mesh.material.reflectivity = 0.7;
      this.mesh.material.refractionRatio = 0.98;
      this.mesh.material.needsUpdate = true;
    }

    // Stocker la caméra pour les mises à jour
    this.cubeCamera = cubeCamera;
    this.mesh.add(cubeCamera);
  }

  /**
   * Améliore l'atmosphère de la planète
   */
  upgradeAtmosphere() {
    if (this.atmosphere) {
      // Remplacer par une atmosphère plus sophistiquée
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.03,
        32,
        32
      );

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: PlanetsConfig.COLORS.ICE_WORLD.ATMOSPHERE,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
      });

      // Libérer les ressources
      this.atmosphere.geometry.dispose();
      this.atmosphere.material.dispose();

      // Mettre à jour l'atmosphère
      this.atmosphere.geometry = atmosphereGeometry;
      this.atmosphere.material = atmosphereMaterial;
    }
  }

  /**
   * Ajoute des particules de neige/cristaux
   */
  addSnowParticles() {
    // Créer un système de particules pour simuler des cristaux de glace flottants
    const particleCount = 200;
    const snowGeometry = new THREE.BufferGeometry();

    // Positions des particules
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const color = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      // Position aléatoire autour de la planète (légèrement au-dessus de la surface)
      const radius = this.size * (1.01 + Math.random() * 0.03);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      // Convertir en coordonnées cartésiennes
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Couleur blanche légèrement bleutée
      color.setHSL(this.iceHue, 0.1, 0.9);

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Taille variable des particules
      sizes[i] = 0.3 + Math.random() * 0.7;
    }

    snowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    snowGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    snowGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Créer une texture de flocon
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');

    // Dessiner un cristal de glace/flocon de neige
    this.drawSnowflake(ctx, canvas.width, canvas.height);

    const snowflakeTexture = new THREE.CanvasTexture(canvas);

    // Matériau de particules
    const snowMaterial = new THREE.PointsMaterial({
      size: 1,
      map: snowflakeTexture,
      blending: THREE.AdditiveBlending,
      transparent: true,
      vertexColors: true,
      depthWrite: false
    });

    // Système de particules
    this.snowParticles = new THREE.Points(snowGeometry, snowMaterial);
    this.mesh.add(this.snowParticles);

    // Stocker les données pour l'animation
    this.snowData = {
      positions: positions,
      initialPositions: positions.slice(),
      count: particleCount
    };
  }

  /**
   * Dessine un flocon de neige dans un canvas
   */
  drawSnowflake(ctx, width, height) {
    // Fond transparent
    ctx.clearRect(0, 0, width, height);

    // Centre du canvas
    const centerX = width / 2;
    const centerY = height / 2;

    // Rayon du flocon
    const radius = width * 0.4;

    // Couleur du flocon
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 1.5;

    // Nombre de branches (généralement 6 pour un flocon)
    const branchCount = 6;

    // Dessiner les branches principales
    for (let i = 0; i < branchCount; i++) {
      const angle = (i / branchCount) * Math.PI * 2;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius
      );
      ctx.stroke();

      // Ajouter quelques branches secondaires
      const subBranches = 2 + Math.floor(Math.random() * 3);

      for (let j = 0; j < subBranches; j++) {
        // Position le long de la branche principale (entre 30% et 70%)
        const pos = 0.3 + (j / subBranches) * 0.4;

        // Point sur la branche principale
        const branchX = centerX + Math.cos(angle) * radius * pos;
        const branchY = centerY + Math.sin(angle) * radius * pos;

        // Angles pour les sous-branches (perpendiculaires)
        const subAngle1 = angle + Math.PI / 2;
        const subAngle2 = angle - Math.PI / 2;

        // Longueur des sous-branches
        const subLength = radius * 0.15;

        // Dessiner les sous-branches
        ctx.beginPath();
        ctx.moveTo(branchX, branchY);
        ctx.lineTo(
          branchX + Math.cos(subAngle1) * subLength,
          branchY + Math.sin(subAngle1) * subLength
        );
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(branchX, branchY);
        ctx.lineTo(
          branchX + Math.cos(subAngle2) * subLength,
          branchY + Math.sin(subAngle2) * subLength
        );
        ctx.stroke();
      }
    }

    // Ajouter un centre
    ctx.beginPath();
    ctx.arc(centerX, centerY, width * 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Ajouter un flou
    ctx.shadowColor = 'rgba(150, 200, 255, 0.8)';
    ctx.shadowBlur = 5;

    // Repasser pour ajouter l'effet de flou
    for (let i = 0; i < branchCount; i++) {
      const angle = (i / branchCount) * Math.PI * 2;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius
      );
      ctx.stroke();
    }
  }

  /**
   * Génère une texture simple pour les planètes glacées
   */
  generateSimpleIceTexture(ctx, width, height) {
    // Remplir avec la couleur de base glacée
    ctx.fillStyle = PlanetsConfig.typeSpecific.iceWorld.colors.base;
    ctx.fillRect(0, 0, width, height);

    // Calculer la taille des calottes polaires si activées
    let polarCapSize = 0;
    if (this.hasIceCaps) {
      polarCapSize = Math.floor(height * (0.15 + Math.random() * 0.15));
    }

    // Ajouter des variations de couleur pour la glace
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width;
        const ny = y / height;

        // Distance au pôle le plus proche (0 aux pôles, 0.5 à l'équateur)
        const polarDistance = Math.abs(ny - 0.5);

        // Dans une calotte polaire?
        const isInPolarCap = this.hasIceCaps && polarDistance > 0.5 - (polarCapSize / height);

        // Simuler des variations de glace avec un simple gradient
        const noiseValue = Math.sin(nx * 5) * Math.cos(ny * 7) * 0.5 + 0.5;

        // Déterminer la couleur en fonction du bruit et de la position
        let h, s, l;

        if (isInPolarCap) {
          // Glace plus blanche aux pôles
          h = this.iceHue * 360;
          s = 5 + noiseValue * 10; // Très peu saturée (presque blanche)
          l = 85 + noiseValue * 15; // Très claire
        } else {
          // Glace bleu pâle sur le reste
          h = this.iceHue * 360;
          s = this.iceSaturation * 100;
          l = 70 + noiseValue * 20;

          // Variation subtile selon la latitude
          s += polarDistance * 10; // Plus saturée vers les pôles
          l -= polarDistance * 10; // Plus sombre vers les pôles
        }

        ctx.fillStyle = `hsl(${h}, ${s}%, ${l}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter quelques fissures simples dans la glace si activées
    if (this.hasIceCracks) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1;

      // Nombre de fissures
      const crackCount = 5 + Math.floor(Math.random() * 10);

      for (let i = 0; i < crackCount; i++) {
        // Position initiale aléatoire
        const startX = Math.random() * width;
        const startY = Math.random() * height;

        // Dessiner une fissure
        ctx.beginPath();
        ctx.moveTo(startX, startY);

        // Longueur du chemin
        const pathLength = 5 + Math.floor(Math.random() * 15);
        let currentX = startX;
        let currentY = startY;

        // Direction aléatoire
        let dirX = Math.random() * 2 - 1;
        let dirY = Math.random() * 2 - 1;

        // Normaliser le vecteur de direction
        const dirLength = Math.sqrt(dirX * dirX + dirY * dirY);
        dirX /= dirLength;
        dirY /= dirLength;

        // Créer un chemin en zigzag
        for (let j = 0; j < pathLength; j++) {
          // Segment de longueur aléatoire
          const segmentLength = 5 + Math.random() * 15;

          // Point suivant
          currentX += dirX * segmentLength;
          currentY += dirY * segmentLength;

          // Ajouter au chemin
          ctx.lineTo(currentX, currentY);

          // Changer légèrement la direction
          dirX += (Math.random() * 0.4 - 0.2);
          dirY += (Math.random() * 0.4 - 0.2);

          // Renormaliser
          const newDirLength = Math.sqrt(dirX * dirX + dirY * dirY);
          dirX /= newDirLength;
          dirY /= newDirLength;
        }

        ctx.stroke();
      }
    }
  }

  /**
   * Génère une texture détaillée pour les planètes glacées
   */
  generateDetailedIceTexture(ctx, width, height) {
    // Remplir avec la couleur de base glacée
    ctx.fillStyle = PlanetsConfig.typeSpecific.iceWorld.colors.base;
    ctx.fillRect(0, 0, width, height);

    // Générer une surface glacée avec du bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées pour le bruit
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Plusieurs octaves de bruit
        let iceNoise = this.noise2D(nx * 3 + 97.1, ny * 3 + 25.4) * 0.5;
        iceNoise += this.noise2D(nx * 6 + 123.4, ny * 6 + 234.5) * 0.25;
        iceNoise += this.noise2D(nx * 12 + 45.6, ny * 12 + 67.8) * 0.125;

        // Normaliser entre 0 et 1
        iceNoise = (iceNoise + 1) * 0.5;

        // Distance au pôle le plus proche (0 aux pôles, 0.5 à l'équateur)
        const polarDistance = Math.abs(ny);

        // Créer un bruit pour les couches de glace
        let iceLayerNoise = this.noise2D(nx * 2 + 789.1, ny * 2 + 456.7) * 0.6;
        iceLayerNoise += this.noise2D(nx * 4 + 187.2, ny * 4 + 654.3) * 0.3;
        iceLayerNoise += this.noise2D(nx * 8 + 852.6, ny * 8 + 159.4) * 0.1;

        // Normaliser entre 0 et 1
        iceLayerNoise = (iceLayerNoise + 1) * 0.5;

        // Déterminer si on est dans une calotte polaire
        let isInPolarCap = false;
        if (this.hasIceCaps) {
          // Taille des calottes polaires (0.25 à 0.4 de la hauteur totale)
          const polarCapSize = 0.25 + Math.random() * 0.15;

          // Les calottes sont plus grandes quand on utilise du bruit pour les bords
          isInPolarCap = polarDistance > (0.5 - polarCapSize) * (0.8 + iceLayerNoise * 0.4);
        }

        // Créer un bruit pour les fissures si activées
        let isCrack = false;
        if (this.hasIceCracks) {
          // Bruit de Perlin pour les fissures (fréquence plus élevée)
          let crackNoise = this.noise2D(nx * 10 + 321.7, ny * 10 + 654.3) * 0.5;
          crackNoise += this.noise2D(nx * 20 + 123.4, ny * 20 + 456.7) * 0.3;
          crackNoise += this.noise2D(nx * 40 + 789.1, ny * 40 + 987.6) * 0.2;

          // Normaliser entre 0 et 1
          crackNoise = (crackNoise + 1) * 0.5;

          // Seuil pour les fissures (valeurs élevées uniquement)
          const crackThreshold = 0.75;
          isCrack = crackNoise > crackThreshold;
        }

        // Déterminer la couleur en fonction du type de terrain
        let h, s, l;

        if (isCrack) {
          // Fissures dans la glace
          h = this.iceHue * 360; // Même teinte que la glace
          s = 15 + iceLayerNoise * 15; // Faible saturation
          l = 40 + iceLayerNoise * 20; // Plus sombre pour créer une ombre
        } else if (isInPolarCap) {
          // Calottes polaires plus blanches
          h = this.iceHue * 360;
          s = 5 + iceNoise * 10; // Très peu saturée
          l = 85 + iceNoise * 15; // Très claire
        } else {
          // Surface glacée principale
          h = this.iceHue * 360;
          s = this.iceSaturation * 100 - iceNoise * 15; // Saturation variable
          l = 60 + iceNoise * 25; // Luminosité variable

          // Transition graduelle vers les pôles
          const polarInfluence = Math.pow(polarDistance * 2, 2);
          s -= polarInfluence * 20; // Moins saturé vers les pôles
          l += polarInfluence * 20; // Plus clair vers les pôles
        }

        // Appliquer la couleur finale
        ctx.fillStyle = `hsl(${h}, ${s}%, ${l}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des fissures détaillées si activées
    if (this.hasIceCracks) {
      this.addIceCracks(ctx, width, height);
    }
  }

  /**
   * Ajoute des fissures de glace détaillées
   */
  addIceCracks(ctx, width, height) {
    // Couleur de base pour les fissures
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.shadowColor = 'rgba(150, 200, 255, 0.5)';
    ctx.shadowBlur = 3;

    // Nombre de fissures principales
    const crackCount = 10 + Math.floor(Math.random() * 15);

    for (let i = 0; i < crackCount; i++) {
      // Position initiale aléatoire
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      // Largeur variable pour les fissures
      const crackWidth = 1 + Math.random() * 2;
      ctx.lineWidth = crackWidth;

      // Dessiner une fissure principale
      ctx.beginPath();
      ctx.moveTo(startX, startY);

      // Longueur du chemin principal
      const pathLength = 10 + Math.floor(Math.random() * 20);
      let currentX = startX;
      let currentY = startY;

      // Direction aléatoire
      let dirX = Math.random() * 2 - 1;
      let dirY = Math.random() * 2 - 1;

      // Normaliser le vecteur de direction
      const dirLength = Math.sqrt(dirX * dirX + dirY * dirY);
      dirX /= dirLength;
      dirY /= dirLength;

      // Points du chemin principal pour les ramifications
      const pathPoints = [{x: startX, y: startY}];

      // Créer un chemin en zigzag
      for (let j = 0; j < pathLength; j++) {
        // Segment de longueur aléatoire
        const segmentLength = 5 + Math.random() * 20;

        // Point suivant
        currentX += dirX * segmentLength;
        currentY += dirY * segmentLength;

        // Ajouter au chemin
        ctx.lineTo(currentX, currentY);
        pathPoints.push({x: currentX, y: currentY});

        // Changer légèrement la direction
        dirX += (Math.random() * 0.5 - 0.25);
        dirY += (Math.random() * 0.5 - 0.25);

        // Renormaliser
        const newDirLength = Math.sqrt(dirX * dirX + dirY * dirY);
        dirX /= newDirLength;
        dirY /= newDirLength;
      }

      ctx.stroke();

      // Ajouter des ramifications aux fissures principales
      const branchCount = Math.floor(Math.random() * 5) + 2;

      // Créer des branches à partir de points aléatoires du chemin principal
      for (let b = 0; b < branchCount; b++) {
        // Choisir un point aléatoire sur le chemin principal
        const pointIndex = Math.floor(Math.random() * pathPoints.length);
        const branchStart = pathPoints[pointIndex];

        // Largeur réduite pour les branches
        ctx.lineWidth = crackWidth * 0.7;

        // Direction aléatoire pour la branche
        let branchDirX = dirX + (Math.random() * 1.0 - 0.5);
        let branchDirY = dirY + (Math.random() * 1.0 - 0.5);

        // Normaliser
        const branchDirLength = Math.sqrt(branchDirX * branchDirX + branchDirY * branchDirY);
        branchDirX /= branchDirLength;
        branchDirY /= branchDirLength;

        // Dessiner la branche
        ctx.beginPath();
        ctx.moveTo(branchStart.x, branchStart.y);

        let branchX = branchStart.x;
        let branchY = branchStart.y;

        // Longueur de la branche
        const branchLength = 5 + Math.floor(Math.random() * 10);

        for (let j = 0; j < branchLength; j++) {
          // Segment de longueur aléatoire
          const segmentLength = 3 + Math.random() * 10;

          // Point suivant
          branchX += branchDirX * segmentLength;
          branchY += branchDirY * segmentLength;

          // Ajouter au chemin
          ctx.lineTo(branchX, branchY);

          // Changer légèrement la direction
          branchDirX += (Math.random() * 0.4 - 0.2);
          branchDirY += (Math.random() * 0.4 - 0.2);

          // Renormaliser
          const newBranchDirLength = Math.sqrt(branchDirX * branchDirX + branchDirY * branchDirY);
          branchDirX /= newBranchDirLength;
          branchDirY /= newBranchDirLength;
        }

        ctx.stroke();
      }
    }
  }

  /**
   * Génère une normal map pour les reliefs de glace
   */
  generateIceNormalMap(ctx, width, height) {
    // Constantes pour la normal map
    const R_SCALE = 1.0;  // Scale de la composante rouge (X)
    const G_SCALE = 1.0;  // Scale de la composante verte (Y)
    const B_VALUE = 255;  // Valeur fixe pour le bleu (hauteur/Z)

    // Couleur neutre (pas de variation) - normale pointant vers le haut
    const neutralColor = {r: 128, g: 128, b: B_VALUE};

    // Remplir avec la couleur neutre
    ctx.fillStyle = `rgb(${neutralColor.r}, ${neutralColor.g}, ${neutralColor.b})`;
    ctx.fillRect(0, 0, width, height);

    // Générer les normales avec du bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées pour le bruit
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit pour la topographie de base
        let iceNoise = this.noise2D(nx * 3 + 97.1, ny * 3 + 25.4) * 0.5;
        iceNoise += this.noise2D(nx * 6 + 123.4, ny * 6 + 234.5) * 0.25;
        iceNoise += this.noise2D(nx * 12 + 45.6, ny * 12 + 67.8) * 0.125;

        // Bruit pour les fissures
        let crackNoise = 0;
        if (this.hasIceCracks) {
          crackNoise = this.noise2D(nx * 10 + 321.7, ny * 10 + 654.3) * 0.5;
          crackNoise += this.noise2D(nx * 20 + 123.4, ny * 20 + 456.7) * 0.3;
          crackNoise += this.noise2D(nx * 40 + 789.1, ny * 40 + 987.6) * 0.2;
        }

        // Distance au pôle le plus proche
        const polarDistance = Math.abs(ny);

        // Calculer les dérivées partielles (vecteurs tangents)
        // On utilise le bruit à une position légèrement décalée
        const step = 1 / width; // Taille d'un pixel en coordonnées normalisées

        // Échantillons décalés pour calculer les pentes
        const nxPlusStep = (x + 1) / width - 0.5;
        const nyPlusStep = (y + 1) / height - 0.5;

        // Calcul des hauteurs aux points voisins
        let heightRight = this.noise2D(nxPlusStep * 3 + 97.1, ny * 3 + 25.4) * 0.5;
        heightRight += this.noise2D(nxPlusStep * 6 + 123.4, ny * 6 + 234.5) * 0.25;
        heightRight += this.noise2D(nxPlusStep * 12 + 45.6, ny * 12 + 67.8) * 0.125;

        let heightDown = this.noise2D(nx * 3 + 97.1, nyPlusStep * 3 + 25.4) * 0.5;
        heightDown += this.noise2D(nx * 6 + 123.4, nyPlusStep * 6 + 234.5) * 0.25;
        heightDown += this.noise2D(nx * 12 + 45.6, nyPlusStep * 12 + 67.8) * 0.125;

        // Calcul des dérivées
        const dX = (heightRight - iceNoise) / step;
        const dY = (heightDown - iceNoise) / step;

        // Modifier pour les fissures si présentes
        let normalStrength = 1.0;

        // Les fissures ont des normales plus marquées
        if (this.hasIceCracks && crackNoise > 0.7) {
          normalStrength = 2.0;
        }

        // Les calottes polaires ont des normales moins marquées
        if (this.hasIceCaps && polarDistance > 0.35) {
          normalStrength *= (1.0 - (polarDistance - 0.35) * 1.5);
        }

        // Convertir les dérivées partielles en composantes de la normale
        const rValue = Math.floor(128 + dX * 10 * normalStrength * R_SCALE);
        const gValue = Math.floor(128 + dY * 10 * normalStrength * G_SCALE);

        // Limiter aux valeurs valides
        const rClamped = Math.min(255, Math.max(0, rValue));
        const gClamped = Math.min(255, Math.max(0, gValue));

        // Appliquer la couleur de la normal map
        ctx.fillStyle = `rgb(${rClamped}, ${gClamped}, ${B_VALUE})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter les reliefs des fissures manuellement si activé
    if (this.hasIceCracks) {
      this.addIceCracksNormal(ctx, width, height);
    }
  }

  /**
   * Ajoute les normales pour les fissures de glace
   */
  addIceCracksNormal(ctx, width, height) {
    // Utiliser les mêmes positions et formes de fissures que pour la texture
    // Nombre de fissures principales
    const crackCount = 10 + Math.floor(Math.random() * 15);

    for (let i = 0; i < crackCount; i++) {
      // Position initiale aléatoire
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      // Largeur variable pour les fissures
      const crackWidth = 1 + Math.random() * 3;

      // Direction aléatoire
      let dirX = Math.random() * 2 - 1;
      let dirY = Math.random() * 2 - 1;

      // Normaliser le vecteur de direction
      const dirLength = Math.sqrt(dirX * dirX + dirY * dirY);
      dirX /= dirLength;
      dirY /= dirLength;

      // Longueur du chemin
      const pathLength = 10 + Math.floor(Math.random() * 20);
      let currentX = startX;
      let currentY = startY;

      // Créer un chemin en zigzag
      for (let j = 0; j < pathLength; j++) {
        // Segment de longueur aléatoire
        const segmentLength = 5 + Math.random() * 20;

        // Point suivant
        const nextX = currentX + dirX * segmentLength;
        const nextY = currentY + dirY * segmentLength;

        // Direction normale à la fissure (définie ici pour chaque segment)
        const normalX = -dirY;
        const normalY = dirX;

        // Dessiner les normales de la fissure
        this.drawCrackNormal(ctx, currentX, currentY, nextX, nextY, crackWidth, normalX, normalY);

        // Avancer au point suivant
        currentX = nextX;
        currentY = nextY;

        // Changer légèrement la direction
        dirX += (Math.random() * 0.5 - 0.25);
        dirY += (Math.random() * 0.5 - 0.25);

        // Renormaliser
        const newDirLength = Math.sqrt(dirX * dirX + dirY * dirY);
        dirX /= newDirLength;
        dirY /= newDirLength;
      }
    }
  }

  /**
   * Dessine les normales pour un segment de fissure
   */
  drawCrackNormal(ctx, x1, y1, x2, y2, width, normalX, normalY) {
    // Calculer la distance
    const dx = x2 - x1;
    const dy = y2 - y1;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Nombre de points à dessiner le long du segment
    const pointCount = Math.ceil(distance / 2);

    // Largeur maximale de la fissure
    const maxWidth = width * 1.5;

    // Tracer le long du segment
    for (let i = 0; i < pointCount; i++) {
      const t = i / (pointCount - 1);
      const x = x1 + dx * t;
      const y = y1 + dy * t;

      // Largeur variable (plus large au milieu)
      const crackWidth = maxWidth * (1 - 4 * Math.pow(t - 0.5, 2));

      // Dessiner un cercle de normales pour créer la dépression
      const radius = crackWidth;

      // Tracer un gradient radial de normales
      for (let r = 0; r <= radius; r += 0.5) {
        // Force de la normale (plus forte au centre)
        const strength = (1 - r / radius) * 40;

        // Tracer un cercle
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
          const circleX = Math.round(x + Math.cos(angle) * r);
          const circleY = Math.round(y + Math.sin(angle) * r);

          // Vérifier les limites
          if (circleX >= 0 && circleX < ctx.canvas.width &&
              circleY >= 0 && circleY < ctx.canvas.height) {

            // Direction de la normale (du centre vers l'extérieur)
            const normalXAt = Math.cos(angle);
            const normalYAt = Math.sin(angle);

            // Composantes RGB de la normale
            const rValue = Math.floor(128 + normalXAt * strength);
            const gValue = Math.floor(128 + normalYAt * strength);
            const bValue = 255; // Inchangé pour la composante Z

            // Limiter aux valeurs valides
            const rClamped = Math.min(255, Math.max(0, rValue));
            const gClamped = Math.min(255, Math.max(0, gValue));

            ctx.fillStyle = `rgb(${rClamped}, ${gClamped}, ${bValue})`;
            ctx.fillRect(circleX, circleY, 1, 1);
          }
        }
      }
    }
  }

  /**
   * Fonction simplifiée pour simuler un bruit de Perlin 2D
   * Identique à celle d'autres classes pour simplifier
   */
  noise2D(x, y) {
    // Approximation simple du bruit de Perlin
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);

    // Fonction de fondu
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

    const u = fade(xf);
    const v = fade(yf);

    // Hachage pour obtenir des valeurs pseudo-aléatoires
    const hash = (i) => {
      const a = i * 15731;
      const b = a + 1376312589;
      const c = b & 0x7fffffff;
      return 1.0 - (c / 1073741824.0);
    };

    const a = hash(X + Y * 57);
    const b = hash((X + 1) + Y * 57);
    const c = hash(X + (Y + 1) * 57);
    const d = hash((X + 1) + (Y + 1) * 57);

    // Interpolation pour le résultat final
    const i1 = this.lerp(a, b, u);
    const i2 = this.lerp(c, d, u);

    return this.lerp(i1, i2, v);
  }

  /**
   * Interpolation linéaire
   */
  lerp(a, b, t) {
    return a + t * (b - a);
  }

  /**
   * Met à jour l'animation de la planète
   * @param {Number} delta - Temps écoulé depuis la dernière mise à jour
   * @param {Number} time - Temps total écoulé
   * @override
   */
  update(delta, time) {
    super.update(delta);

    // Animation de la réfraction si activée
    if (this.cubeCamera) {
      this.cubeCamera.update(this.getRenderer(), this.getScene());
    }

    // Animation des particules de neige/cristaux
    if (this.snowParticles && this.snowData) {
      const positions = this.snowData.positions;
      const initialPositions = this.snowData.initialPositions;
      const count = this.snowData.count;

      // Animation scintillante des cristaux
      for (let i = 0; i < count; i++) {
        const px = initialPositions[i * 3];
        const py = initialPositions[i * 3 + 1];
        const pz = initialPositions[i * 3 + 2];

        // Facteur de scintillement
        const twinkle = Math.sin(time * 0.001 + i * 0.1) * 0.03;

        // Mouvement léger
        const drift = 0.01;
        const dx = Math.sin(time * 0.0005 + i * 0.05) * drift;
        const dy = Math.cos(time * 0.0007 + i * 0.03) * drift;
        const dz = Math.sin(time * 0.0003 + i * 0.07) * drift;

        // Distance au centre
        const dist = Math.sqrt(px * px + py * py + pz * pz);

        // Facteur de normalisation pour maintenir la distance
        const factor = (dist + twinkle) / dist;

        // Appliquer le mouvement
        positions[i * 3] = (px + dx) * factor;
        positions[i * 3 + 1] = (py + dy) * factor;
        positions[i * 3 + 2] = (pz + dz) * factor;
      }

      // Indiquer que la géométrie a été mise à jour
      this.snowParticles.geometry.attributes.position.needsUpdate = true;
    }
  }
}
