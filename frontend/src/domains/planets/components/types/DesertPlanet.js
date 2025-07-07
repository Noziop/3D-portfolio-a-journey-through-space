import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes désertiques
 * Planètes arides avec de vastes étendues de sable et quelques formations rocheuses
 */
export default class DesertPlanet extends Planet {
  /**
   * Crée une planète désertique
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('desert', position, size);

    // Propriétés spécifiques aux planètes désertiques
    this.hasAtmosphere = true;
    this.hasDunes = true;
    this.hasMesas = Math.random() > 0.5;  // 50% de chance d'avoir des mesas (formations rocheuses)
    this.rotationSpeed = PlanetsConfig.rotationDefaults.default;

    // Variation de couleur (de jaune pâle à orange-rouge)
    this.sandHue = Math.random() * 0.1 + 0.08; // Entre 0.08 et 0.18 (jaune-orange)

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

    // Couleur de base sable pour une planète désertique
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.desert.colors.base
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
      color: PlanetsConfig.typeSpecific.desert.atmosphere || 0xcccccc,
      transparent: true,
      opacity: 0.2,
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
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Texture de base
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Planète détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `desert-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Texture détaillée et effets
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `desert-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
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

    // Générer la texture de base avec sable et roches
    this.generateSimpleDesertTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture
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

    // Générer la texture détaillée avec dunes et formations
    this.generateDetailedDesertTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map pour les reliefs désertiques
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateDesertBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Nouveau matériau avec effets désertiques
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.8,
      shininess: 5, // Surface peu réfléchissante (sable)
      specular: new THREE.Color(0x553311)
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Ajouter des nuages de poussière si nécessaire
    if (Math.random() > 0.7) {
      this.addDustClouds();
    }

    // Ajouter des tempêtes ou tourbillons de sable occasionnels
    if (Math.random() > 0.7) {
      this.addSandStorms();
    }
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
        color: PlanetsConfig.COLORS.DESERT.ATMOSPHERE,
        transparent: true,
        opacity: 0.2,
        side: THREE.BackSide,
        blending: THREE.NormalBlending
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
   * Ajoute des nuages de poussière
   */
  addDustClouds() {
    const cloudsGeometry = new THREE.SphereGeometry(this.size * 1.015, 32, 32);

    // Créer la texture des nuages
    const cloudsCanvas = document.createElement('canvas');
    cloudsCanvas.width = 1024;
    cloudsCanvas.height = 512;
    const cloudsCtx = cloudsCanvas.getContext('2d');

    // Générer les nuages avec du bruit
    this.generateDustCloudsTexture(cloudsCtx, cloudsCanvas.width, cloudsCanvas.height);
    const cloudsTexture = new THREE.CanvasTexture(cloudsCanvas);

    const cloudsMaterial = new THREE.MeshPhongMaterial({
      map: cloudsTexture,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending
    });

    this.clouds = new THREE.Mesh(cloudsGeometry, cloudsMaterial);
    this.mesh.add(this.clouds);
  }

  /**
   * Ajoute des tempêtes de sable et tourbillons
   */
  addSandStorms() {
    // Créer un système de particules pour les tempêtes
    const particleCount = 300;
    const stormGeometry = new THREE.BufferGeometry();

    // Positions des particules
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const color = new THREE.Color();

    // Choisir aléatoirement une ou plusieurs zones pour les tempêtes
    const stormCount = 1 + Math.floor(Math.random() * 3);
    const stormCenters = [];

    for (let s = 0; s < stormCount; s++) {
      // Position aléatoire sur la sphère
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      stormCenters.push({
        phi,
        theta,
        radius: this.size * 0.2 + Math.random() * this.size * 0.3, // Taille de la tempête
        height: 0.01 + Math.random() * 0.03 // Hauteur de la tempête
      });
    }

    for (let i = 0; i < particleCount; i++) {
      // Choisir aléatoirement une tempête
      const stormIndex = Math.floor(Math.random() * stormCount);
      const storm = stormCenters[stormIndex];

      // Position aléatoire dans la zone de tempête
      const radiusScale = Math.random(); // Pour distribution uniforme
      const radius = storm.radius * Math.sqrt(radiusScale);
      const angle = Math.random() * Math.PI * 2;

      // Coordonnées polaires relatives au centre de la tempête
      const rPhi = storm.phi + Math.cos(angle) * radius / (this.size * Math.sin(storm.theta));
      const rTheta = storm.theta + Math.sin(angle) * radius / this.size;

      // Hauteur au-dessus de la surface
      const height = this.size * (1 + Math.random() * storm.height);

      // Convertir en coordonnées cartésiennes
      const x = height * Math.sin(rTheta) * Math.cos(rPhi);
      const y = height * Math.sin(rTheta) * Math.sin(rPhi);
      const z = height * Math.cos(rTheta);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Couleur des particules (teintes sable)
      const dustHue = this.sandHue - 0.01 + Math.random() * 0.02;
      const dustSat = 0.4 + Math.random() * 0.3;
      const dustLit = 0.3 + Math.random() * 0.3;

      color.setHSL(dustHue, dustSat, dustLit);

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Taille variable des particules
      sizes[i] = 0.5 + Math.random() * 1.5;
    }

    stormGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    stormGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    stormGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Créer une texture de particule
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');

    // Dessiner une particule diffuse
    const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(8, 8, 8, 0, Math.PI * 2);
    ctx.fill();

    const particleTexture = new THREE.CanvasTexture(canvas);

    // Matériau de particules
    const stormMaterial = new THREE.PointsMaterial({
      size: 2,
      map: particleTexture,
      blending: THREE.NormalBlending,
      transparent: true,
      vertexColors: true,
      depthWrite: false
    });

    // Créer le système de tempête
    this.sandStorm = new THREE.Points(stormGeometry, stormMaterial);
    this.mesh.add(this.sandStorm);

    // Stocker les données pour l'animation
    this.stormData = {
      positions: positions,
      initialPositions: positions.slice(),
      centers: stormCenters,
      count: particleCount
    };
  }

  /**
   * Génère une texture simple pour les planètes désertiques
   */
  generateSimpleDesertTexture(ctx, width, height) {
    // Remplir avec la couleur de base sable
    ctx.fillStyle = PlanetsConfig.typeSpecific.desert.colors.base;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des variations de couleur pour le sable
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width;
        const ny = y / height;

        // Simuler des variations de sable avec un simple gradient
        const noiseValue = Math.sin(nx * 5) * Math.cos(ny * 7) * 0.5 + 0.5;

        // Déterminer la couleur en fonction du bruit
        const h = this.sandHue * 360; // Teinte de base (jaune-orange)
        const s = 60 + noiseValue * 20; // Saturation
        const l = 50 + noiseValue * 25; // Luminosité

        ctx.fillStyle = `hsl(${h}, ${s}%, ${l}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter quelques roches éparses
    const rockColor = "#8a6642"; // Couleur de roche brune
    ctx.fillStyle = rockColor;

    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 2 + Math.random() * 5;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour les planètes désertiques
   */
  generateDetailedDesertTexture(ctx, width, height) {
    // Remplir avec la couleur de base sable
    ctx.fillStyle = PlanetsConfig.typeSpecific.desert.colors.base;
    ctx.fillRect(0, 0, width, height);

    // Générer une surface désertique avec du bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées pour le bruit
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Plusieurs octaves de bruit
        let sandNoise = this.noise2D(nx * 3 + 97.1, ny * 3 + 25.4) * 0.5;
        sandNoise += this.noise2D(nx * 6 + 123.4, ny * 6 + 234.5) * 0.25;
        sandNoise += this.noise2D(nx * 12 + 45.6, ny * 12 + 67.8) * 0.125;

        // Normaliser entre 0 et 1
        sandNoise = (sandNoise + 1) * 0.5;

        // Créer un bruit pour les formations rocheuses
        let rockNoise = 0;
        if (this.hasMesas) {
          rockNoise = this.noise2D(nx * 2 + 789.1, ny * 2 + 456.7) * 0.6;
          rockNoise += this.noise2D(nx * 4 + 187.2, ny * 4 + 654.3) * 0.3;
          rockNoise += this.noise2D(nx * 8 + 852.6, ny * 8 + 159.4) * 0.1;

          // Normaliser entre 0 et 1
          rockNoise = (rockNoise + 1) * 0.5;
        }

        // Seuil pour les formations rocheuses
        const rockThreshold = 0.76;
        const isRock = this.hasMesas && rockNoise > rockThreshold;

        // Créer un bruit pour les dunes
        let duneNoise = 0;
        if (this.hasDunes) {
          // Utiliser une fréquence plus basse pour les ondulations de dunes
          duneNoise = Math.sin(nx * 10 + ny * 5) * 0.5;
          duneNoise += Math.cos(nx * 15 - ny * 7) * 0.3;
          duneNoise += Math.sin(nx * 25 + ny * 12) * 0.2;

          // Normaliser entre 0 et 1
          duneNoise = (duneNoise + 1) * 0.5;
        }

        // Créer un effet de latitude pour les variations climatiques
        const latitude = Math.abs(ny) * 2; // 0 à l'équateur, 1 aux pôles

        // Déterminer la couleur en fonction du type de terrain
        let h, s, l;

        if (isRock) {
          // Formations rocheuses
          const rockIntensity = (rockNoise - rockThreshold) / (1 - rockThreshold);

          // La couleur varie en fonction de l'intensité de la roche
          h = (this.sandHue * 360 - 15) % 360; // Teinte légèrement plus rougeâtre
          s = 30 + rockIntensity * 20;
          l = 20 + rockIntensity * 20;
        } else {
          // Zones sableuses
          h = this.sandHue * 360; // Teinte de base

          if (this.hasDunes) {
            // Modulation de la luminosité pour créer des dunes
            const duneFactor = duneNoise * 0.6 + 0.4;
            s = 60 + duneFactor * 20;
            l = 40 + duneFactor * 30;
          } else {
            // Variations aléatoires de sable
            s = 60 + sandNoise * 20;
            l = 40 + sandNoise * 30;
          }

          // Ajuster en fonction de la latitude (plus clair à l'équateur, plus foncé aux pôles)
          l = l * (1 - latitude * 0.3);
        }

        // Appliquer la couleur finale
        ctx.fillStyle = `hsl(${h}, ${s}%, ${l}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Si activé, ajouter des formations rocheuses supplémentaires (mesas)
    if (this.hasMesas) {
      this.addMesaFormations(ctx, width, height);
    }
  }

  /**
   * Ajoute des formations de type mesa (plateaux rocheux)
   */
  addMesaFormations(ctx, width, height) {
    // Nombre de formations
    const formationCount = 2 + Math.floor(Math.random() * 3);

    for (let i = 0; i < formationCount; i++) {
      // Position aléatoire
      const x = Math.random() * width;
      const y = Math.random() * height;

      // Taille de la formation
      const size = 20 + Math.random() * 40;

      // Forme irrégulière
      const points = [];
      const pointCount = 5 + Math.floor(Math.random() * 4);

      for (let j = 0; j < pointCount; j++) {
        const angle = (j / pointCount) * Math.PI * 2;
        const dist = size * (0.7 + Math.random() * 0.3);
        points.push({
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist
        });
      }

      // Dessiner la formation rocheuse
      ctx.fillStyle = "#8c6d4c"; // Couleur mesa (brun-orangé)
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let j = 1; j < pointCount; j++) {
        ctx.lineTo(points[j].x, points[j].y);
      }

      ctx.closePath();
      ctx.fill();

      // Ajouter des détails et ombres
      ctx.fillStyle = "#5a4634"; // Couleur d'ombre de mesa (brun foncé)

      for (let j = 0; j < pointCount; j++) {
        const current = points[j];
        const next = points[(j + 1) % pointCount];

        // Créer une ombre sur un côté aléatoire
        if (Math.random() > 0.5) {
          ctx.beginPath();
          ctx.moveTo(current.x, current.y);
          ctx.lineTo(next.x, next.y);
          ctx.lineTo((current.x + next.x) / 2, (current.y + next.y) / 2 + 10);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  /**
   * Génère une bump map pour les reliefs désertiques
   */
  generateDesertBumpMap(ctx, width, height) {
    // Remplir avec un gris moyen pour une élévation neutre
    ctx.fillStyle = 'rgb(128, 128, 128)';
    ctx.fillRect(0, 0, width, height);

    // Générer du relief avec du bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées pour le bruit
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Plusieurs octaves de bruit pour le relief de base
        let elevation = this.noise2D(nx * 4 + 12.3, ny * 4 + 45.6) * 0.4;
        elevation += this.noise2D(nx * 8 + 78.9, ny * 8 + 10.1) * 0.2;
        elevation += this.noise2D(nx * 16 + 23.4, ny * 16 + 56.7) * 0.1;

        // Normaliser entre 0 et 1
        elevation = (elevation + 1) * 0.5;

        // Créer un bruit pour les formations rocheuses si activé
        let rockNoise = 0;
        if (this.hasMesas) {
          rockNoise = this.noise2D(nx * 2 + 789.1, ny * 2 + 456.7) * 0.6;
          rockNoise += this.noise2D(nx * 4 + 187.2, ny * 4 + 654.3) * 0.3;
          rockNoise += this.noise2D(nx * 8 + 852.6, ny * 8 + 159.4) * 0.1;

          // Normaliser entre 0 et 1
          rockNoise = (rockNoise + 1) * 0.5;
        }

        // Seuil pour les formations rocheuses
        const rockThreshold = 0.76;
        const isRock = this.hasMesas && rockNoise > rockThreshold;

        // Créer un bruit pour les dunes si activé
        let duneHeight = 0;
        if (this.hasDunes) {
          // Utiliser une fréquence plus basse pour les ondulations de dunes
          duneHeight = Math.sin(nx * 10 + ny * 5) * 0.5;
          duneHeight += Math.cos(nx * 15 - ny * 7) * 0.3;
          duneHeight += Math.sin(nx * 25 + ny * 12) * 0.2;

          // Normaliser entre 0 et 1
          duneHeight = (duneHeight + 1) * 0.5;
        }

        // Valeur de gris pour la bump map
        let gray;

        if (isRock) {
          // Les formations rocheuses sont plus élevées
          const rockHeight = rockNoise * 200 + 55; // 55-255
          gray = Math.floor(rockHeight);
        } else if (this.hasDunes) {
          // Dunes de sable avec des hauteurs variables
          gray = 100 + Math.floor(duneHeight * 70);
        } else {
          // Relief naturel du terrain
          gray = 100 + Math.floor(elevation * 40);
        }

        ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Si activé, ajouter des formations rocheuses supplémentaires (mesas)
    if (this.hasMesas) {
      this.addMesaFormationsBump(ctx, width, height);
    }
  }

  /**
   * Ajoute des formations de type mesa (plateaux rocheux) à la bump map
   */
  addMesaFormationsBump(ctx, width, height) {
    // Nombre de formations (même que dans la texture)
    const formationCount = 2 + Math.floor(Math.random() * 3);

    for (let i = 0; i < formationCount; i++) {
      // Position aléatoire (correspondant à la texture)
      const x = Math.random() * width;
      const y = Math.random() * height;

      // Taille de la formation
      const size = 20 + Math.random() * 40;

      // Forme irrégulière
      const points = [];
      const pointCount = 5 + Math.floor(Math.random() * 4);

      for (let j = 0; j < pointCount; j++) {
        const angle = (j / pointCount) * Math.PI * 2;
        const dist = size * (0.7 + Math.random() * 0.3);
        points.push({
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist
        });
      }

      // Dessiner la formation rocheuse (très élevée dans la bump map)
      ctx.fillStyle = 'rgb(220, 220, 220)';  // Presque blanc, très élevé
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let j = 1; j < pointCount; j++) {
        ctx.lineTo(points[j].x, points[j].y);
      }

      ctx.closePath();
      ctx.fill();

      // Ajouter des détails et légères dépressions
      ctx.fillStyle = 'rgb(180, 180, 180)';  // Un peu moins élevé

      for (let j = 0; j < pointCount; j++) {
        const current = points[j];
        const next = points[(j + 1) % pointCount];

        // Créer une zone légèrement dépressionnaire sur un côté aléatoire
        if (Math.random() > 0.5) {
          ctx.beginPath();
          ctx.moveTo(current.x, current.y);
          ctx.lineTo(next.x, next.y);
          ctx.lineTo((current.x + next.x) / 2, (current.y + next.y) / 2 + 10);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  /**
   * Génère une texture pour les nuages de poussière
   */
  generateDustCloudsTexture(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);

    // Générer des nuages de poussière avec bruit Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const nx = x / width - 0.5 + 135.7; // Offset différent
        const ny = y / height - 0.5 + 246.8;

        // Plusieurs octaves de bruit
        let val = this.noise2D(nx * 2.5, ny * 2.5) * 0.5;
        val += this.noise2D(nx * 5, ny * 5) * 0.25;
        val += this.noise2D(nx * 10, ny * 10) * 0.125;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Les nuages de poussière sont plus présents aux zones équatoriales
        const latitude = Math.abs(ny * 2);  // 0 à l'équateur, 1 aux pôles
        val = val * (1 - Math.pow(latitude, 2) * 0.7);

        // Seuil pour la formation des nuages
        if (val > 0.45) {
          // Nuages plus denses à l'équateur, plus fins aux pôles
          const alpha = (val - 0.45) * 1.8;
          const alphaAdjusted = Math.min(0.7, alpha * (0.7 - latitude * 0.5));

          // Couleur légèrement teintée comme le sable
          const h = this.sandHue * 360;
          const s = '40%';
          const l = '80%';

          ctx.fillStyle = `hsla(${h}, ${s}, ${l}, ${alphaAdjusted})`;
          ctx.fillRect(x, y, 1, 1);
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

    // Animation des nuages de poussière
    if (this.clouds) {
      // Rotation lente des nuages
      this.clouds.rotation.y += this.rotationSpeed * 0.4 * delta;
    }

    // Animation des tempêtes de sable
    if (this.sandStorm && this.stormData) {
      const positions = this.stormData.positions;
      const initialPositions = this.stormData.initialPositions;
      const centers = this.stormData.centers;
      const count = this.stormData.count;

      // Faire tourner les tempêtes autour de leurs centres
      for (let i = 0; i < count; i++) {
        // Pour chaque particule, trouver le centre de tempête le plus proche
        let closestDistance = Infinity;
        let closestCenter = null;

        const px = initialPositions[i * 3];
        const py = initialPositions[i * 3 + 1];
        const pz = initialPositions[i * 3 + 2];

        // Convertir en coordonnées polaires
        const r = Math.sqrt(px * px + py * py + pz * pz);
        const theta = Math.acos(pz / r);
        const phi = Math.atan2(py, px);

        for (const center of centers) {
          // Distance angulaire
          const dTheta = theta - center.theta;
          const dPhi = Math.min(
            Math.abs(phi - center.phi),
            Math.abs(phi - center.phi + Math.PI * 2),
            Math.abs(phi - center.phi - Math.PI * 2)
          );

          const distance = Math.sqrt(dTheta * dTheta + dPhi * dPhi);

          if (distance < closestDistance) {
            closestDistance = distance;
            closestCenter = center;
          }
        }

        if (closestCenter) {
          // Animation tourbillonnante
          const angle = time * 0.001 + i * 0.1;
          const spiralRadius = 0.05 + Math.random() * 0.02;
          const spiralX = Math.cos(angle) * spiralRadius;
          const spiralY = Math.sin(angle) * spiralRadius;
          const spiralZ = (Math.sin(time * 0.0005 + i * 0.05) * 0.01);

          // Appliquer le mouvement de spirale
          positions[i * 3] = px + spiralX;
          positions[i * 3 + 1] = py + spiralY;
          positions[i * 3 + 2] = pz + spiralZ;
        }
      }

      // Indiquer que la géométrie a été mise à jour
      this.sandStorm.geometry.attributes.position.needsUpdate = true;
    }
  }
}
