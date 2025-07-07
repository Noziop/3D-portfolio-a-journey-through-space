// filepath: /volume1/Dev/projects/portfolio/frontend/src/components/three/PlanetGenerationWorker.js
/**
 * Worker de génération de planètes pour le projet Universe
 * Ce worker s'occupe de la génération asynchrone de planètes et de textures
 */

// Configuration des planètes et types
const PlanetTypes = {
  ROCKY: 'rocky',
  GAS_GIANT: 'gas_giant',
  ICE_GIANT: 'ice_giant',
  LAVA: 'lava',
  OCEAN: 'ocean',
  TERRESTRIAL: 'terrestrial',
  DESERT: 'desert',
  VOLCANIC: 'volcanic'
};

// Configurations partagées entre le thread principal et le worker
const PLANET_CONFIG = {
  // Tailles par défaut pour chaque type de planète
  SIZES: {
    [PlanetTypes.ROCKY]: { min: 5, max: 15 },
    [PlanetTypes.GAS_GIANT]: { min: 25, max: 50 },
    [PlanetTypes.ICE_GIANT]: { min: 20, max: 35 },
    [PlanetTypes.LAVA]: { min: 8, max: 20 },
    [PlanetTypes.OCEAN]: { min: 10, max: 20 },
    [PlanetTypes.TERRESTRIAL]: { min: 10, max: 20 },
    [PlanetTypes.DESERT]: { min: 8, max: 18 },
    [PlanetTypes.VOLCANIC]: { min: 8, max: 18 }
  },

  // Configurations de texture par type de planète
  TEXTURE_CONFIG: {
    [PlanetTypes.ROCKY]: {
      baseColor: [80, 70, 60],
      noiseScale: 0.8,
      craterProbability: 0.7
    },
    [PlanetTypes.GAS_GIANT]: {
      baseColor: [200, 170, 90],
      bandCount: 8,
      bandVariation: 0.3,
      turbulence: 0.6
    },
    [PlanetTypes.ICE_GIANT]: {
      baseColor: [160, 200, 230],
      bandCount: 5,
      bandVariation: 0.1,
      cloudCover: 0.3
    },
    [PlanetTypes.LAVA]: {
      baseColor: [200, 50, 10],
      lavaIntensity: 0.7,
      crackPattern: 0.5
    },
    [PlanetTypes.OCEAN]: {
      baseColor: [10, 100, 190],
      landRatio: 0.3,
      wavePattern: 0.2
    },
    [PlanetTypes.TERRESTRIAL]: {
      baseColor: [30, 120, 50],
      landRatio: 0.6,
      cloudCover: 0.4
    },
    [PlanetTypes.DESERT]: {
      baseColor: [210, 180, 120],
      dunePattern: 0.5,
      craterProbability: 0.3
    },
    [PlanetTypes.VOLCANIC]: {
      baseColor: [100, 40, 20],
      lavaIntensity: 0.4,
      crackPattern: 0.6
    }
  },

  // Résolution par défaut des textures
  DEFAULT_TEXTURE_SIZE: 512
};

// Méthodes de génération de textures
const TextureGenerator = {
  /**
   * Génère une texture pour une planète rocheuse
   */
  generateRockyTexture(width, height, options = {}) {
    const data = new Uint8ClampedArray(width * height * 4);
    const config = { ...PLANET_CONFIG.TEXTURE_CONFIG[PlanetTypes.ROCKY], ...options };

    // Paramètres
    const baseColor = config.baseColor || [80, 70, 60];
    const noiseScale = config.noiseScale || 0.8;
    const craterProbability = config.craterProbability || 0.7;

    // Génération de la texture
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        // Coordonnées normalisées et position sphérique
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;
        const r = Math.sqrt(nx*nx + ny*ny);

        // Vérifier si on est dans le cercle de la planète
        if (r < 0.5) {
          // Générer du bruit de Perlin simplifié
          const noise = this.simplexNoise(nx * 10 * noiseScale, ny * 10 * noiseScale);

          // Ajouter des cratères
          let craterEffect = 0;
          if (Math.random() < craterProbability * 0.1) {
            craterEffect = this.craterEffect(nx, ny, 0.1 * Math.random());
          }

          // Calculer la couleur finale
          const colorVariation = 0.3 * noise + 0.15 * craterEffect;

          data[idx] = Math.min(255, Math.max(0, baseColor[0] * (1 + colorVariation)));
          data[idx+1] = Math.min(255, Math.max(0, baseColor[1] * (1 + colorVariation)));
          data[idx+2] = Math.min(255, Math.max(0, baseColor[2] * (1 + colorVariation)));
          data[idx+3] = 255; // Alpha
        } else {
          // Transparent en dehors du cercle
          data[idx] = 0;
          data[idx+1] = 0;
          data[idx+2] = 0;
          data[idx+3] = 0;
        }
      }
    }

    return { width, height, data: Array.from(data) };
  },

  /**
   * Génère une texture pour une planète gazeuse géante
   */
  generateGasGiantTexture(width, height, options = {}) {
    const data = new Uint8ClampedArray(width * height * 4);
    const config = { ...PLANET_CONFIG.TEXTURE_CONFIG[PlanetTypes.GAS_GIANT], ...options };

    // Paramètres
    const baseColor = config.baseColor || [200, 170, 90];
    const bandCount = config.bandCount || 8;
    const bandVariation = config.bandVariation || 0.3;
    const turbulence = config.turbulence || 0.6;

    // Génération de la texture
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        // Coordonnées normalisées et position sphérique
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;
        const r = Math.sqrt(nx*nx + ny*ny);

        // Vérifier si on est dans le cercle de la planète
        if (r < 0.5) {
          // Calculer la bande
          const bandValue = Math.sin(ny * Math.PI * bandCount);

          // Ajouter de la turbulence
          const turbulenceValue = this.simplexNoise(nx * 5, ny * 5) * turbulence;

          // Variations de couleur
          const colorShift = bandValue * bandVariation + turbulenceValue;

          data[idx] = Math.min(255, Math.max(0, baseColor[0] * (1 + colorShift * 0.3)));
          data[idx+1] = Math.min(255, Math.max(0, baseColor[1] * (1 + colorShift * 0.2)));
          data[idx+2] = Math.min(255, Math.max(0, baseColor[2] * (1 + colorShift * 0.1)));
          data[idx+3] = 255; // Alpha
        } else {
          // Transparent en dehors du cercle
          data[idx] = 0;
          data[idx+1] = 0;
          data[idx+2] = 0;
          data[idx+3] = 0;
        }
      }
    }

    return { width, height, data: Array.from(data) };
  },

  /**
   * Génère une texture pour une planète de type terrestre
   */
  generateTerrestrialTexture(width, height, options = {}) {
    const data = new Uint8ClampedArray(width * height * 4);
    const config = { ...PLANET_CONFIG.TEXTURE_CONFIG[PlanetTypes.TERRESTRIAL], ...options };

    // Paramètres
    const baseColor = config.baseColor || [30, 120, 50];
    const landRatio = config.landRatio || 0.6;
    const cloudCover = config.cloudCover || 0.4;

    // Couleurs pour l'eau et les nuages
    const waterColor = [10, 50, 150];
    const cloudColor = [250, 250, 250];

    // Génération de la texture
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        // Coordonnées normalisées et position sphérique
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;
        const r = Math.sqrt(nx*nx + ny*ny);

        // Vérifier si on est dans le cercle de la planète
        if (r < 0.5) {
          // Générer le terrain
          const noise1 = this.simplexNoise(nx * 5, ny * 5);
          const noise2 = this.simplexNoise(nx * 10, ny * 10) * 0.5;
          const terrainValue = (noise1 + noise2) * 0.7;

          // Déterminer si c'est de la terre ou de l'eau
          let pixelColor;
          if (terrainValue > 1 - landRatio) {
            // Terre
            const landVariation = this.simplexNoise(nx * 15, ny * 15) * 0.2;
            pixelColor = [
              baseColor[0] * (1 + landVariation),
              baseColor[1] * (1 + landVariation),
              baseColor[2] * (1 + landVariation)
            ];
          } else {
            // Eau
            const waterVariation = this.simplexNoise(nx * 8, ny * 8) * 0.1;
            pixelColor = [
              waterColor[0] * (1 + waterVariation),
              waterColor[1] * (1 + waterVariation),
              waterColor[2] * (1 + waterVariation)
            ];
          }

          // Ajouter les nuages
          const cloudNoise = this.simplexNoise(nx * 3 + 0.5, ny * 3 + 0.5);
          if (cloudNoise > 1 - cloudCover) {
            const cloudIntensity = (cloudNoise - (1 - cloudCover)) / cloudCover;
            pixelColor[0] = pixelColor[0] * (1 - cloudIntensity) + cloudColor[0] * cloudIntensity;
            pixelColor[1] = pixelColor[1] * (1 - cloudIntensity) + cloudColor[1] * cloudIntensity;
            pixelColor[2] = pixelColor[2] * (1 - cloudIntensity) + cloudColor[2] * cloudIntensity;
          }

          data[idx] = Math.min(255, Math.max(0, pixelColor[0]));
          data[idx+1] = Math.min(255, Math.max(0, pixelColor[1]));
          data[idx+2] = Math.min(255, Math.max(0, pixelColor[2]));
          data[idx+3] = 255; // Alpha
        } else {
          // Transparent en dehors du cercle
          data[idx] = 0;
          data[idx+1] = 0;
          data[idx+2] = 0;
          data[idx+3] = 0;
        }
      }
    }

    return { width, height, data: Array.from(data) };
  },

  /**
   * Génère une texture basée sur le type de planète
   */
  generateTexture(planetType, width, height, options = {}) {
    switch (planetType) {
      case PlanetTypes.ROCKY:
        return this.generateRockyTexture(width, height, options);
      case PlanetTypes.GAS_GIANT:
        return this.generateGasGiantTexture(width, height, options);
      case PlanetTypes.TERRESTRIAL:
        return this.generateTerrestrialTexture(width, height, options);
      // Autres types (par défaut on utilise rocky)
      default:
        return this.generateRockyTexture(width, height, options);
    }
  },

  /**
   * Génère un effet de cratère (helper)
   */
  craterEffect(x, y, size) {
    const dist = Math.sqrt(x*x + y*y);
    if (dist < size) {
      return (1 - dist/size) * 2 - 1;
    }
    return 0;
  },

  /**
   * Implémentation simplifiée de bruit de Perlin/Simplex
   * Remarque: Dans une version de production, il serait préférable d'utiliser
   * une bibliothèque dédiée comme simplex-noise.js
   */
  simplexNoise(x, y) {
    // Implémentation très simplifiée
    const dot = (x * 12.9898 + y * 78.233) * 43758.5453;
    return (Math.sin(dot) + Math.sin(dot * 1.5) + Math.sin(dot * 0.666)) / 3;
  }
};

/**
 * Génère une planète complète avec ses paramètres
 */
function generatePlanet(planetType, position, size, options = {}) {
  // Taille aléatoire si non spécifiée
  if (!size) {
    const typeConfig = PLANET_CONFIG.SIZES[planetType] || PLANET_CONFIG.SIZES[PlanetTypes.ROCKY];
    size = typeConfig.min + Math.random() * (typeConfig.max - typeConfig.min);
  }

  // Générer des paramètres aléatoires pour les textures
  const textureSize = options.textureSize || PLANET_CONFIG.DEFAULT_TEXTURE_SIZE;

  // Créer les paramètres de texture par type
  const textureParams = { ...PLANET_CONFIG.TEXTURE_CONFIG[planetType] };

  // Ajouter des variations aléatoires aux paramètres
  Object.keys(textureParams).forEach(key => {
    if (Array.isArray(textureParams[key])) {
      // Variation pour les couleurs
      textureParams[key] = textureParams[key].map(val =>
        Math.max(0, Math.min(255, val * (0.8 + Math.random() * 0.4)))
      );
    } else if (typeof textureParams[key] === 'number') {
      // Variation pour les valeurs numériques
      textureParams[key] *= (0.8 + Math.random() * 0.4);
    }
  });

  // Retourner les données de la planète
  return {
    planetType,
    position,
    size,
    textureParams
  };
}

/**
 * Handler principal pour les messages
 */
self.onmessage = function(e) {
  const { type, requestId, data } = e.data;

  try {
    if (type === 'generatePlanet') {
      const { planetType, position, size, options } = data;

      // Générer une planète
      const planet = generatePlanet(planetType, position, size, options);

      // Envoyer le résultat au thread principal
      self.postMessage({
        type: 'planetGenerated',
        data: {
          requestId,
          planet
        }
      });
    }
    else if (type === 'generateTexture') {
      const { planetType, width, height, options } = data;

      // Générer une texture
      const textureData = TextureGenerator.generateTexture(
        planetType,
        width || PLANET_CONFIG.DEFAULT_TEXTURE_SIZE,
        height || PLANET_CONFIG.DEFAULT_TEXTURE_SIZE,
        options || {}
      );

      // Envoyer le résultat au thread principal
      self.postMessage({
        type: 'textureGenerated',
        data: {
          requestId,
          textureData
        }
      });
    }
    else {
      self.postMessage({
        type: 'error',
        data: {
          requestId,
          message: `Type de requête non supporté: ${type}`
        }
      });
    }
  } catch (error) {
    // Envoyer l'erreur au thread principal
    self.postMessage({
      type: 'error',
      data: {
        requestId,
        message: error.message || 'Erreur inconnue'
      }
    });
  }
};

// Indiquer que le worker est prêt
self.postMessage({ type: 'ready' });
