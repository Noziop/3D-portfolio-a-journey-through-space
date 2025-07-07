import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes de lave
 * Planètes volcaniques avec des rivières de lave et une surface brûlante
 */
export default class LavaWorldPlanet extends Planet {
  /**
   * Crée une planète de lave
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('lavaWorld', position, size);

    // Propriétés spécifiques aux planètes de lave
    this.hasAtmosphere = true;
    this.hasLavaFlows = true;
    this.hasVolcanoes = Math.random() > 0.3;  // 70% de chance d'avoir des volcans visibles
    this.rotationSpeed = PlanetsConfig.rotationDefaults.lava_world;

    // Luminance interne pour l'effet de lave
    this.glowIntensity = 0.4 + Math.random() * 0.5;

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

    // Couleur de base rouge-orangé pour une planète de lave
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.lavaWorld.colors.base || 0xff3300
      // MeshBasicMaterial ne supporte pas les propriétés emissive/emissiveIntensity
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère simple
    this.addSimpleAtmosphere();

    // Ajouter un halo de chaleur
    this.addSimpleHeatGlow();
  }

  /**
   * Ajoute une atmosphère simplifiée
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.025,
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.COLORS.LAVA_WORLD.ATMOSPHERE,
      transparent: true,
      opacity: 0.3,
      side: THREE.BackSide
    });

    this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(this.atmosphere);
  }

  /**
   * Ajoute un halo de chaleur simple
   */
  addSimpleHeatGlow() {
    const glowGeometry = new THREE.SphereGeometry(
      this.size * 1.1,
      16,
      16
    );

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.COLORS.LAVA_WORLD.GLOW || 0xff6600,
      transparent: true,
      opacity: 0.15 * this.glowIntensity,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });

    this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.mesh.add(this.glow);
  }

  /**
   * Planifie le développement progressif
   * @override
   */
  scheduleDevelopment() {
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Texture de base
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Planète détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `lava-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Texture détaillée et effets
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `lava-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);

    // Amélioration niveau 3: Animation de lave (optionnel)
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.initLavaAnimation();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.LOW, `lava-animation-${this.id}`);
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

    // Générer la texture de base avec roche et lave
    this.generateSimpleLavaTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une carte d'émission simple
    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = 512;
    emissiveCanvas.height = 256;
    const emissiveCtx = emissiveCanvas.getContext('2d');
    this.generateSimpleEmissiveMap(emissiveCtx, emissiveCanvas.width, emissiveCanvas.height);
    const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture,
      emissive: PlanetsConfig.COLORS.LAVA_WORLD.EMISSION,
      emissiveMap: emissiveMap,
      emissiveIntensity: this.glowIntensity
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère et le halo
    this.upgradeGlowEffects();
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

    // Générer la texture détaillée
    this.generateDetailedLavaTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une carte d'émission détaillée
    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = 1024;
    emissiveCanvas.height = 512;
    const emissiveCtx = emissiveCanvas.getContext('2d');
    this.generateDetailedEmissiveMap(emissiveCtx, emissiveCanvas.width, emissiveCanvas.height);
    const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);

    // Créer une bump map pour les reliefs volcaniques
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateLavaBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Nouveau matériau avec effets de lave
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 2.0,
      emissive: PlanetsConfig.COLORS.LAVA_WORLD.EMISSION,
      emissiveMap: emissiveMap,
      emissiveIntensity: this.glowIntensity,
      shininess: 30,
      specular: new THREE.Color(0xffa500)
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Ajouter des particules d'atmosphère si nécessaire
    if (Math.random() > 0.5) {
      this.addAtmosphericParticles();
    }
  }

  /**
   * Améliore les effets de halo et d'atmosphère
   */
  upgradeGlowEffects() {
    // Améliorer l'atmosphère
    if (this.atmosphere) {
      const newAtmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.025,
        32,
        32
      );

      const newAtmosphereMaterial = new THREE.MeshPhongMaterial({
        color: PlanetsConfig.COLORS.LAVA_WORLD.ATMOSPHERE || 0xff9966,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide,
        blending: THREE.NormalBlending
      });

      // Libérer les ressources
      this.atmosphere.geometry.dispose();
      this.atmosphere.material.dispose();

      // Mettre à jour l'atmosphère
      this.atmosphere.geometry = newAtmosphereGeometry;
      this.atmosphere.material = newAtmosphereMaterial;
    }

    // Améliorer le halo de chaleur
    if (this.glow) {
      const newGlowGeometry = new THREE.SphereGeometry(
        this.size * 1.15,
        32,
        32
      );

      const newGlowMaterial = new THREE.MeshBasicMaterial({
        color: PlanetsConfig.COLORS.LAVA_WORLD.GLOW || 0xff6600,
        transparent: true,
        opacity: 0.2 * this.glowIntensity,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
      });

      // Libérer les ressources
      this.glow.geometry.dispose();
      this.glow.material.dispose();

      // Mettre à jour le halo
      this.glow.geometry = newGlowGeometry;
      this.glow.material = newGlowMaterial;
    }
  }

  /**
   * Ajoute des particules simulant une atmosphère volatile
   */
  addAtmosphericParticles() {
    // Créer un système de particules pour simuler des cendres/fumée
    const particleCount = 200;
    const particleGeometry = new THREE.BufferGeometry();

    // Positions des particules
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const color = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      // Position aléatoire sur une sphère
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = this.size * (1.03 + Math.random() * 0.08);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Couleur variant du rouge foncé au gris
      const grayFactor = Math.random();
      color.setHSL(0.05, 0.7 - grayFactor * 0.6, 0.2 + grayFactor * 0.2);

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Taille aléatoire
      sizes[i] = 0.5 + Math.random() * 1.5;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Créer une texture de particule
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');

    // Dessiner une particule circulaire avec un dégradé
    const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(8, 8, 8, 0, Math.PI * 2);
    ctx.fill();

    const particleTexture = new THREE.CanvasTexture(canvas);

    // Matériau de particules
    const particleMaterial = new THREE.PointsMaterial({
      size: 2,
      map: particleTexture,
      blending: THREE.AdditiveBlending,
      transparent: true,
      vertexColors: true,
      depthWrite: false
    });

    // Système de particules
    this.particles = new THREE.Points(particleGeometry, particleMaterial);
    this.mesh.add(this.particles);

    // Stocker les données pour l'animation
    this.particleData = {
      positions: positions,
      initialPositions: positions.slice(),
      sizes: sizes,
      count: particleCount
    };
  }

  /**
   * Initialise l'animation de la lave
   */
  initLavaAnimation() {
    // La texture principale continue d'utiliser une texture statique
    // Mais nous créons une couche d'animation supplémentaire pour les flux de lave

    // Créer un canvas pour l'animation de lave
    const animCanvas = document.createElement('canvas');
    animCanvas.width = 512;
    animCanvas.height = 256;
    const animCtx = animCanvas.getContext('2d');

    // Initialiser les données d'animation
    this.lavaAnimationData = {
      canvas: animCanvas,
      ctx: animCtx,
      flowOffsets: [],
      flowSpeeds: []
    };

    // Créer les flux de lave initiaux
    const flowCount = 5 + Math.floor(Math.random() * 5);

    for (let i = 0; i < flowCount; i++) {
      this.lavaAnimationData.flowOffsets.push(Math.random() * 2 * Math.PI);
      this.lavaAnimationData.flowSpeeds.push(0.001 + Math.random() * 0.003);
    }

    // Créer la texture animée
    this.lavaAnimationTexture = new THREE.CanvasTexture(animCanvas);

    // Mettre à jour le matériau pour utiliser la texture animée
    if (this.mesh.material && this.mesh.material.emissiveMap) {
      // Conserver la texture d'émission statique comme base
      this.staticEmissiveTexture = this.mesh.material.emissiveMap;

      // Mettre à jour pour utiliser la texture animée
      this.mesh.material.emissiveMap = this.lavaAnimationTexture;
      this.mesh.material.needsUpdate = true;
    }
  }

  /**
   * Générer un frame de l'animation de lave
   */
  updateLavaAnimation(time) {
    if (!this.lavaAnimationData || !this.staticEmissiveTexture) return;

    const { canvas, ctx, flowOffsets, flowSpeeds } = this.lavaAnimationData;

    // Dessiner la texture d'émission statique comme base
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(this.staticEmissiveTexture.image, 0, 0, canvas.width, canvas.height);

    // Modification de la texture avec des flux animés
    const width = canvas.width;
    const height = canvas.height;

    // Manipuler les pixels directement pour plus d'efficacité
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    for (let i = 0; i < flowOffsets.length; i++) {
      // Mettre à jour les décalages de flux
      flowOffsets[i] += flowSpeeds[i];

      // Phase de l'onde sinusoïdale
      const phase = flowOffsets[i];

      // Amplitude de l'onde
      const amplitude = 5 + Math.random() * 5;

      // Longueur d'onde
      const wavelength = 0.01 + Math.random() * 0.02;

      // Bande horizontale pour ce flux
      const yPos = Math.floor(Math.random() * height);
      const thickness = 5 + Math.floor(Math.random() * 5);

      for (let x = 0; x < width; x++) {
        // Variation sinusoïdale pour la position y
        const yOffset = Math.sin(x * wavelength + phase) * amplitude;

        for (let dy = -thickness / 2; dy < thickness / 2; dy++) {
          const y = Math.floor(yPos + yOffset + dy);

          // Vérifier les limites
          if (y >= 0 && y < height) {
            const index = (y * width + x) * 4;

            // Augmenter la luminosité
            data[index] = Math.min(255, data[index] + 50);
            data[index + 1] = Math.min(255, data[index + 1] + 30);
            data[index + 2] = Math.min(255, data[index + 2] + 20);
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Indiquer que la texture a été mise à jour
    this.lavaAnimationTexture.needsUpdate = true;
  }

  /**
   * Génère une texture simple pour les planètes de lave
   */
  generateSimpleLavaTexture(ctx, width, height) {
    // Remplir avec la couleur de base rocheuse
    ctx.fillStyle = PlanetsConfig.COLORS.LAVA_WORLD.ROCK;
    ctx.fillRect(0, 0, width, height);

    // Ajouter quelques coulées de lave simples
    const lavaColor = PlanetsConfig.COLORS.LAVA_WORLD.LAVA;
    ctx.fillStyle = lavaColor;

    // Générer des bandes de lave aléatoires
    for (let i = 0; i < 8; i++) {
      const y = Math.random() * height;
      const thickness = 5 + Math.random() * 15;

      ctx.beginPath();
      ctx.moveTo(0, y);

      // Créer un chemin sinueux
      let prevY = y;
      for (let x = 0; x < width; x += width / 10) {
        const newY = prevY + (Math.random() * thickness - thickness / 2);
        ctx.lineTo(x, newY);
        prevY = newY;
      }

      ctx.lineTo(width, prevY);
      ctx.lineTo(width, prevY + thickness);

      // Revenir en zigzag
      prevY += thickness;
      for (let x = width; x > 0; x -= width / 10) {
        const newY = prevY + (Math.random() * thickness - thickness / 2);
        ctx.lineTo(x, newY);
        prevY = newY;
      }

      ctx.lineTo(0, prevY);
      ctx.closePath();
      ctx.fill();
    }

    // Ajouter quelques taches de lave circulaires
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 5 + Math.random() * 20;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une carte d'émission simple pour les planètes de lave
   */
  generateSimpleEmissiveMap(ctx, width, height) {
    // Fond noir (non émissif)
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    // Ajouter des émissions pour les coulées de lave
    ctx.fillStyle = 'white';

    // Générer des bandes d'émission similaires à la texture
    for (let i = 0; i < 8; i++) {
      const y = Math.random() * height;
      const thickness = 5 + Math.random() * 15;

      ctx.beginPath();
      ctx.moveTo(0, y);

      // Créer un chemin sinueux
      let prevY = y;
      for (let x = 0; x < width; x += width / 10) {
        const newY = prevY + (Math.random() * thickness - thickness / 2);
        ctx.lineTo(x, newY);
        prevY = newY;
      }

      ctx.lineTo(width, prevY);
      ctx.lineTo(width, prevY + thickness);

      // Revenir en zigzag
      prevY += thickness;
      for (let x = width; x > 0; x -= width / 10) {
        const newY = prevY + (Math.random() * thickness - thickness / 2);
        ctx.lineTo(x, newY);
        prevY = newY;
      }

      ctx.lineTo(0, prevY);
      ctx.closePath();
      ctx.fill();
    }

    // Ajouter des taches d'émission circulaires
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 5 + Math.random() * 20;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour les planètes de lave
   */
  generateDetailedLavaTexture(ctx, width, height) {
    // Remplir avec la couleur de base rocheuse
    ctx.fillStyle = PlanetsConfig.COLORS.LAVA_WORLD.ROCK;
    ctx.fillRect(0, 0, width, height);

    // Générer une surface rocheuse avec du bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées pour le bruit
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Plusieurs octaves de bruit pour la texture de base
        let rockNoise = this.noise2D(nx * 3 + 97.1, ny * 3 + 25.4) * 0.5;
        rockNoise += this.noise2D(nx * 6 + 123.4, ny * 6 + 234.5) * 0.25;
        rockNoise += this.noise2D(nx * 12 + 45.6, ny * 12 + 67.8) * 0.125;

        // Normaliser entre 0 et 1
        rockNoise = (rockNoise + 1) * 0.5;

        // Générer un bruit séparé pour les rivières de lave
        let lavaNoise = this.noise2D(nx * 2 + 789.1, ny * 2 + 456.7) * 0.6;
        lavaNoise += this.noise2D(nx * 4 + 187.2, ny * 4 + 654.3) * 0.3;
        lavaNoise += this.noise2D(nx * 8 + 852.6, ny * 8 + 159.4) * 0.1;

        // Normaliser entre 0 et 1
        lavaNoise = (lavaNoise + 1) * 0.5;

        // Seuil pour les rivières de lave
        const lavaThreshold = 0.6;
        const isLava = lavaNoise > lavaThreshold;

        // Déterminer la couleur en fonction du type de terrain
        let r, g, b;

        if (isLava) {
          // Zone de lave
          const lavaIntensity = (lavaNoise - lavaThreshold) / (1 - lavaThreshold);
          const lavaHue = 30 / 360; // Rouge-orangé

          // Variation de la luminosité de la lave en fonction de l'intensité
          const lavaSaturation = 0.8 + lavaIntensity * 0.2;
          const lavaLightness = 0.5 + lavaIntensity * 0.3;

          // Convertir HSL en RGB
          const color = this.hslToRgb(lavaHue, lavaSaturation, lavaLightness);
          r = color.r;
          g = color.g;
          b = color.b;
        } else {
          // Zone rocheuse
          const rockHue = 0; // Rouge foncé
          const rockSaturation = 0.3 + rockNoise * 0.2;
          const rockLightness = 0.15 + rockNoise * 0.2;

          // Convertir HSL en RGB
          const color = this.hslToRgb(rockHue, rockSaturation, rockLightness);
          r = color.r;
          g = color.g;
          b = color.b;
        }

        // Appliquer la couleur finale
        ctx.fillStyle = `rgb(${Math.floor(r * 255)}, ${Math.floor(g * 255)}, ${Math.floor(b * 255)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des volcans si activé
    if (this.hasVolcanoes) {
      this.addVolcanoes(ctx, width, height);
    }
  }

  /**
   * Ajoute des volcans à la texture
   */
  addVolcanoes(ctx, width, height) {
    // Nombre de volcans
    const volcanoCount = 3 + Math.floor(Math.random() * 4);

    for (let i = 0; i < volcanoCount; i++) {
      // Position aléatoire
      const x = Math.random() * width;
      const y = Math.random() * height;

      // Taille du volcan
      const size = 30 + Math.random() * 60;

      // Dessiner le volcan
      this.drawVolcano(ctx, x, y, size, width, height);
    }
  }

  /**
   * Dessine un volcan à la position spécifiée
   */
  drawVolcano(ctx, x, y, size, width, height) {
    // Dessiner le cône volcanique
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, 'rgb(255, 100, 0)'); // Centre (cratère)
    gradient.addColorStop(0.2, 'rgb(200, 50, 0)'); // Lave
    gradient.addColorStop(0.4, 'rgb(100, 30, 0)'); // Roche chaude
    gradient.addColorStop(1, 'rgba(50, 20, 0, 0)'); // Bordure qui se fond

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();

    // Ajouter des coulées de lave depuis le cratère
    const flowCount = 2 + Math.floor(Math.random() * 3);

    for (let i = 0; i < flowCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const length = size * (1 + Math.random());

      // Point de départ (cratère)
      const startX = x;
      const startY = y;

      // Point d'arrivée
      const endX = x + Math.cos(angle) * length;
      const endY = y + Math.sin(angle) * length;

      // Largeur de la coulée
      const flowWidth = 5 + Math.random() * 10;

      // Dessiner la coulée de lave
      const flowGradient = ctx.createLinearGradient(startX, startY, endX, endY);
      flowGradient.addColorStop(0, 'rgb(255, 150, 0)');
      flowGradient.addColorStop(1, 'rgba(180, 30, 0, 0.7)');

      ctx.strokeStyle = flowGradient;
      ctx.lineWidth = flowWidth;
      ctx.beginPath();
      ctx.moveTo(startX, startY);

      // Ajouter des points de contrôle pour une courbe
      const cp1x = startX + (endX - startX) * 0.3 + (Math.random() * 30 - 15);
      const cp1y = startY + (endY - startY) * 0.3 + (Math.random() * 30 - 15);
      const cp2x = startX + (endX - startX) * 0.6 + (Math.random() * 30 - 15);
      const cp2y = startY + (endY - startY) * 0.6 + (Math.random() * 30 - 15);

      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
      ctx.stroke();
    }
  }

  /**
   * Génère une carte d'émission détaillée pour les planètes de lave
   */
  generateDetailedEmissiveMap(ctx, width, height) {
    // Fond noir (non émissif)
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    // Générer une émission avec du bruit Perlin pour les rivières de lave
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées pour le bruit
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit pour les rivières de lave (même que la texture)
        let lavaNoise = this.noise2D(nx * 2 + 789.1, ny * 2 + 456.7) * 0.6;
        lavaNoise += this.noise2D(nx * 4 + 187.2, ny * 4 + 654.3) * 0.3;
        lavaNoise += this.noise2D(nx * 8 + 852.6, ny * 8 + 159.4) * 0.1;

        // Normaliser entre 0 et 1
        lavaNoise = (lavaNoise + 1) * 0.5;

        // Seuil pour les rivières de lave
        const lavaThreshold = 0.6;

        // Intensité de l'émission
        if (lavaNoise > lavaThreshold) {
          const emissionIntensity = (lavaNoise - lavaThreshold) / (1 - lavaThreshold);
          const value = 150 + emissionIntensity * 105; // 150-255

          ctx.fillStyle = `rgb(${value}, ${value * 0.7}, ${value * 0.3})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter l'émission des volcans si activé
    if (this.hasVolcanoes) {
      // Nombre de volcans (même que la texture)
      const volcanoCount = 3 + Math.floor(Math.random() * 4);

      for (let i = 0; i < volcanoCount; i++) {
        // Position aléatoire (correspondant à la texture)
        const x = Math.random() * width;
        const y = Math.random() * height;

        // Taille du volcan
        const size = 30 + Math.random() * 60;

        // Dessiner l'émission du volcan
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 1.2);
        gradient.addColorStop(0, 'rgb(255, 255, 255)');  // Centre très lumineux
        gradient.addColorStop(0.3, 'rgb(255, 200, 100)'); // Transition
        gradient.addColorStop(0.6, 'rgb(200, 100, 50)');  // Bordure moins lumineuse
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');     // Fin de l'émission

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size * 1.2, 0, Math.PI * 2);
        ctx.fill();

        // Ajouter les coulées de lave (émission)
        const flowCount = 2 + Math.floor(Math.random() * 3);

        for (let j = 0; j < flowCount; j++) {
          const angle = Math.random() * Math.PI * 2;
          const length = size * (1 + Math.random());

          // Point de départ (cratère)
          const startX = x;
          const startY = y;

          // Point d'arrivée
          const endX = x + Math.cos(angle) * length;
          const endY = y + Math.sin(angle) * length;

          // Largeur de la coulée
          const flowWidth = 8 + Math.random() * 12; // Plus large pour l'émission

          // Dessiner la coulée de lave
          const flowGradient = ctx.createLinearGradient(startX, startY, endX, endY);
          flowGradient.addColorStop(0, 'rgb(255, 255, 200)');
          flowGradient.addColorStop(1, 'rgba(180, 100, 50, 0.5)');

          ctx.strokeStyle = flowGradient;
          ctx.lineWidth = flowWidth;
          ctx.beginPath();
          ctx.moveTo(startX, startY);

          // Ajouter des points de contrôle pour une courbe (mêmes que la texture)
          const cp1x = startX + (endX - startX) * 0.3 + (Math.random() * 30 - 15);
          const cp1y = startY + (endY - startY) * 0.3 + (Math.random() * 30 - 15);
          const cp2x = startX + (endX - startX) * 0.6 + (Math.random() * 30 - 15);
          const cp2y = startY + (endY - startY) * 0.6 + (Math.random() * 30 - 15);

          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
          ctx.stroke();
        }
      }
    }
  }

  /**
   * Génère une bump map pour les reliefs volcaniques
   */
  generateLavaBumpMap(ctx, width, height) {
    // Remplir avec un gris moyen pour une élévation neutre
    ctx.fillStyle = 'rgb(128, 128, 128)';
    ctx.fillRect(0, 0, width, height);

    // Générer du relief avec du bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées pour le bruit
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Plusieurs octaves de bruit pour le relief
        let elevation = this.noise2D(nx * 4 + 12.3, ny * 4 + 45.6) * 0.5;
        elevation += this.noise2D(nx * 8 + 78.9, ny * 8 + 10.1) * 0.25;
        elevation += this.noise2D(nx * 16 + 23.4, ny * 16 + 56.7) * 0.125;

        // Normaliser entre 0 et 1
        elevation = (elevation + 1) * 0.5;

        // Bruit pour les rivières de lave (même que la texture)
        let lavaNoise = this.noise2D(nx * 2 + 789.1, ny * 2 + 456.7) * 0.6;
        lavaNoise += this.noise2D(nx * 4 + 187.2, ny * 4 + 654.3) * 0.3;
        lavaNoise += this.noise2D(nx * 8 + 852.6, ny * 8 + 159.4) * 0.1;

        // Normaliser entre 0 et 1
        lavaNoise = (lavaNoise + 1) * 0.5;

        // Seuil pour les rivières de lave
        const lavaThreshold = 0.6;
        const isLava = lavaNoise > lavaThreshold;

        // Valeur de gris pour la bump map
        let gray;

        if (isLava) {
          // Les rivières de lave sont plus basses (dépressions)
          gray = 60 + Math.floor((lavaNoise - lavaThreshold) * 60);
        } else {
          // Relief normal pour les zones rocheuses
          gray = 128 + Math.floor((elevation - 0.5) * 120);
        }

        ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter les volcans à la bump map
    if (this.hasVolcanoes) {
      // Nombre de volcans (même que la texture)
      const volcanoCount = 3 + Math.floor(Math.random() * 4);

      for (let i = 0; i < volcanoCount; i++) {
        // Position aléatoire (correspondant à la texture)
        const x = Math.random() * width;
        const y = Math.random() * height;

        // Taille du volcan
        const size = 30 + Math.random() * 60;

        // Dessiner le relief du volcan
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
        gradient.addColorStop(0, 'rgb(50, 50, 50)');    // Dépression (cratère)
        gradient.addColorStop(0.2, 'rgb(130, 130, 130)'); // Remontée
        gradient.addColorStop(0.6, 'rgb(220, 220, 220)'); // Relief élevé (cône)
        gradient.addColorStop(1, 'rgb(128, 128, 128)');  // Retour au niveau normal

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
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
   * Convertit une couleur HSL en RGB
   * @param {Number} h - Teinte (0-1)
   * @param {Number} s - Saturation (0-1)
   * @param {Number} l - Luminosité (0-1)
   * @returns {Object} Valeurs RGB (0-1)
   */
  hslToRgb(h, s, l) {
    let r, g, b;

    if (s === 0) {
      r = g = b = l; // Niveaux de gris
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;

      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }

    return { r, g, b };
  }

  /**
   * Met à jour l'animation de la planète
   * @param {Number} delta - Temps écoulé depuis la dernière mise à jour
   * @param {Number} time - Temps total écoulé
   * @override
   */
  update(delta, time) {
    super.update(delta);

    // Animation du halo de chaleur
    if (this.glow) {
      // Pulsation légère
      const scale = 1 + Math.sin(time * 0.001) * 0.03;
      this.glow.scale.set(scale, scale, scale);
    }

    // Animation des particules atmosphériques
    if (this.particles && this.particleData) {
      // Animation de turbulence
      const positions = this.particleData.positions;
      const initialPositions = this.particleData.initialPositions;
      const count = this.particleData.count;

      for (let i = 0; i < count; i++) {
        // Position de base
        const ix = initialPositions[i * 3];
        const iy = initialPositions[i * 3 + 1];
        const iz = initialPositions[i * 3 + 2];

        // Turbulence basée sur le temps
        const turbulence = 0.05;
        const tx = Math.sin(time * 0.001 + i * 0.1) * turbulence;
        const ty = Math.cos(time * 0.0015 + i * 0.2) * turbulence;
        const tz = Math.sin(time * 0.002 + i * 0.3) * turbulence;

        // Mise à jour des positions
        positions[i * 3] = ix + tx;
        positions[i * 3 + 1] = iy + ty;
        positions[i * 3 + 2] = iz + tz;
      }

      // Indiquer que la géométrie a été mise à jour
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // Animation de la lave
    if (this.lavaAnimationData) {
      this.updateLavaAnimation(time);
    }
  }
}
