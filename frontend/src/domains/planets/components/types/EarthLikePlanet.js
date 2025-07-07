import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes de type Terre
 * Planètes habitables avec océans, continents, atmosphère et nuages
 */
export default class EarthLikePlanet extends Planet {
  /**
   * Crée une planète de type terrestre
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('earthLike', position, size);

    // Définir propriétés spécifiques aux planètes terrestres
    this.hasAtmosphere = true;
    this.hasClouds = true;
    this.hasOceans = true;
    this.rotationSpeed = PlanetsConfig.typeSpecific.earthLike.rotationSpeed.min;

    // Initialiser avec un placeholder
    this.createPlaceholder();

    // Planifier l'amélioration de la planète
    this.scheduleDevelopment();
  }

  /**
   * Crée le placeholder initial pour la planète
   * @override
   */
  createPlaceholder() {
    // Placeholder simple en basse résolution
    const geometry = new THREE.SphereGeometry(this.size, 16, 16);

    // Couleur de base bleutée pour une planète terrestre
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.earthLike.colors.land
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère simplifiée
    this.addSimpleAtmosphere();
  }

  /**
   * Ajoute une atmosphère simplifiée autour de la planète
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.025,
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.earthLike.atmosphereParams.color,
      transparent: true,
      opacity: 0.2,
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
    // Utiliser directement la file d'attente depuis this.taskQueue au lieu de this.getTaskQueue()
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Surface plus détaillée
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Planète déjà détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `earth-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Textures et nuages
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Planète déjà détruite

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `earth-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore la planète à une qualité moyenne (première étape)
   */
  upgradeToMediumQuality() {
    // Remplacer la géométrie par une version plus détaillée
    const newGeometry = new THREE.SphereGeometry(this.size, 32, 32);

    // Créer une texture de base
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture terrestre simple
    this.generateSimpleEarthTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;
  }

  /**
   * Améliore la planète à une qualité élevée (dernière étape)
   */
  upgradeToHighQuality() {
    // Remplacer par une géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.size, 64, 64);

    // Créer une texture détaillée
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture terrestre détaillée
    this.generateDetailedEarthTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map pour le relief
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.5,
      specular: new THREE.Color(0x111111),
      shininess: 5
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere();

    // Ajouter des nuages
    this.addClouds();
  }

  /**
   * Améliore l'atmosphère avec un matériau plus sophistiqué
   */
  upgradeAtmosphere() {
    if (this.atmosphere) {
      // Remplacer l'atmosphère par une version plus sophistiquée
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.025,
        32,
        32
      );

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: PlanetsConfig.typeSpecific.earthLike.atmosphereParams.color,
        transparent: true,
        opacity: 0.2,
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
   * Ajoute une couche de nuages autour de la planète
   */
  addClouds() {
    const cloudsGeometry = new THREE.SphereGeometry(this.size * 1.02, 32, 32);

    // Créer la texture des nuages
    const cloudsCanvas = document.createElement('canvas');
    cloudsCanvas.width = 1024;
    cloudsCanvas.height = 512;
    const cloudsCtx = cloudsCanvas.getContext('2d');

    // Générer les nuages avec du bruit de Perlin
    this.generateCloudsTexture(cloudsCtx, cloudsCanvas.width, cloudsCanvas.height);
    const cloudsTexture = new THREE.CanvasTexture(cloudsCanvas);

    const cloudsMaterial = new THREE.MeshPhongMaterial({
      map: cloudsTexture,
      transparent: true,
      opacity: 0.8,
      blending: THREE.NormalBlending
    });

    this.clouds = new THREE.Mesh(cloudsGeometry, cloudsMaterial);
    this.mesh.add(this.clouds);
  }

  /**
   * Génère une texture simple pour l'étape intermédiaire
   */
  generateSimpleEarthTexture(ctx, width, height) {
    // Remplir avec bleu océan
    ctx.fillStyle = PlanetsConfig.typeSpecific.earthLike.colors?.ocean || "#0077be";
    ctx.fillRect(0, 0, width, height);

    // Ajouter quelques continents simplifiés
    ctx.fillStyle = PlanetsConfig.typeSpecific.earthLike.colors?.land || "#228B22";

    // Continent 1
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.3);
    ctx.lineTo(width * 0.4, height * 0.2);
    ctx.lineTo(width * 0.5, height * 0.4);
    ctx.lineTo(width * 0.3, height * 0.6);
    ctx.fill();

    // Continent 2
    ctx.beginPath();
    ctx.moveTo(width * 0.6, height * 0.7);
    ctx.lineTo(width * 0.8, height * 0.6);
    ctx.lineTo(width * 0.9, height * 0.8);
    ctx.lineTo(width * 0.7, height * 0.9);
    ctx.fill();

    // Continent 3
    ctx.beginPath();
    ctx.ellipse(width * 0.8, height * 0.3, width * 0.1, height * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Génère une texture détaillée pour la Terre
   */
  generateDetailedEarthTexture(ctx, width, height) {
    // Remplir avec bleu océan
    ctx.fillStyle = PlanetsConfig.typeSpecific.earthLike.colors?.ocean || "#0077be";
    ctx.fillRect(0, 0, width, height);

    // Générer les continents avec du bruit de Perlin
    ctx.fillStyle = PlanetsConfig.typeSpecific.earthLike.colors?.land || "#228B22";

    // Cette boucle crée des "continents" avec du bruit Simplex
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

        // Accentuer les continents avec une fonction de puissance
        val = Math.pow(val, 1.5);

        // Ajouter un biais latitudinal pour créer des calottes polaires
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
        } else {
          // Varier la teinte des océans selon la profondeur et la latitude
          const depth = 0.5 - val;
          const normalizedDepth = depth * 2; // 0-1

          // Les océans sont plus foncés en profondeur
          const blue = 180 - normalizedDepth * 100;
          const green = 120 - normalizedDepth * 80;
          const red = 20 - normalizedDepth * 15;

          ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  /**
   * Génère une bump map pour le relief terrestre
   */
  generateBumpMap(ctx, width, height) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées [-0.5, 0.5]
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Ajouter un offset pour varier les résultats
        const noiseX = nx + 123.4;
        const noiseY = ny + 567.8;

        // Utiliser le bruit simplex à plusieurs échelles
        let val = this.noise2D(noiseX * 2, noiseY * 2) * 0.5;
        val += this.noise2D(noiseX * 4, noiseY * 4) * 0.25;
        val += this.noise2D(noiseX * 8, noiseY * 8) * 0.125;
        val += this.noise2D(noiseX * 16, noiseY * 16) * 0.0625;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Accentuer les reliefs
        val = Math.pow(val, 1.2);

        // Prendre en compte la latitude pour les calottes polaires
        const latitude = Math.abs(ny * 2);
        const polarBias = Math.pow(latitude, 4) * 0.3;
        val = Math.max(val, polarBias);

        // Convertir en niveaux de gris
        const gray = Math.floor(val * 255);
        ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  /**
   * Génère une texture de nuages
   */
  generateCloudsTexture(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);

    // Générer des nuages avec bruit Perlin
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
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  /**
   * Fonction simplifiée pour simuler un bruit de Perlin 2D
   * Dans un projet réel, vous utiliseriez une bibliothèque comme simplex-noise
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

    // Animation des nuages
    if (this.clouds) {
      this.clouds.rotation.y += this.rotationSpeed * 0.5 * delta;
    }
  }
}
