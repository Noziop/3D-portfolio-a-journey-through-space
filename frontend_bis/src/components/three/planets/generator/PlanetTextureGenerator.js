import * as THREE from 'three';

/**
 * Classe responsable de la génération procédurale de textures pour les planètes
 * Responsabilité unique : Générer des textures de manière procédurale
 */
export class PlanetTextureGenerator {
  /**
   * Constructeur du générateur de textures
   * @param {Object} options - Options de configuration
   */
  constructor(options = {}) {
    // Résolution par défaut des textures (512x512, 1024x1024, 2048x2048)
    this.textureSize = options.textureSize || 1024;

    // Cache de textures pour éviter de recalculer les mêmes textures
    this.textureCache = new Map();

    // Options du bruit (pour Simplex/Perlin)
    this.noiseOptions = {
      scale: options.noiseScale || 4.0,
      octaves: options.noiseOctaves || 6,
      persistence: options.noisePersistence || 0.5,
      lacunarity: options.noiseLacunarity || 2.0,
      seed: options.noiseSeed || Math.random() * 1000
    };

    // Canvas temporaire pour la génération de textures
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.textureSize;
    this.canvas.height = this.textureSize;
    this.context = this.canvas.getContext('2d');

    // Palette de couleurs par défaut
    this.defaultPalettes = {
      earth: [
        { color: '#006994', stop: 0.0 },  // Deep ocean
        { color: '#0099cc', stop: 0.55 }, // Shallow water
        { color: '#cccc99', stop: 0.56 }, // Beach
        { color: '#006600', stop: 0.6 },  // Lowland
        { color: '#009900', stop: 0.7 },  // Forest
        { color: '#999966', stop: 0.85 }, // Mountain
        { color: '#ffffff', stop: 0.9 }   // Snow
      ],
      moon: [
        { color: '#1a1a1a', stop: 0.0 },  // Dark crater
        { color: '#333333', stop: 0.2 },  // Dark surface
        { color: '#666666', stop: 0.5 },  // Medium surface
        { color: '#999999', stop: 0.8 },  // Light surface
        { color: '#cccccc', stop: 0.9 }   // Highlights
      ],
      gas: [
        { color: '#ffffcc', stop: 0.0 },  // Light gas
        { color: '#ffcc99', stop: 0.2 },  // Light band
        { color: '#cc9966', stop: 0.4 },  // Medium band
        { color: '#996633', stop: 0.6 },  // Dark band
        { color: '#663300', stop: 0.8 }   // Very dark band
      ],
      lava: [
        { color: '#000000', stop: 0.0 },  // Black crust
        { color: '#330000', stop: 0.3 },  // Dark crust
        { color: '#660000', stop: 0.5 },  // Barely glowing
        { color: '#990000', stop: 0.7 },  // Glowing
        { color: '#ff3300', stop: 0.8 },  // Very hot
        { color: '#ffff00', stop: 0.97 }  // Extremely hot
      ],
      ice: [
        { color: '#e6f2ff', stop: 0.0 },  // Light ice
        { color: '#cce6ff', stop: 0.3 },  // Light blue ice
        { color: '#99ccff', stop: 0.5 },  // Blue ice
        { color: '#6699cc', stop: 0.7 },  // Deep blue ice
        { color: '#336699', stop: 0.9 }   // Very deep blue ice
      ],
      desert: [
        { color: '#ffcc66', stop: 0.0 },  // Light sand
        { color: '#cc9966', stop: 0.3 },  // Dark sand
        { color: '#996633', stop: 0.6 },  // Rocky surface
        { color: '#663300', stop: 0.8 },  // Dark rocky surface
        { color: '#331a00', stop: 0.9 }   // Almost black rock
      ]
    };
  }

  /**
   * Génère un bruit de Perlin 2D
   * Implémentation simple pour démonstration
   * @param {number} x - Coordonnée x
   * @param {number} y - Coordonnée y
   * @param {Object} options - Options du bruit
   * @returns {number} - Valeur de bruit entre -1 et 1
   */
  perlinNoise2D(x, y, options = {}) {
    // Cette fonction pourrait être remplacée par une bibliothèque comme simplex-noise
    // Ici, on crée un bruit simplifié basé sur des sinus
    const scale = options.scale || this.noiseOptions.scale;
    const seed = options.seed || this.noiseOptions.seed;

    x = x * scale / this.textureSize;
    y = y * scale / this.textureSize;

    // Bruit basé sur des sinus déphasés (pas un vrai Perlin mais suffisant pour la démo)
    return Math.sin(x + seed) * Math.cos(y + seed * 0.5) * 0.5 +
           Math.sin(x * 2 + seed * 0.3) * Math.cos(y * 2 + seed * 0.7) * 0.25 +
           Math.sin(x * 4 + seed * 0.6) * Math.cos(y * 4 + seed * 0.1) * 0.125;
  }

  /**
   * Génère un bruit fractal (FBM - Fractional Brownian Motion)
   * @param {number} x - Coordonnée x
   * @param {number} y - Coordonnée y
   * @param {Object} options - Options du bruit
   * @returns {number} - Valeur de bruit entre 0 et 1
   */
  fractalNoise(x, y, options = {}) {
    const octaves = options.octaves || this.noiseOptions.octaves;
    const persistence = options.persistence || this.noiseOptions.persistence;
    const lacunarity = options.lacunarity || this.noiseOptions.lacunarity;
    const seed = options.seed || this.noiseOptions.seed;

    let total = 0;
    let frequency = 1;
    let amplitude = 1;
    let maxValue = 0;

    // Accumulation de plusieurs octaves de bruit
    for (let i = 0; i < octaves; i++) {
      total += this.perlinNoise2D(x * frequency, y * frequency, {
        scale: 1,
        seed: seed + i * 100
      }) * amplitude;

      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= lacunarity;
    }

    // Normaliser pour que les valeurs soient entre 0 et 1
    return 0.5 + 0.5 * (total / maxValue);
  }

  /**
   * Crée une texture diffuse (couleur) pour une planète
   * @param {string} type - Type de planète (earth, moon, gas, lava, ice, desert)
   * @param {Object} options - Options supplémentaires
   * @returns {THREE.Texture} - Texture générée
   */
  createDiffuseTexture(type = 'earth', options = {}) {
    const cacheKey = `diffuse_${type}_${JSON.stringify(options)}`;

    // Vérifier si la texture est déjà en cache
    if (this.textureCache.has(cacheKey)) {
      return this.textureCache.get(cacheKey);
    }

    // Récupérer la palette de couleurs appropriée
    const palette = options.palette || this.defaultPalettes[type] || this.defaultPalettes.earth;

    // Paramètres du bruit
    const noiseOptions = {
      ...this.noiseOptions,
      ...options.noise
    };

    // Générer la texture
    const imageData = this.context.createImageData(this.textureSize, this.textureSize);
    const data = imageData.data;

    // Facteur aléatoire pour différencier les planètes du même type
    const randomFactor = options.randomFactor || Math.random();

    // Pour chaque pixel de la texture
    for (let y = 0; y < this.textureSize; y++) {
      for (let x = 0; x < this.textureSize; x++) {
        // Calculer les coordonnées équirectangulaires pour éviter la distorsion aux pôles
        const phi = Math.PI * (y / this.textureSize);
        const theta = 2 * Math.PI * (x / this.textureSize);

        // Convertir en coordonnées cartésiennes sur une sphère
        const nx = Math.sin(phi) * Math.cos(theta);
        const ny = Math.sin(phi) * Math.sin(theta);
        const nz = Math.cos(phi);

        // Générer le bruit fractal en utilisant les coordonnées 3D
        let noise = this.fractalNoise(
          nx * this.textureSize + randomFactor * 100,
          ny * this.textureSize + randomFactor * 200,
          noiseOptions
        );

        // Pour les planètes gazeuses, ajouter des bandes
        if (type === 'gas') {
          const bandNoise = Math.sin(phi * 10 + noiseOptions.seed * 0.1) * 0.2;
          noise = (noise * 0.8) + (bandNoise + 0.2);
        }

        // Pour les planètes de lave, ajouter des craquelures
        if (type === 'lava') {
          const crackNoise = Math.abs(this.perlinNoise2D(
            nx * this.textureSize * 3 + noiseOptions.seed,
            ny * this.textureSize * 3 + noiseOptions.seed * 2,
            { scale: 20 }
          ));

          noise = (noise * 0.7) + (crackNoise * 0.3);
        }

        // Limiter le bruit entre 0 et 1
        noise = Math.max(0, Math.min(1, noise));

        // Trouver la couleur correspondante dans la palette
        let color = this.getColorFromPalette(palette, noise);

        // Ajouter de petites variations aléatoires pour plus de réalisme
        const variationFactor = options.variationFactor || 0.1;
        color.r += (Math.random() - 0.5) * variationFactor * 255;
        color.g += (Math.random() - 0.5) * variationFactor * 255;
        color.b += (Math.random() - 0.5) * variationFactor * 255;

        // Limiter les composantes entre 0 et 255
        color.r = Math.max(0, Math.min(255, Math.floor(color.r)));
        color.g = Math.max(0, Math.min(255, Math.floor(color.g)));
        color.b = Math.max(0, Math.min(255, Math.floor(color.b)));

        // Indice du pixel dans le tableau de données
        const i = (y * this.textureSize + x) * 4;

        // Définir les composantes RGBA
        data[i] = color.r;
        data[i + 1] = color.g;
        data[i + 2] = color.b;
        data[i + 3] = 255; // Alpha (opacité complète)
      }
    }

    // Dessiner l'image sur le canvas
    this.context.putImageData(imageData, 0, 0);

    // Créer la texture Three.js
    const texture = new THREE.CanvasTexture(this.canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    // Appliquer les options de texture
    if (options.repeat) {
      texture.repeat.set(options.repeat, options.repeat);
    }

    // Mettre la texture en cache
    this.textureCache.set(cacheKey, texture);

    return texture;
  }

  /**
   * Crée une texture de normal map pour une planète
   * @param {string} type - Type de planète
   * @param {Object} options - Options supplémentaires
   * @returns {THREE.Texture} - Normal map générée
   */
  createNormalMap(type = 'earth', options = {}) {
    const cacheKey = `normal_${type}_${JSON.stringify(options)}`;

    // Vérifier si la texture est déjà en cache
    if (this.textureCache.has(cacheKey)) {
      return this.textureCache.get(cacheKey);
    }

    // Générer d'abord une heightmap
    const heightmapCanvas = document.createElement('canvas');
    heightmapCanvas.width = this.textureSize;
    heightmapCanvas.height = this.textureSize;
    const heightmapContext = heightmapCanvas.getContext('2d');
    const heightmapData = heightmapContext.createImageData(this.textureSize, this.textureSize);
    const heightmapPixels = heightmapData.data;

    // Paramètres du bruit
    const noiseOptions = {
      ...this.noiseOptions,
      ...options.noise
    };

    // Facteur aléatoire pour différencier les planètes du même type
    const randomFactor = options.randomFactor || Math.random();

    // Facteur de relief (plus il est élevé, plus le relief est prononcé)
    const reliefFactor = options.reliefFactor || 1.0;

    // Pour chaque pixel de la heightmap
    for (let y = 0; y < this.textureSize; y++) {
      for (let x = 0; x < this.textureSize; x++) {
        // Calculer les coordonnées équirectangulaires
        const phi = Math.PI * (y / this.textureSize);
        const theta = 2 * Math.PI * (x / this.textureSize);

        // Convertir en coordonnées cartésiennes sur une sphère
        const nx = Math.sin(phi) * Math.cos(theta);
        const ny = Math.sin(phi) * Math.sin(theta);
        const nz = Math.cos(phi);

        // Générer le bruit fractal
        let height = this.fractalNoise(
          nx * this.textureSize + randomFactor * 100,
          ny * this.textureSize + randomFactor * 200,
          {
            ...noiseOptions,
            octaves: Math.max(1, noiseOptions.octaves - 2), // Réduire les octaves pour la heightmap
            persistence: noiseOptions.persistence * 1.2     // Augmenter la persistence
          }
        );

        // Adapter la hauteur selon le type de planète
        if (type === 'moon' || type === 'desert') {
          // Créer des cratères pour la lune ou le désert
          const craterFactor = 0.2;
          const craterNoise = this.fractalNoise(
            nx * this.textureSize * 5 + randomFactor * 300,
            ny * this.textureSize * 5 + randomFactor * 400,
            { octaves: 2, scale: 20 }
          );

          height = height * (1 - craterFactor) + craterNoise * craterFactor;
        }
        else if (type === 'gas') {
          // Bandes plus prononcées pour planètes gazeuses
          const bandHeight = Math.sin(phi * 10 + noiseOptions.seed * 0.1) * 0.3;
          height = height * 0.7 + (bandHeight + 0.3) * 0.3;
        }
        else if (type === 'lava') {
          // Craquelures plus prononcées pour planètes de lave
          const crackNoise = Math.abs(this.perlinNoise2D(
            nx * this.textureSize * 10 + noiseOptions.seed,
            ny * this.textureSize * 10 + noiseOptions.seed * 2,
            { scale: 30 }
          ));

          height = height * 0.6 + crackNoise * 0.4;
        }

        // Amplifier le relief
        height = Math.pow(height, reliefFactor);

        // Limiter le bruit entre 0 et 1
        height = Math.max(0, Math.min(1, height));

        // Indice du pixel dans le tableau de données
        const i = (y * this.textureSize + x) * 4;

        // La heightmap est en niveaux de gris
        const heightValue = Math.floor(height * 255);
        heightmapPixels[i] = heightValue;
        heightmapPixels[i + 1] = heightValue;
        heightmapPixels[i + 2] = heightValue;
        heightmapPixels[i + 3] = 255; // Alpha
      }
    }

    // Dessiner la heightmap
    heightmapContext.putImageData(heightmapData, 0, 0);

    // Maintenant, convertir la heightmap en normal map
    const normalMapData = this.context.createImageData(this.textureSize, this.textureSize);
    const normalMapPixels = normalMapData.data;

    // Intensité des normales
    const normalStrength = options.normalStrength || 1.0;

    // Pour chaque pixel de la normal map
    for (let y = 0; y < this.textureSize; y++) {
      for (let x = 0; x < this.textureSize; x++) {
        // Indice du pixel dans le tableau de données
        const i = (y * this.textureSize + x) * 4;

        // Positions des pixels voisins (avec wrapping pour les bords)
        const left = (x - 1 + this.textureSize) % this.textureSize;
        const right = (x + 1) % this.textureSize;
        const up = (y - 1 + this.textureSize) % this.textureSize;
        const down = (y + 1) % this.textureSize;

        // Récupérer les valeurs de hauteur des pixels voisins
        const heightLeft = heightmapPixels[(y * this.textureSize + left) * 4] / 255;
        const heightRight = heightmapPixels[(y * this.textureSize + right) * 4] / 255;
        const heightUp = heightmapPixels[(up * this.textureSize + x) * 4] / 255;
        const heightDown = heightmapPixels[(down * this.textureSize + x) * 4] / 255;

        // Calculer les gradients
        const gradientX = (heightRight - heightLeft) * normalStrength;
        const gradientY = (heightDown - heightUp) * normalStrength;

        // Calculer le vecteur normal
        let normalX = -gradientX;
        let normalY = -gradientY;
        let normalZ = 1.0;

        // Normaliser le vecteur
        const length = Math.sqrt(normalX * normalX + normalY * normalY + normalZ * normalZ);
        normalX /= length;
        normalY /= length;
        normalZ /= length;

        // Convertir de [-1, 1] à [0, 255]
        const r = Math.floor((normalX * 0.5 + 0.5) * 255);
        const g = Math.floor((normalY * 0.5 + 0.5) * 255);
        const b = Math.floor((normalZ * 0.5 + 0.5) * 255);

        // Définir les composantes RGB (format normal map)
        normalMapPixels[i] = r;
        normalMapPixels[i + 1] = g;
        normalMapPixels[i + 2] = b;
        normalMapPixels[i + 3] = 255; // Alpha
      }
    }

    // Dessiner la normal map
    this.context.putImageData(normalMapData, 0, 0);

    // Créer la texture Three.js
    const texture = new THREE.CanvasTexture(this.canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    // Appliquer les options de texture
    if (options.repeat) {
      texture.repeat.set(options.repeat, options.repeat);
    }

    // Mettre la texture en cache
    this.textureCache.set(cacheKey, texture);

    return texture;
  }

  /**
   * Crée une texture de rugosité pour une planète
   * @param {string} type - Type de planète
   * @param {Object} options - Options supplémentaires
   * @returns {THREE.Texture} - Texture de rugosité générée
   */
  createRoughnessMap(type = 'earth', options = {}) {
    const cacheKey = `roughness_${type}_${JSON.stringify(options)}`;

    // Vérifier si la texture est déjà en cache
    if (this.textureCache.has(cacheKey)) {
      return this.textureCache.get(cacheKey);
    }

    // Paramètres du bruit
    const noiseOptions = {
      ...this.noiseOptions,
      ...options.noise,
      octaves: Math.max(1, (options.noise?.octaves || this.noiseOptions.octaves) - 1)
    };

    // Facteur aléatoire
    const randomFactor = options.randomFactor || Math.random();

    // Valeurs de rugosité par défaut selon le type
    let minRoughness, maxRoughness;

    switch (type) {
      case 'moon':
        minRoughness = 0.7;
        maxRoughness = 0.95;
        break;
      case 'lava':
        minRoughness = 0.4;
        maxRoughness = 0.8;
        break;
      case 'ice':
        minRoughness = 0.1;
        maxRoughness = 0.5;
        break;
      case 'desert':
        minRoughness = 0.6;
        maxRoughness = 0.9;
        break;
      case 'gas':
        minRoughness = 0.3;
        maxRoughness = 0.7;
        break;
      case 'earth':
      default:
        minRoughness = 0.4;
        maxRoughness = 0.8;
        break;
    }

    // Surcharger avec les options
    minRoughness = options.minRoughness !== undefined ? options.minRoughness : minRoughness;
    maxRoughness = options.maxRoughness !== undefined ? options.maxRoughness : maxRoughness;

    // Générer la texture
    const imageData = this.context.createImageData(this.textureSize, this.textureSize);
    const data = imageData.data;

    // Pour chaque pixel de la texture
    for (let y = 0; y < this.textureSize; y++) {
      for (let x = 0; x < this.textureSize; x++) {
        // Calculer les coordonnées équirectangulaires
        const phi = Math.PI * (y / this.textureSize);
        const theta = 2 * Math.PI * (x / this.textureSize);

        // Convertir en coordonnées cartésiennes sur une sphère
        const nx = Math.sin(phi) * Math.cos(theta);
        const ny = Math.sin(phi) * Math.sin(theta);
        const nz = Math.cos(phi);

        // Générer le bruit fractal
        let roughness = this.fractalNoise(
          nx * this.textureSize + randomFactor * 300,
          ny * this.textureSize + randomFactor * 400,
          noiseOptions
        );

        // Ajuster la plage de rugosité
        roughness = minRoughness + roughness * (maxRoughness - minRoughness);

        // Adaptations spécifiques au type
        if (type === 'earth') {
          // L'eau est plus lisse que la terre
          const isWater = this.isWater(phi, theta, { type, randomFactor, noiseOptions });
          if (isWater) {
            roughness = Math.min(roughness, 0.3);
          }
        } else if (type === 'lava') {
          // Les zones chaudes sont plus lisses (comme de la lave fondue)
          const crackNoise = this.perlinNoise2D(
            nx * this.textureSize * 5 + randomFactor * 300,
            ny * this.textureSize * 5 + randomFactor * 400,
            { scale: 10 }
          );

          if (crackNoise > 0.7) {
            roughness = Math.min(roughness, 0.2);
          }
        }

        // Limiter entre 0 et 1
        roughness = Math.max(0, Math.min(1, roughness));

        // Indice du pixel dans le tableau de données
        const i = (y * this.textureSize + x) * 4;

        // Niveau de gris pour la rugosité
        const value = Math.floor(roughness * 255);
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = 255; // Alpha
      }
    }

    // Dessiner l'image sur le canvas
    this.context.putImageData(imageData, 0, 0);

    // Créer la texture Three.js
    const texture = new THREE.CanvasTexture(this.canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    // Mettre la texture en cache
    this.textureCache.set(cacheKey, texture);

    return texture;
  }

  /**
   * Crée une texture d'émission (glow) pour une planète
   * @param {string} type - Type de planète
   * @param {Object} options - Options supplémentaires
   * @returns {THREE.Texture} - Texture d'émission générée
   */
  createEmissiveMap(type = 'earth', options = {}) {
    const cacheKey = `emissive_${type}_${JSON.stringify(options)}`;

    // Vérifier si la texture est déjà en cache
    if (this.textureCache.has(cacheKey)) {
      return this.textureCache.get(cacheKey);
    }

    // Paramètres du bruit
    const noiseOptions = {
      ...this.noiseOptions,
      ...options.noise,
      octaves: Math.max(1, (options.noise?.octaves || this.noiseOptions.octaves) - 1)
    };

    // Facteur aléatoire
    const randomFactor = options.randomFactor || Math.random();

    // Valeurs d'émission par défaut selon le type (la plupart des planètes n'émettent pas de lumière)
    const defaultEmit = type === 'lava' ? 1.0 : 0.0;
    const emitStrength = options.emitStrength !== undefined ? options.emitStrength : defaultEmit;

    // Couleur d'émission
    let emitColor;

    switch (type) {
      case 'lava':
        emitColor = options.emitColor || new THREE.Color(0xff5500);
        break;
      case 'earth':
        // Lumières des villes la nuit
        emitColor = options.emitColor || new THREE.Color(0xffffcc);
        break;
      default:
        emitColor = options.emitColor || new THREE.Color(0xffffff);
        break;
    }

    // Convertir la couleur Three.js en composantes RGB
    const r = emitColor.r * 255;
    const g = emitColor.g * 255;
    const b = emitColor.b * 255;

    // Générer la texture
    const imageData = this.context.createImageData(this.textureSize, this.textureSize);
    const data = imageData.data;

    // Pour chaque pixel de la texture
    for (let y = 0; y < this.textureSize; y++) {
      for (let x = 0; x < this.textureSize; x++) {
        // Calculer les coordonnées équirectangulaires
        const phi = Math.PI * (y / this.textureSize);
        const theta = 2 * Math.PI * (x / this.textureSize);

        // Convertir en coordonnées cartésiennes sur une sphère
        const nx = Math.sin(phi) * Math.cos(theta);
        const ny = Math.sin(phi) * Math.sin(theta);
        const nz = Math.cos(phi);

        // Valeur d'émission par défaut
        let emit = 0;

        if (type === 'lava') {
          // Bruit haute fréquence pour les zones de lave active
          const lavaNoise = this.fractalNoise(
            nx * this.textureSize * 5 + randomFactor * 500,
            ny * this.textureSize * 5 + randomFactor * 600,
            { ...noiseOptions, octaves: 2, scale: 20 }
          );

          // Les valeurs élevées du bruit correspondent à la lave active
          emit = lavaNoise > 0.7 ? (lavaNoise - 0.7) * 3.3 * emitStrength : 0;
        }
        else if (type === 'earth') {
          // Lumière des villes uniquement sur les zones terrestres et seulement la nuit
          const isWater = this.isWater(phi, theta, { type, randomFactor, noiseOptions });

          if (!isWater) {
            // Bruit pour simuler les villes
            const cityNoise = this.fractalNoise(
              nx * this.textureSize * 10 + randomFactor * 700,
              ny * this.textureSize * 10 + randomFactor * 800,
              { octaves: 2, persistence: 0.8, scale: 30 }
            );

            // Côté nuit de la planète (simplification: x < 0 est la nuit)
            const isNight = nx < 0;

            // Émission uniquement la nuit et pour les valeurs élevées (villes)
            if (isNight && cityNoise > 0.9) {
              emit = (cityNoise - 0.9) * 10 * emitStrength;
            }
          }
        }

        // Limiter entre 0 et 1
        emit = Math.max(0, Math.min(1, emit));

        // Indice du pixel dans le tableau de données
        const i = (y * this.textureSize + x) * 4;

        // Appliquer la couleur d'émission
        data[i] = r * emit;
        data[i + 1] = g * emit;
        data[i + 2] = b * emit;
        data[i + 3] = 255; // Alpha
      }
    }

    // Dessiner l'image sur le canvas
    this.context.putImageData(imageData, 0, 0);

    // Créer la texture Three.js
    const texture = new THREE.CanvasTexture(this.canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    // Mettre la texture en cache
    this.textureCache.set(cacheKey, texture);

    return texture;
  }

  /**
   * Détermine si un point est de l'eau (pour les planètes de type earth)
   * @param {number} phi - Angle phi (latitude)
   * @param {number} theta - Angle theta (longitude)
   * @param {Object} options - Options
   * @returns {boolean} - Vrai si c'est de l'eau
   */
  isWater(phi, theta, options = {}) {
    // Si ce n'est pas une planète de type "earth", aucune eau
    if (options.type !== 'earth') {
      return false;
    }

    // Convertir en coordonnées cartésiennes sur une sphère
    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.sin(phi) * Math.sin(theta);
    const nz = Math.cos(phi);

    // Générer le bruit pour la topographie
    const elevation = this.fractalNoise(
      nx * this.textureSize + (options.randomFactor || 0) * 100,
      ny * this.textureSize + (options.randomFactor || 0) * 200,
      options.noiseOptions || this.noiseOptions
    );

    // Niveau de la mer (seuil)
    const seaLevel = options.seaLevel || 0.55;

    return elevation < seaLevel;
  }

  /**
   * Obtient une couleur à partir d'une palette et d'une valeur
   * @param {Array} palette - Palette de couleurs
   * @param {number} value - Valeur entre 0 et 1
   * @returns {Object} - Couleur RGB
   */
  getColorFromPalette(palette, value) {
    if (!palette || palette.length === 0) {
      return { r: 0, g: 0, b: 0 };
    }

    if (palette.length === 1) {
      return this.hexToRgb(palette[0].color);
    }

    // Trouver les deux couleurs entre lesquelles interpoler
    let color1, color2, t;

    for (let i = 0; i < palette.length - 1; i++) {
      if (value >= palette[i].stop && value <= palette[i + 1].stop) {
        color1 = this.hexToRgb(palette[i].color);
        color2 = this.hexToRgb(palette[i + 1].color);

        // Facteur d'interpolation
        t = (value - palette[i].stop) / (palette[i + 1].stop - palette[i].stop);
        break;
      }
    }

    // Si aucune correspondance, utiliser la première ou dernière couleur
    if (!color1 || !color2) {
      if (value <= palette[0].stop) {
        return this.hexToRgb(palette[0].color);
      } else {
        return this.hexToRgb(palette[palette.length - 1].color);
      }
    }

    // Interpoler les composantes
    return {
      r: color1.r + (color2.r - color1.r) * t,
      g: color1.g + (color2.g - color1.g) * t,
      b: color1.b + (color2.b - color1.b) * t
    };
  }

  /**
   * Convertit une couleur hexadécimale en RGB
   * @param {string} hex - Couleur hexadécimale (#RRGGBB)
   * @returns {Object} - Couleur RGB
   */
  hexToRgb(hex) {
    // Supprimer le # si présent
    hex = hex.replace(/^#/, '');

    // Convertir en décimal
    const bigint = parseInt(hex, 16);

    // Extraire les composantes
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  /**
   * Génère un ensemble complet de textures pour une planète
   * @param {string} type - Type de planète
   * @param {Object} options - Options supplémentaires
   * @returns {Object} - Ensemble de textures
   */
  generatePlanetTextures(type = 'earth', options = {}) {
    // Facteur aléatoire commun pour toutes les textures
    const randomFactor = options.randomFactor !== undefined ?
                         options.randomFactor : Math.random();

    // Options communes
    const commonOptions = {
      ...options,
      randomFactor
    };

    // Générer les différentes textures
    const diffuseTexture = this.createDiffuseTexture(type, commonOptions);
    const normalTexture = this.createNormalMap(type, commonOptions);
    const roughnessTexture = this.createRoughnessMap(type, commonOptions);

    // L'émission est optionnelle selon le type
    let emissiveTexture = null;

    if (type === 'lava' || (type === 'earth' && options.nightLights)) {
      emissiveTexture = this.createEmissiveMap(type, commonOptions);
    }

    return {
      diffuse: diffuseTexture,
      normal: normalTexture,
      roughness: roughnessTexture,
      emissive: emissiveTexture
    };
  }

  /**
   * Nettoie les ressources (cache de textures)
   */
  dispose() {
    // Disposer chaque texture du cache
    for (const texture of this.textureCache.values()) {
      texture.dispose();
    }

    // Vider le cache
    this.textureCache.clear();
  }
}

/**
 * Crée une instance du générateur de textures
 * @param {Object} options - Options de configuration
 * @returns {PlanetTextureGenerator} - Instance du générateur
 */
export function createPlanetTextureGenerator(options = {}) {
  return new PlanetTextureGenerator(options);
}
