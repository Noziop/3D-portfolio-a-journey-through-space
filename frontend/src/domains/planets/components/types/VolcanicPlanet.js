import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes volcaniques
 * Planètes à l'activité volcanique intense avec lave et éruptions
 */
export default class VolcanicPlanet extends Planet {
  /**
   * Crée une planète volcanique
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('volcanic', position, size);

    // Propriétés spécifiques aux planètes volcaniques
    this.hasAtmosphere = true;
    this.hasClouds = true; // Nuages de cendres
    this.rotationSpeed = PlanetsConfig.rotationDefaults.default;

    // Définir des couleurs de lave par défaut si elles ne sont pas dans PlanetsConfig
    this.volcanicColors = {
      SURFACE: PlanetsConfig.COLORS.VOLCANIC.SURFACE || '#550000',
      LAVA: PlanetsConfig.COLORS.VOLCANIC.LAVA || '#ff3300',
      LAVA_BRIGHT: PlanetsConfig.COLORS.VOLCANIC.LAVA_BRIGHT || '#ffaa00',
      LAVA_DARK: PlanetsConfig.COLORS.VOLCANIC.LAVA_DARK || '#992200'
    };

    // Propriétés pour les éruptions
    this.volcanoes = [];
    this.lastEruptionTime = 0;
    this.eruptionProbability = 0.001; // Probabilité d'éruption par frame

    // Créer le placeholder initial
    this.createPlaceholder();

    // Planifier le développement progressif
    this.scheduleDevelopment();
  }

  /**
   * Crée le placeholder initial pour la planète
   * @override
   */
  createPlaceholder() {
    // Géométrie simple pour le placeholder
    const geometry = new THREE.SphereGeometry(this.size, 16, 16);

    // Couleur de base rouge-foncé pour une planète volcanique
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.volcanic.colors.base
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère simplifiée
    this.addSimpleAtmosphere();
  }

  /**
   * Ajoute une atmosphère simplifiée
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.05,
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.COLORS.VOLCANIC.ATMOSPHERE,
      transparent: true,
      opacity: 0.3,
      side: THREE.BackSide
    });

    this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(this.atmosphere);
  }

  /**
   * Planifie le développement progressif de la planète
   * @override
   */
  scheduleDevelopment() {
    // Utiliser la file d'attente pour améliorer progressivement
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Surface plus détaillée
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Planète déjà détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `volcanic-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Textures et effets
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Planète déjà détruite

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `volcanic-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore la planète à une qualité moyenne
   */
  upgradeToMediumQuality() {
    // Remplacer la géométrie par une version plus détaillée
    const newGeometry = new THREE.SphereGeometry(this.size, 32, 32);

    // Créer une texture de base
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture volcanique simple
    this.generateSimpleVolcanicTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture,
      emissive: new THREE.Color(PlanetsConfig.COLORS.VOLCANIC.LAVA),
      emissiveIntensity: 0.2
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere(0.6);
  }

  /**
   * Améliore la planète à une qualité élevée
   */
  upgradeToHighQuality() {
    // Remplacer par une géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.size, 64, 64);

    // Créer des textures détaillées
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture volcanique détaillée
    this.generateDetailedVolcanicTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map pour le relief
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Créer une emissive map pour la lave
    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = 1024;
    emissiveCanvas.height = 512;
    const emissiveCtx = emissiveCanvas.getContext('2d');
    this.generateEmissiveMap(emissiveCtx, emissiveCanvas.width, emissiveCanvas.height);
    const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 1.5,
      emissive: new THREE.Color(PlanetsConfig.COLORS.VOLCANIC.LAVA),
      emissiveMap: emissiveMap,
      emissiveIntensity: 0.6,
      shininess: 20
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere(1.0);

    // Ajouter des nuages de cendres
    this.addAshClouds();

    // Configurer les volcans et éruptions
    this.setupVolcanoes();
  }

  /**
   * Génère une texture simple pour l'étape intermédiaire
   */
  generateSimpleVolcanicTexture(ctx, width, height) {
    // Remplir avec la couleur de base volcanique (foncée)
    ctx.fillStyle = this.volcanicColors.SURFACE;
    ctx.fillRect(0, 0, width, height);

    // Ajouter quelques coulées de lave simplifiées
    ctx.fillStyle = this.volcanicColors.LAVA;

    // Quelques lignes de lave aléatoires
    for (let i = 0; i < 8; i++) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;
      const length = 50 + Math.random() * 100;
      const width = 5 + Math.random() * 15;

      ctx.beginPath();
      ctx.moveTo(startX, startY);

      // Créer une ligne sinueuse
      let currentX = startX;
      let currentY = startY;

      for (let j = 0; j < 10; j++) {
        const angleChange = (Math.random() - 0.5) * Math.PI * 0.5;
        const distance = length / 10;

        // Direction de base: vers le bas
        const baseAngle = Math.PI / 2;
        const newAngle = baseAngle + angleChange;

        currentX += Math.cos(newAngle) * distance;
        currentY += Math.sin(newAngle) * distance;

        ctx.lineTo(currentX, currentY);
      }

      ctx.lineWidth = width;
      ctx.stroke();
    }

    // Quelques points de lave (caldeiras)
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 5 + Math.random() * 15;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée de planète volcanique
   */
  generateDetailedVolcanicTexture(ctx, width, height) {
    // Remplir avec la couleur de surface de base
    ctx.fillStyle = this.volcanicColors.SURFACE;
    ctx.fillRect(0, 0, width, height);

    // Générer le terrain avec du bruit
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées [-0.5, 0.5]
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Ajouter un offset pour varier les résultats
        const noiseX = nx + 123.4;
        const noiseY = ny + 567.8;

        // Utiliser le bruit simplex à plusieurs échelles (octaves)
        let val = this.noise2D(noiseX * 2, noiseY * 2) * 0.5;
        val += this.noise2D(noiseX * 4, noiseY * 4) * 0.25;
        val += this.noise2D(noiseX * 8, noiseY * 8) * 0.125;
        val += this.noise2D(noiseX * 16, noiseY * 16) * 0.0625;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Répartir en 3 types de terrain: roche froide, roche chaude, lave
        if (val < 0.4) {
          // Roche sombre (froide)
          const darkness = 0.2 + val * 0.5; // 0.2-0.4
          const r = Math.floor(70 * darkness);
          const g = Math.floor(60 * darkness);
          const b = Math.floor(50 * darkness);
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        } else if (val < 0.7) {
          // Roche chaude (rougeâtre)
          const heat = (val - 0.4) / 0.3; // 0-1
          const r = Math.floor(70 + heat * 80);
          const g = Math.floor(50 + heat * 20);
          const b = Math.floor(40);
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        } else {
          // Lave (très chaude)
          const intensity = (val - 0.7) / 0.3; // 0-1 pour la lave
          const r = Math.floor(200 + intensity * 55);
          const g = Math.floor(50 + intensity * 150);
          const b = Math.floor(10 + intensity * 40);
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        }

        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des rivières et lacs de lave
    this.addLavaFeatures(ctx, width, height);
  }

  /**
   * Ajoute des caractéristiques de lave à la texture
   */
  addLavaFeatures(ctx, width, height) {
    // Nombre de sources de lave (volcans)
    const volcanoCount = 5 + Math.floor(Math.random() * 8);
    const volcanoPositions = [];

    // Créer des volcans (sources de lave)
    for (let i = 0; i < volcanoCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 10 + Math.random() * 25;

      // Enregistrer la position pour créer des coulées de lave
      volcanoPositions.push({ x, y, radius });

      // Dessiner le cratère volcanique
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, this.volcanicColors.LAVA_BRIGHT);
      gradient.addColorStop(0.3, this.volcanicColors.LAVA);
      gradient.addColorStop(1, this.volcanicColors.LAVA_DARK);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Créer des coulées de lave à partir des volcans
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const volcano of volcanoPositions) {
      // Plusieurs coulées par volcan
      const flowCount = 1 + Math.floor(Math.random() * 3);

      for (let i = 0; i < flowCount; i++) {
        // Point de départ: le bord du volcan à un angle aléatoire
        const startAngle = Math.random() * Math.PI * 2;
        const startX = volcano.x + Math.cos(startAngle) * volcano.radius;
        const startY = volcano.y + Math.sin(startAngle) * volcano.radius;

        ctx.beginPath();
        ctx.moveTo(startX, startY);

        // Créer une ligne sinueuse qui descend (suit la gravité)
        let currentX = startX;
        let currentY = startY;
        const segments = 20 + Math.floor(Math.random() * 30);
        const maxLength = height / 2;

        for (let j = 0; j < segments; j++) {
          // Direction de base: vers le bas avec des variations
          const angleChange = (Math.random() - 0.5) * Math.PI * 0.7;
          const baseAngle = Math.PI / 2; // vers le bas
          const newAngle = baseAngle + angleChange;

          const segmentLength = maxLength / segments;
          currentX += Math.cos(newAngle) * segmentLength;
          currentY += Math.sin(newAngle) * segmentLength;

          // Rester dans les limites
          currentX = Math.max(0, Math.min(width, currentX));
          currentY = Math.max(0, Math.min(height, currentY));

          ctx.lineTo(currentX, currentY);
        }

        // Dégradé pour la coulée de lave
        const gradient = ctx.createLinearGradient(startX, startY, currentX, currentY);
        gradient.addColorStop(0, this.volcanicColors.LAVA_BRIGHT);
        gradient.addColorStop(0.3, this.volcanicColors.LAVA);
        gradient.addColorStop(1, this.volcanicColors.LAVA_DARK);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2 + Math.random() * 8;
        ctx.stroke();
      }
    }
  }

  /**
   * Génère une bump map pour le relief volcanique
   */
  generateBumpMap(ctx, width, height) {
    // Remplir de noir (pas de relief)
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    // Générer du relief avec du bruit
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit à plusieurs échelles
        let noise = this.noise2D(nx * 2, ny * 2) * 0.5;
        noise += this.noise2D(nx * 4, ny * 4) * 0.25;
        noise += this.noise2D(nx * 8, ny * 8) * 0.125;
        noise += this.noise2D(nx * 16, ny * 16) * 0.0625;

        // Normaliser entre 0 et 1
        noise = (noise + 1) * 0.5;

        // Accentuer les hautes valeurs pour créer des montagnes volcaniques plus prononcées
        noise = Math.pow(noise, 0.8);

        // Convertir en valeur de gris
        const value = Math.floor(noise * 255);
        ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter les cratères volcaniques pour un relief plus prononcé
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 5 + Math.random() * 25;

      // Cratère en relief positif (montagne conique)
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'white'); // Sommet
      gradient.addColorStop(0.6, 'gray'); // Pentes
      gradient.addColorStop(1, 'black'); // Base

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une carte d'émission pour les zones incandescentes (lave)
   */
  generateEmissiveMap(ctx, width, height) {
    // Fond noir (pas d'émission par défaut)
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    // Ajouter des points d'émission pour les zones de lave
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Bruit pour déterminer les zones de lave
        let noise = this.noise2D(nx * 3, ny * 3) * 0.5;
        noise += this.noise2D(nx * 6, ny * 6) * 0.25;
        noise += this.noise2D(nx * 12, ny * 12) * 0.125;

        // Normaliser entre 0 et 1
        noise = (noise + 1) * 0.5;

        // Seuil pour les zones lumineuses (lave)
        if (noise > 0.75) {
          // Intensité basée sur le dépassement du seuil
          const intensity = (noise - 0.75) * 4; // 0-1

          // Couleur avec intensité variable
          const r = Math.floor(255 * intensity);
          const g = Math.floor(180 * intensity);
          const b = Math.floor(50 * intensity);

          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter des rivières de lave plus prononcées
    for (let i = 0; i < 15; i++) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      ctx.beginPath();
      ctx.moveTo(startX, startY);

      let currentX = startX;
      let currentY = startY;
      const segments = 10 + Math.floor(Math.random() * 20);

      for (let j = 0; j < segments; j++) {
        // Direction plutôt vers le bas (gravité)
        const angleChange = (Math.random() - 0.5) * Math.PI * 0.7;
        const baseAngle = Math.PI / 2;
        const newAngle = baseAngle + angleChange;

        const segmentLength = 5 + Math.random() * 15;
        currentX += Math.cos(newAngle) * segmentLength;
        currentY += Math.sin(newAngle) * segmentLength;

        // Rester dans les limites
        currentX = Math.max(0, Math.min(width, currentX));
        currentY = Math.max(0, Math.min(height, currentY));

        ctx.lineTo(currentX, currentY);
      }

      // Couleur pour l'émission de la lave
      const gradient = ctx.createLinearGradient(startX, startY, currentX, currentY);
      gradient.addColorStop(0, 'rgb(255, 200, 50)');
      gradient.addColorStop(0.5, 'rgb(255, 150, 30)');
      gradient.addColorStop(1, 'rgb(200, 50, 0)');

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1 + Math.random() * 4;
      ctx.stroke();
    }
  }

  /**
   * Améliore l'atmosphère avec un matériau plus sophistiqué
   */
  upgradeAtmosphere(intensity = 1.0) {
    if (this.atmosphere) {
      // Remplacer l'atmosphère par une version plus sophistiquée
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.08,
        32,
        32
      );

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: PlanetsConfig.COLORS.VOLCANIC.ATMOSPHERE,
        transparent: true,
        opacity: 0.3 * intensity,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
      });

      // Libérer les anciennes ressources
      this.atmosphere.geometry.dispose();
      this.atmosphere.material.dispose();

      // Mettre à jour l'atmosphère
      this.atmosphere.geometry = atmosphereGeometry;
      this.atmosphere.material = atmosphereMaterial;
    }
  }

  /**
   * Ajoute des nuages de cendres
   */
  addAshClouds() {
    const cloudsGeometry = new THREE.SphereGeometry(this.size * 1.06, 32, 32);

    // Créer la texture des nuages
    const cloudsCanvas = document.createElement('canvas');
    cloudsCanvas.width = 1024;
    cloudsCanvas.height = 512;
    const cloudsCtx = cloudsCanvas.getContext('2d');

    // Générer la texture de nuages de cendres
    this.generateAshCloudsTexture(cloudsCtx, cloudsCanvas.width, cloudsCanvas.height);
    const cloudsTexture = new THREE.CanvasTexture(cloudsCanvas);

    const cloudsMaterial = new THREE.MeshPhongMaterial({
      map: cloudsTexture,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending
    });

    this.clouds = new THREE.Mesh(cloudsGeometry, cloudsMaterial);
    this.mesh.add(this.clouds);
  }

  /**
   * Génère une texture de nuages de cendres
   */
  generateAshCloudsTexture(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);

    // Générer des nuages de cendres avec bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const nx = x / width - 0.5 + 789.1; // Offset différent pour varier
        const ny = y / height - 0.5 + 345.6;

        // Plusieurs octaves de bruit
        let val = this.noise2D(nx * 3, ny * 3) * 0.5;
        val += this.noise2D(nx * 6, ny * 6) * 0.25;
        val += this.noise2D(nx * 12, ny * 12) * 0.125;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Seuil pour la formation des nuages
        if (val > 0.5) {
          // Rendre les nuages plus ou moins denses
          const alpha = (val - 0.5) * 2; // 0-1

          // Nuances de gris foncé à rouge pour les cendres
          const r = Math.floor(100 + alpha * 50);
          const g = Math.floor(90 + alpha * 30);
          const b = Math.floor(90 + alpha * 10);

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.7})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  /**
   * Configure les volcans pour les éruptions
   */
  setupVolcanoes() {
    // Nombre de volcans actifs
    const volcanoCount = 3 + Math.floor(Math.random() * 5);

    // Créer les volcans à des positions aléatoires
    for (let i = 0; i < volcanoCount; i++) {
      // Position sur la sphère
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);

      const volcano = {
        position: new THREE.Spherical(this.size * 1.01, theta, phi),
        lastEruption: 0,
        strength: 0.5 + Math.random() * 0.5, // Force des éruptions
        frequency: 0.001 + Math.random() * 0.003, // Fréquence des éruptions
        particles: []
      };

      this.volcanoes.push(volcano);
    }
  }

  /**
   * Crée une éruption volcanique
   */
  createEruption(volcano) {
    // Ne rien faire si la planète n'est pas dans une scène
    if (!this.mesh || !this.mesh.parent) return;

    // Convertir la position sphérique en vecteur
    const position = new THREE.Vector3();
    position.setFromSpherical(volcano.position);

    // Nombre de particules
    const particleCount = 30 + Math.floor(Math.random() * 50);

    // Géométrie pour les particules
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // Direction de base de l'éruption (normale à la surface)
    const direction = position.clone().normalize();

    // Coordonnées locales
    const localPosition = position.clone();

    for (let i = 0; i < particleCount; i++) {
      // Position initiale: au sommet du volcan
      positions[i * 3] = localPosition.x;
      positions[i * 3 + 1] = localPosition.y;
      positions[i * 3 + 2] = localPosition.z;

      // Couleur: du jaune au rouge
      const hue = 10 + Math.random() * 30; // Tons de rouge-orange
      const saturation = 80 + Math.random() * 20;
      const lightness = 50 + Math.random() * 30;

      const color = new THREE.Color(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Taille variable
      sizes[i] = 0.2 + Math.random() * 0.8;
    }

    // Configurer la géométrie des particules
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Matériau pour les particules
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.8,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    // Créer le système de particules
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    this.mesh.add(particles);

    // Données pour l'animation
    const particleData = {
      velocities: [], // Vitesse de chaque particule
      startTime: Date.now(),
      lifetime: 3000 + Math.random() * 2000, // Durée de vie de l'éruption
      baseDirection: direction,
      strength: volcano.strength,
      geometry: particleGeometry,
      material: particleMaterial,
      mesh: particles
    };

    // Initialiser les vitesses
    for (let i = 0; i < particleCount; i++) {
      // Direction de base + dispersion aléatoire
      const disperseX = (Math.random() - 0.5) * 0.8;
      const disperseY = (Math.random() - 0.5) * 0.8;
      const disperseZ = (Math.random() - 0.5) * 0.8;

      const velocity = direction.clone().add(
        new THREE.Vector3(disperseX, disperseY, disperseZ)
      ).normalize();

      // Magnitude de la vitesse
      const speed = (0.01 + Math.random() * 0.02) * volcano.strength;
      velocity.multiplyScalar(speed);

      particleData.velocities.push(velocity);
    }

    // Ajouter à la liste d'éruptions actives
    volcano.particles.push(particleData);

    // Mettre à jour le timestamp de la dernière éruption
    volcano.lastEruption = Date.now();
  }

  /**
   * Met à jour les particules d'éruption
   */
  updateEruptions(delta) {
    const now = Date.now();

    // Pour chaque volcan
    for (const volcano of this.volcanoes) {
      // Vérifier s'il faut créer une nouvelle éruption
      if (now - volcano.lastEruption > 10000 / volcano.frequency) {
        if (Math.random() < volcano.frequency * 10) {
          this.createEruption(volcano);
        }
      }

      // Mettre à jour les particules existantes
      for (let i = volcano.particles.length - 1; i >= 0; i--) {
        const particleData = volcano.particles[i];

        // Vérifier si l'éruption est terminée
        if (now - particleData.startTime > particleData.lifetime) {
          // Supprimer les particules expirées
          if (particleData.mesh.parent) {
            particleData.mesh.parent.remove(particleData.mesh);
          }
          particleData.geometry.dispose();
          particleData.material.dispose();
          volcano.particles.splice(i, 1);
          continue;
        }

        // Calculer l'opacité en fonction du temps de vie
        const ageRatio = (now - particleData.startTime) / particleData.lifetime;
        particleData.material.opacity = Math.max(0, 1 - ageRatio);

        // Facteur de gravité qui augmente avec le temps
        const gravityFactor = Math.min(1, ageRatio * 2);

        // Mettre à jour la position des particules
        const positions = particleData.geometry.attributes.position.array;

        for (let j = 0; j < positions.length / 3; j++) {
          const j3 = j * 3;
          const vel = particleData.velocities[j];

          // Appliquer la vitesse
          positions[j3] += vel.x * delta * 60;
          positions[j3 + 1] += vel.y * delta * 60;
          positions[j3 + 2] += vel.z * delta * 60;

          // Appliquer la gravité vers le centre de la planète
          const particlePos = new THREE.Vector3(
            positions[j3], positions[j3 + 1], positions[j3 + 2]
          );

          const gravityDir = particlePos.clone().normalize().negate();
          const gravityStrength = 0.0005 * gravityFactor;

          vel.x += gravityDir.x * gravityStrength * delta * 60;
          vel.y += gravityDir.y * gravityStrength * delta * 60;
          vel.z += gravityDir.z * gravityStrength * delta * 60;

          // Réduire la vitesse (friction)
          vel.multiplyScalar(0.99);
        }

        // Marquer les positions comme ayant changé
        particleData.geometry.attributes.position.needsUpdate = true;
      }
    }
  }

  /**
   * Fonction simplifiée pour simuler un bruit de Perlin 2D
   * Identique aux autres classes de planètes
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
   * @override
   */
  update(delta) {
    super.update(delta);

    // Animation des nuages de cendres
    if (this.clouds) {
      this.clouds.rotation.y += this.rotationSpeed * 0.2 * delta;
    }

    // Animer les éruptions volcaniques
    this.updateEruptions(delta);
  }

  /**
   * Libère les ressources
   * @override
   */
  dispose() {
    // Nettoyer les éruptions
    for (const volcano of this.volcanoes) {
      for (const particleData of volcano.particles) {
        if (particleData.mesh.parent) {
          particleData.mesh.parent.remove(particleData.mesh);
        }
        particleData.geometry.dispose();
        particleData.material.dispose();
      }
    }

    this.volcanoes = [];

    // Appeler la méthode dispose du parent
    super.dispose();
  }
}
