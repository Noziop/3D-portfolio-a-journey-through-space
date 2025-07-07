/**
 * Configuration centralisée pour le système de planètes
 * Contient toutes les constantes et paramètres pour la génération et le rendu des planètes
 */
export default class PlanetConfig {
  // Types de planètes disponibles
  static PLANET_TYPES = [
    'earthLike',
    'gasGiant',
    'iceWorld',
    'lavaWorld',
    'toxic',
    'desert',
    'ringed',
    'oceanic',
    'crystalline',
    'volcanic'
  ];

  // Constantes pour les vitesses de rotation des planètes
  static ROTATION = {
    DEFAULT: 0.005,
    FAST: 0.01,
    SLOW: 0.002,
    GAS_GIANT: 0.008,
    ICE_WORLD: 0.003,
    EARTH_LIKE: 0.005,
    LAVA_WORLD: 0.004
  };

  // Constantes de tailles pour les différents types de planètes
  static SIZES = {
    DEFAULT: { MIN: 15, MAX: 25 },
    SMALL: { MIN: 10, MAX: 20 },
    MEDIUM: { MIN: 15, MAX: 30 },
    LARGE: { MIN: 25, MAX: 40 },
    TERRESTRIAL: { MIN: 15, MAX: 25 },
    GAS_GIANT: { MIN: 40, MAX: 75 },
    RINGED: { MIN: 30, MAX: 50 }
  };

  // Constantes de couleurs pour les planètes
  static COLORS = {
    DEFAULT: {
      BASE: '#888888',
      ATMOSPHERE: 0xaaaaaa
    },
    EARTH_LIKE: {
      BASE: '#1a66cc',
      ATMOSPHERE: 0x6699ff
    },
    GAS_GIANT: {
      BASE: '#e6b64c',
      ATMOSPHERE: 0xffffbb
    },
    ICE_WORLD: {
      BASE: '#bbeeff',
      ATMOSPHERE: 0xccffff
    },
    LAVA_WORLD: {
      BASE: '#cc3300',
      ATMOSPHERE: 0xff8855
    },
    TOXIC: {
      BASE: '#88aa33',
      ATMOSPHERE: 0xaaff66
    },
    DESERT: {
      BASE: '#d0aa80',
      ATMOSPHERE: 0xffcc99
    },
    OCEANIC: {
      BASE: '#0055aa',
      ATMOSPHERE: 0x66ccff
    },
    CRYSTALLINE: {
      BASE: '#aa88ff',
      ATMOSPHERE: 0xbb99ff
    },
    VOLCANIC: {
      BASE: '#881111',
      ATMOSPHERE: 0xff5533
    },
    RINGED: {
      BASE: '#d0bb88',
      ATMOSPHERE: 0xffffcc
    }
  };

  // Paramètres de génération progressive
  static GENERATION = {
    // Délais entre les étapes de génération (en ms)
    DELAY: {
      PLACEHOLDER_TO_BASIC: 800,      // Temps avant d'améliorer le placeholder
      BASIC_TO_TEXTURED: 1500,        // Temps avant d'appliquer les textures
      TEXTURED_TO_DETAILED: 2500,     // Temps avant d'ajouter les détails
      BETWEEN_NEW_PLANETS: 500        // Intervalle entre la génération de nouvelles planètes
    },

    // Budget temps maximum pour les micro-tâches (en ms)
    MAX_TASK_DURATION: 5,

    // Durée minimum entre deux traitements de la file d'attente (en ms)
    QUEUE_COOLDOWN: 8,

    // Priorités de la file d'attente
    PRIORITY: {
      CRITICAL: 3,    // Éléments vitaux pour l'expérience utilisateur
      HIGH: 2,        // Éléments importants mais non critiques
      NORMAL: 1,      // Tâches standard
      LOW: 0          // Tâches d'arrière-plan
    },

    // Résolutions des géométries selon le stade
    GEOMETRY_RESOLUTION: {
      PLACEHOLDER: { segments: 8 },             // Ultra-basse résolution
      BASIC: { segments: 16 },                  // Basse résolution
      STANDARD: { segments: 24 },               // Résolution standard
      DETAILED: { segments: 32 }                // Haute résolution
    },

    // Résolutions des textures selon le stade
    TEXTURE_RESOLUTION: {
      BASIC: { width: 256, height: 128 },       // Basse résolution
      STANDARD: { width: 512, height: 256 },    // Résolution standard
      DETAILED: { width: 1024, height: 512 }    // Haute résolution
    }
  };

  // Paramètres visuels par type de planète
  static PLANET_SPECS = {
    earthLike: {
      baseColor: '#1a66cc',
      atmosphereColor: 0x6699ff,
      atmosphereOpacity: 0.2,
      hue: 210,
      size: { min: 18, max: 25 },
      features: ['atmosphere', 'clouds'],
      textureDetails: { landRatio: 0.35, cloudDensity: 0.4, oceanColor: '#0044aa' }
    },
    gasGiant: {
      baseColor: '#e6b64c',
      atmosphereColor: 0xffffbb,
      atmosphereOpacity: 0.3,
      hue: 40,
      size: { min: 60, max: 75 },
      features: ['atmosphere', 'bands'],
      textureDetails: { bandCount: 10, stormProbability: 0.3, colorVariation: 0.4 }
    },
    iceWorld: {
      baseColor: '#bbeeff',
      atmosphereColor: 0xccffff,
      atmosphereOpacity: 0.15,
      hue: 190,
      size: { min: 15, max: 22 },
      features: ['atmosphere', 'cracks'],
      textureDetails: { crackDensity: 0.2, polarIceCaps: true, crystallization: 0.3 }
    },
    lavaWorld: {
      baseColor: '#cc3300',
      atmosphereColor: 0xff8855,
      atmosphereOpacity: 0.25,
      hue: 10,
      size: { min: 16, max: 24 },
      features: ['atmosphere', 'lavaFlows'],
      textureDetails: { lavaFlowDensity: 0.4, hotspots: 0.3, darkCrust: 0.5 }
    },
    toxic: {
      baseColor: '#88aa33',
      atmosphereColor: 0xaaff66,
      atmosphereOpacity: 0.35,
      hue: 90,
      size: { min: 18, max: 26 },
      features: ['atmosphere', 'acidLakes'],
      textureDetails: { cloudToxicity: 0.7, acidLakeCoverage: 0.3 }
    },
    desert: {
      baseColor: '#d0aa80',
      atmosphereColor: 0xffcc99,
      atmosphereOpacity: 0.18,
      hue: 30,
      size: { min: 17, max: 23 },
      features: ['atmosphere', 'canyons'],
      textureDetails: { canyonDensity: 0.2, dunesCoverage: 0.7, oasisProbability: 0.1 }
    },
    ringed: {
      baseColor: '#d0bb88',
      atmosphereColor: 0xffffcc,
      atmosphereOpacity: 0.2,
      hue: 45,
      size: { min: 25, max: 35 },
      features: ['atmosphere', 'rings'],
      textureDetails: { ringWidth: { inner: 1.3, outer: 2.2 }, ringOpacity: 0.6 }
    },
    oceanic: {
      baseColor: '#0055aa',
      atmosphereColor: 0x66ccff,
      atmosphereOpacity: 0.25,
      hue: 200,
      size: { min: 19, max: 27 },
      features: ['atmosphere', 'waves'],
      textureDetails: { islandDensity: 0.08, wavePattern: 0.5, deepOceanColor: '#003366' }
    },
    crystalline: {
      baseColor: '#aa88ff',
      atmosphereColor: 0xbb99ff,
      atmosphereOpacity: 0.15,
      hue: 240,
      size: { min: 16, max: 22 },
      features: ['atmosphere', 'crystals'],
      textureDetails: { crystalDensity: 0.5, refractiveIndex: 0.7, glowIntensity: 0.4 }
    },
    volcanic: {
      baseColor: '#881111',
      atmosphereColor: 0xff5533,
      atmosphereOpacity: 0.3,
      hue: 0,
      size: { min: 18, max: 25 },
      features: ['atmosphere', 'volcanoes'],
      textureDetails: { volcanoDensity: 0.3, ashCloudCoverage: 0.4, magmaVeinsDensity: 0.2 }
    }
  };

  // Obtenir les spécifications d'un type de planète
  static getSpecsForType(type) {
    return this.PLANET_SPECS[type] || this.PLANET_SPECS.earthLike;
  }

  // Obtenir une taille aléatoire appropriée pour un type de planète
  static getRandomSizeForType(type) {
    const specs = this.getSpecsForType(type);
    return specs.size.min + Math.random() * (specs.size.max - specs.size.min);
  }

  // Obtenir un type de planète aléatoire
  static getRandomPlanetType() {
    return this.PLANET_TYPES[Math.floor(Math.random() * this.PLANET_TYPES.length)];
  }
}
