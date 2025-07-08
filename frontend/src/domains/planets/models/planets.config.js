export const PlanetsConfig = {
  // Configuration du placement des planètes
  placement: {
    minDistance: 2000,
    maxDistance: 4700,
    minDistanceBetween: 2000,
  },

  // Configuration du chargement progressif
  loading: {
    count: 10,                // Nombre total de planètes
    initialCount: 3,          // Nombre de planètes générées immédiatement
    priorityTypes: ["earthLike", "gasGiant", "ringed"], // Types prioritaires
    backgroundGeneration: true,
    applyPhysicsToBackground: true // Corriger le problème des planètes arrière-plan traversables
  },

  // Paramètres généraux de géométrie
  geometry: {
    defaultSegments: 64,      // Résolution par défaut
    simplifiedGeometry: {
      initial: true,
      segments: 32,
      detailLevel: "medium"
    },
    // Contrôle de niveau de détail (LOD) basé sur la distance
    lod: {
      enabled: true,
      thresholds: [
        { distance: 500, segments: 64 },
        { distance: 1000, segments: 32 },
        { distance: 2000, segments: 16 }
      ]
    },
    deformation: {
      terrestrial: {
        noiseStrength: 0.05,
        polarStrength: 0.03
      },
      gasGiant: {
        noiseStrength: 0.02,
        polarStrength: 0.08
      },
      rocky: {
        noiseStrength: 0.1,
        octaves: 5
      },
      icy: {
        noiseStrength: 0.04,
        cracksStrength: 0.03
      },
      volcanic: {
        noiseStrength: 0.08,
        peakStrength: 0.05
      }
    }
  },

  // Paramètres de génération de textures
  textures: {
    resolution: {
      width: 1024,
      height: 512
    },
    bumpMaps: {
      enabled: true,
      strength: {
        earthLike: 0.5,
        rocky: 0.8,
        lavaWorld: 1.0,
        iceWorld: 0.3,
        desert: 0.5,
        gasGiant: 0.1,
        toxic: 0.4,
        oceanic: 0.2,
        volcanic: 0.9,
        crystalline: 0.6,
        ringed: 0.4,
        binary: 0.5,
        artificial: 0.7
      }
    }
  },

  // Paramètres du bruit procédural pour les surfaces
  noise: {
    octaves: {
      terrain: 3,
      clouds: 2,
      atmosphere: 2,
      crystal: 4
    },
    scales: {
      baseFrequency: 2,
      detailFrequency: 6,
      microDetailFrequency: 12,
      crystalFrequency: 8
    },
    weights: {
      base: 0.5,
      detail: 0.25,
      microDetail: 0.125,
      crystalDetail: 0.3
    }
  },

  // Tailles des différents types de planètes
  sizes: {
    gasGiant: { min: 60, max: 70 },
    ringed: { min: 25, max: 33 },
    earthLike: { min: 18, max: 25 },
    iceWorld: { min: 18, max: 25 },
    lavaWorld: { min: 18, max: 25 },
    desert: { min: 18, max: 25 },
    dimensionalRift: { min: 20, max: 30 },
    oceanic: { min: 18, max: 25 },
    toxic: { min: 18, max: 25 },
    volcanic: { min: 18, max: 25 },
    crystalline: { min: 18, max: 25 },
    binary: { min: 25, max: 30 },
    artificial: { min: 18, max: 25 }
  },

  // Caractéristiques spécifiques par type de planète
  typeSpecific: {
    earthLike: {
      features: ['atmosphere', 'clouds', 'oceans'], // Added
      hue: 200, // Added
      landThreshold: 0.57,  // Seuil pour déterminer terre/océan
      colors: {
        ocean: '#0077be',
        land: '#228B22',
        shore: '#C2B280',
        base: '#228B22' // Added for consistency
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0x88aaff,
        opacity: 0.2,
        size: 1.025
      },
      cloudsParams: {
        enabled: true,
        opacity: 0.8,
        height: 1.02,  // Multiplicateur de taille par rapport à la planète
        noiseScales: { base: 2, detail: 6 },
        color: 0xFFFFFF  // Couleur des nuages en hexadécimal
      },
      textureParams: {
        oceanDepthFactor: 0.4,    // Influence sur la couleur des océans
        mountainRanges: {
          count: 5,               // Nombre de chaînes de montagnes
          peakHeight: 0.8         // Hauteur maximale des pics
        },
        iceCapSettings: {
          minLatitude: 0.7,       // Latitude minimale pour les calottes glaciaires
          color: 0xEEFFFF         // Couleur des glaces
        }
      },
      rotationSpeed: { min: 0.0005, max: 0.001 }
    },

    gasGiant: {
      features: ['atmosphere', 'storms'], // Added
      hue: 45, // Added
      colors: {
        base: [
          { hue: 30, saturation: 80, lightness: 50 },  // Jupiter-like
          { hue: 200, saturation: 70, lightness: 60 }, // Neptune-like
          { hue: 45, saturation: 60, lightness: 55 }   // Saturn-like
        ]
      },
      bands: {
        count: { min: 6, max: 12 },
        contrast: { min: 0.1, max: 0.3 }
      },
      cloudsParams: {
        stormFrequency: 0.3,             // Probabilité de tempêtes
        colorVariations: [0xFFDDAE, 0xCC8866] // Nuances de nuages
      },
      storms: {
        enabled: true,
        count: { min: 3, max: 6 },
        size: { min: 20, max: 50 }
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0xffffaa,
        opacity: 0.3,
        size: 1.05
      },
      rotationSpeed: { min: 0.001, max: 0.002 }
    },

    ringed: {
      features: ['rings'], // Added
      hue: 40, // Added
      planetType: "gasGiant",  // Type de planète de base
      colors: { // Added
        base: 0xcccccc, // Moved from direct 'color' property
        hue: 40 // Default hue for ringed planets
      },
      rings: {
        innerRadius: { min: 1.3, max: 1.4 },
        outerRadius: { min: 2.0, max: 2.5 },
        segments: 64,
        opacity: 0.7,
        // Nouveaux paramètres pour RingGeometry
        verticalVariation: 0.05,
        radialVariation: 0.1,
        gaps: [
          { start: 0.5, end: 0.55, opacity: 0.2 },
          { start: 0.7, end: 0.72, opacity: 0.1 }
        ],
        multiRing: {
          enabled: true,
          count: { min: 2, max: 4 },
          spacing: 0.1,
          thicknessVariation: 0.05
        },
        colorVariations: [
          { base: 0xccaa88, variation: 0.2 },
          { base: 0xbbccdd, variation: 0.2 }
        ]
      },
      textureDetails: { // Added
        ringWidth: { inner: 1.3, outer: 2.0 },
        ringOpacity: 0.6
      },
      rotationSpeed: { min: 0.0005, max: 0.001 }
    },

    iceWorld: {
      features: ['atmosphere', 'iceCaps', 'iceCracks'], // Added
      hue: 210, // Added
      iceSaturation: 0.2, // Added
      colors: {
        base: '#e0e8ff',
        variation: '#b0c8ff'
      },
      crevasses: {
        threshold: 0.3,
        color: '#70a0ff'
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0xddeeff,
        opacity: 0.15,
        size: 1.02
      },
      rotationSpeed: { min: 0.0003, max: 0.0008 }
    },

    lavaWorld: {
      features: ['atmosphere', 'lavaFlows', 'volcanoes'], // Added
      hue: 20, // Added
      colors: {
        base: '#1a1a1a',
        lava: {
          active: '#ff5500',
          cooling: '#aa3300',
          bright: '#ffaa00', // Added for consistency
          medium: '#ff6600', // Added for consistency
          dark: '#992200' // Added for consistency
        }
      },
      lavaThreshold: 0.65,
      eruptions: {
        count: { min: 5, max: 10 },
        size: { min: 10, max: 30 }
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0xff3300,
        opacity: 0.2,
        size: 1.03
      },
      emissiveIntensity: 0.5,
      rotationSpeed: { min: 0.0004, max: 0.0009 }
    },

    oceanic: {
      features: ['atmosphere', 'islands'], // Added
      hue: 200, // Added
      waterCoverage: 0.8, // Added
      hasIslands: true, // Added
      atmosphereDensity: 0.5, // Added
      colors: {
        deepOcean: '#003366',
        shallowWater: '#0088cc',
        islands: '#c2b280'
      },
      islandThreshold: 0.85,
      swirls: {
        count: { min: 3, max: 6 },
        size: { min: 30, max: 70 }
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0x66ccff,
        opacity: 0.3,
        size: 1.05
      },
      cloudsParams: {
        enabled: true,
        opacity: 0.6,
        height: 1.03
      },
      rotationSpeed: { min: 0.0004, max: 0.0009 }
    },

    volcanic: {
      features: ['atmosphere', 'clouds'], // Added
      hue: 10, // Added
      colors: {
        base: '#1a1a1a',
        lava: {
          bright: '#ffaa00',
          medium: '#ff6600',
          dark: '#cc3300'
        }
      },
      volcanoes: {
        count: { min: 5, max: 10 },
        size: { min: 20, max: 40 }
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0x555555,
        opacity: 0.3,
        size: 1.05
      },
      emissiveIntensity: 1.0,
      rotationSpeed: { min: 0.0003, max: 0.0007 }
    },

    // Nouveaux types de planètes ajoutés ici

    toxic: {
      features: ['atmosphere', 'vaporClouds'], // Added
      hue: 100, // Added
      toxicityLevel: 0.8, // Added
      atmosphereDensity: 0.7, // Added
      vaporClouds: true, // Added
      colors: {
        base: '#5a6e28',
        toxic: '#a2ff44',
        lakes: '#c8ff00'
      },
      lakes: {
        threshold: 0.75,
        count: { min: 10, max: 25 },
        size: { min: 10, max: 40 }
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0x88ff44,
        opacity: 0.4,
        size: 1.1
      },
      cloudsParams: {
        enabled: true,
        opacity: 0.7,
        height: 1.08,
        color: 0xaaff00
      },
      emissiveIntensity: 0.2,
      rotationSpeed: { min: 0.0004, max: 0.0008 }
    },

    desert: {
      features: ['atmosphere', 'dunes', 'mesas'], // Added
      hue: 40, // Added
      sandHue: 0.1, // Added
      hasMesas: true, // Added
      hasDunes: true, // Added
      colors: {
        base: '#C2B280',
        highlight: '#E6D0A8',
        shadow: '#806641'
      },
      features: {
        craters: {
          enabled: true,
          count: { min: 10, max: 30 },
          size: { min: 5, max: 30 },
          depth: 1.2
        },
        dunes: {
          enabled: true,
          count: { min: 5, max: 10 },
          size: { min: 20, max: 100 }
        }
      },
      hasAtmosphere: true,
      atmosphereParams: {
        color: 0xddaa77,
        opacity: 0.15,
        size: 1.02
      },
      textureParams: {
        sandLayers: 3,            // Nombre de couches de bruit pour le sable
        duneHeight: { min: 0.3, max: 0.7 },  // Hauteur des dunes (en % de la taille de la planète)
        craterSettings: {
          count: 20,              // Nombre de cratères
          depth: 1.5              // Profondeur des cratères
        }
      },
      rotationSpeed: { min: 0.0003, max: 0.0007 }
    },

    crystalline: {
      features: ['atmosphere'], // Added
      hue: 200, // Added
      baseType: {
        type: "dodecahedron", // "icosahedron", "octahedron"
        detail: 2,
        distortion: 0.1,
        base: 0x88AAFF,           // Couleur de base des cristaux
        variations: [0x77BBFF, 0x99DDFF],  // Variations de teintes
        glow: 0xAACCFF            // Couleur de la luminescence
      },
      crystals: {
        enabled: true,
        count: { min: 15, max: 30 },
        sizeRange: { min: 0.1, max: 0.25 },
        types: ["pyramidal", "prismatic", "octahedral"],
        distribution: {
          minDistance: 0.3,
          maxDensity: 0.7
        }
      },
      colors: {
        base: { hue: 200, saturation: 70, lightness: 60 },
        variations: [
          { hue: 180, saturation: 70, lightness: 60 },
          { hue: 220, saturation: 70, lightness: 60 },
          { hue: 260, saturation: 70, lightness: 60 }
        ]
      },
      material: {
        transmission: 0.6,
        roughness: 0.2,
        metalness: 0.3,
        clearcoat: 1.0,
        ior: 1.5
      },
      glow: {
        enabled: true,
        intensity: 0.2,
        size: 1.1
      },
      structure: {
        crystalDensity: 0.6,      // Densité des formations cristallines
        transmission: 0.7,        // Transparence des cristaux
        roughness: 0.15           // Rugosité de surface
      },
      emissiveSettings: {
        glowIntensity: 0.3,
        veinsFrequency: 12  // Utilisé dans CrystallineTextures.js
      },
      rotationSpeed: { min: 0.0002, max: 0.0006 }
    },

    binary: {
      features: [], // Added
      hue: 180, // Added
      planetTypes: ["earthLike", "gasGiant", "iceWorld", "lavaWorld", "desert"],
      separation: { min: 1.5, max: 2.5 }, // Multiplicateur de la somme des rayons
      connection: {
        enabled: true,
        color: 0x88aaff,
        opacity: 0.6,
        width: 3
      },
      rotation: {
        system: { min: 0.0001, max: 0.0003 },
        individual: { min: 0.0003, max: 0.0008 }
      },
      sizeDifference: { min: 0.6, max: 1.0 } // Taille relative de la deuxième planète
    },

    dimensionalRift: {
      features: [],
      hue: 250,
      rotationSpeed: { min: 0.0002, max: 0.0006 }
    },

    artificial: {
      features: ['atmosphere', 'pollution', 'lights', 'structures'],
      hue: 0,
      baseType: "earthLike", // Type de planète servant de base
      structures: {
        enabled: true,
        count: { min: 20, max: 50 },
        types: ["tower", "dome", "antenna", "grid"],
        scale: 0.02, // Par rapport à la taille de la planète
        distribution: {
          pattern: "grid", // ou "random", "equatorial", "polar"
          density: 0.7
        }
      },
      ring: {
        enabled: true,
        innerRadius: 1.3,
        outerRadius: 1.32,
        color: 0xccaa88,
        opacity: 0.7
      },
      lights: {
        enabled: true,
        color: 0xffaa22,
        intensity: 0.5,
        count: { min: 10, max: 20 }
      },
      rotationSpeed: { min: 0.0003, max: 0.0006 }
    }
  },

  // Paramètres physiques
  physics: {
    defaultMass: 100,
    density: {
      gasGiant: 0.5,
      rocky: 1.0,
      iceWorld: 0.8,
      crystalline: 1.2,
      toxic: 0.7,
      artificial: 1.5
    },
    collisionRadius: 1.05, // Multiplicateur du rayon visible pour les collisions
    gravityMultiplier: 1.0
  },

  // Common color definitions
  COLORS: {
    ICE_WORLD: {
      ATMOSPHERE: 0xaaddff,
    },
    DESERT: {
      ATMOSPHERE: 0xddaa77,
    },
    VOLCANIC: {
      SURFACE: '#1a1a1a',
      LAVA: '#ff3300',
      LAVA_BRIGHT: '#ffaa00',
      LAVA_DARK: '#992200',
      ATMOSPHERE: 0x555555,
    },
    OCEANIC: {
      deepOcean: '#003366',
      shallowWater: '#0088cc',
      islands: '#c2b280'
    }
  },

  // Common rotation speeds
  rotationDefaults: {
    default: 0.0005,
    binary_orbit: 0.0001,
    lava_world: 0.0004,
    dimensional_rift: 0.0002,
    toxic: 0.0004,
    normal: 0.0005
  },

  // All planet types
  PLANET_TYPES: [
    "earthLike", "gasGiant", "iceWorld", "lavaWorld", "desert",
    "ringed", "oceanic", "toxic", "crystalline", "volcanic",
    "binary", "dimensionalRift", "artificial"
  ],

  // Generation priorities and delays
  GENERATION: {
    PRIORITY: {
      HIGH: 3,
      NORMAL: 2,
      LOW: 1,
      BACKGROUND: 0
    },
    DELAY: {
      SHORT: 500,
      MEDIUM: 1500,
      LONG: 2500
    }
  }
};

// Extensions de compatibilité pour les anciennes références
export const PlanetsConfigCompat = {
  ...PlanetsConfig,
  // Ajout de propriétés de compatibilité pour éviter les undefined
  getAtmosphereColor: (type) => {
    return PlanetsConfig.typeSpecific[type]?.atmosphereParams?.color || 0x888888;
  },
  getBaseColor: (type) => {
    const config = PlanetsConfig.typeSpecific[type];
    if (config?.colors?.base) return config.colors.base;
    if (config?.colors?.ocean) return config.colors.ocean;
    return '#888888';
  }
};
