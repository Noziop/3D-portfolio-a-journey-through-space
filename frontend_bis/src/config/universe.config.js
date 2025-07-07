/**
 * Configuration pour l'univers 3D
 */
export const UniverseConfig = {
  // Taille globale de l'univers
  universeSize: 10000,

  // Configuration des étoiles
  stars: {
    count: 300000,           // Nombre total d'étoiles
    size: {
      min: 0.5,              // Taille minimale des étoiles
      max: 2.5               // Taille maximale des étoiles
    },
    density: {
      core: 0.6,             // Densité au centre
      edge: 0.3              // Densité aux bords
    },
    colors: {
      blue: 0.7,    // Proportion d'étoiles bleues/blanches
      yellow: 0.2,  // Proportion d'étoiles jaunes
      red: 0.1      // Proportion d'étoiles rouges
    },
    superNovas: {
      frequency: 0.0005,      // Fréquence des super-étoiles (0.05%)
      sizeFactor: 6          // Facteur de taille pour les super-étoiles
    },
    twinkle: {
      enabled: true,
      speed: 0.03,           // Vitesse de scintillement
      amount: 0.08            // Intensité du scintillement
    }
  },

  // Configuration de la nébuleuse (optionnel)
  nebula: {
    enabled: true,
    density: 0.3,            // Densité de la nébuleuse
    size: 6000,              // Taille de la nébuleuse
    colors: [
      { color: '#3b1e8f', weight: 0.3 },  // Violet foncé
      { color: '#71329e', weight: 0.3 },  // Violet
      { color: '#2e3594', weight: 0.2 },  // Bleu foncé
      { color: '#1a5fb4', weight: 0.2 }   // Bleu
    ]
  },

  // Configuration de l'espace entre les objets
  spacing: {
    minDistanceBetweenPlanets: 500,
    minDistanceBetweenStars: 100
  },

  // Configuration de la caméra
  camera: {
    fov: 60,                 // Champ de vision
    near: 0.1,               // Plan proche
    far: 15000,              // Plan lointain
    initialPosition: [0, 500, 1500],
    lookAt: [0, 0, 0],
    movementSpeed: 100,       // Vitesse de déplacement
    rotationSpeed: 0.5,       // Vitesse de rotation
    overviewPosition: [0, 3000, 0],
    overviewTarget: [0, 0, 0],
    minDistance: 200,
    maxDistance: 10000
  },

  // Configuration des planètes
  planets: {
    // Distribution spatiale
    distribution: {
      // Rayon minimal et maximal de la zone de distribution
      minRadius: 500,
      maxRadius: 5000,

      // Épaisseur verticale (en Y) de la zone de distribution
      verticalThickness: 1000,

      // Probabilité de regroupement (0-1)
      clusterProbability: 0.3,

      // Taille moyenne des regroupements
      clusterSize: 3
    },

    // Tailles des planètes
    sizes: {
      // Taille minimale et maximale (rayon)
      min: 50,
      max: 300,

      // Distribution des tailles (puissance - valeurs plus élevées = plus de petites planètes)
      distribution: 1.5
    },

    // Types de planètes et leurs probabilités
    types: {
      earthLike: 0.15,
      gasGiant: 0.2,
      iceWorld: 0.15,
      ringed: 0.1,
      oceanic: 0.15,
      toxicWorld: 0.1,
      crystalline: 0.1,
      unknown: 0.05
    }
  },

  // Configurations spécifiques par type
  typeSpecific: {
    earthLike: {
      name: "Planète Terrestre",
      description: "Une planète similaire à la Terre avec une atmosphère respirable, de vastes océans et des masses continentales. Des traces de végétation et d'activité biologique sont visibles à la surface. La température est modérée et permet l'existence d'eau à l'état liquide.",
      color: "#4CAF50",
      frequency: 0.15,  // Fréquence d'apparition parmi les planètes générées
      sizeRange: { min: 80, max: 120 },
      rotationSpeed: { min: 0.2, max: 0.5 },
      atmosphereDensity: { min: 0.8, max: 1.2 }
    },

    gasGiant: {
      name: "Géante Gazeuse",
      description: "Une immense planète gazeuse composée principalement d'hydrogène et d'hélium. Sa surface visible est formée de bandes nuageuses colorées en perpétuel mouvement, créant des motifs tourbillonnants complexes. Des tempêtes gigantesques et des systèmes météorologiques extrêmes parcourent son atmosphère.",
      color: "#FF9800",
      frequency: 0.15,
      sizeRange: { min: 200, max: 500 },
      rotationSpeed: { min: 0.7, max: 1.2 },
      atmosphereDensity: { min: 1.5, max: 3.0 }
    },

    iceWorld: {
      name: "Monde Glacé",
      description: "Une planète gelée dont la surface est presque entièrement recouverte de glace et de neige. Des glaciers massifs sculptent le paysage et des geysers de cryovolcans projettent occasionnellement des matériaux du sous-sol vers la surface. Les températures sont extrêmement basses.",
      color: "#03A9F4",
      frequency: 0.15,
      sizeRange: { min: 70, max: 130 },
      rotationSpeed: { min: 0.1, max: 0.3 },
      atmosphereDensity: { min: 0.2, max: 0.6 }
    },

    ringed: {
      name: "Planète à Anneaux",
      description: "Une planète majestueuse entourée d'un système d'anneaux spectaculaires composés de glace, de poussière et de fragments rocheux. Les anneaux créent un jeu d'ombre fascinant sur la surface de la planète et réfléchissent la lumière de façon impressionnante.",
      color: "#9C27B0",
      frequency: 0.1,
      sizeRange: { min: 150, max: 300 },
      rotationSpeed: { min: 0.4, max: 0.7 },
      atmosphereDensity: { min: 0.5, max: 1.0 },
      ringProperties: {
        width: { min: 1.8, max: 2.5 },      // Multiplicateur du rayon planétaire
        density: { min: 0.4, max: 0.8 },    // Densité visuelle
        colorVariation: { min: 0.1, max: 0.3 } // Variation de couleur
      }
    },

    oceanic: {
      name: "Monde Océanique",
      description: "Une planète presque entièrement recouverte d'un immense océan global. De rares îles rocheuses percent la surface, vestiges d'une activité tectonique passée. Les profondeurs abritent potentiellement des écosystèmes complexes adaptés à la vie aquatique dans des conditions extrêmes.",
      color: "#2196F3",
      frequency: 0.15,
      sizeRange: { min: 90, max: 150 },
      rotationSpeed: { min: 0.3, max: 0.6 },
      atmosphereDensity: { min: 0.7, max: 1.1 }
    },

    toxicWorld: {
      name: "Monde Toxique",
      description: "Une planète hostile à l'atmosphère corrosive chargée de composés sulfuriques et d'acides. Des lacs d'éléments hautement réactifs parsèment sa surface, émettant des vapeurs toxiques. Malgré ces conditions extrêmes, des formes de vie spécialisées pourraient y avoir évolué.",
      color: "#8BC34A",
      frequency: 0.15,
      sizeRange: { min: 80, max: 140 },
      rotationSpeed: { min: 0.2, max: 0.5 },
      atmosphereDensity: { min: 1.0, max: 1.8 }
    },

    crystalline: {
      name: "Monde Cristallin",
      description: "Un monde fascinant dont la surface est dominée par d'immenses formations cristallines qui s'élèvent vers le ciel comme des cathédrales géométriques parfaites. Ces cristaux émettent une lumière mystérieuse qui pulse doucement, créant un spectacle hypnotique. L'origine de ces structures reste inexpliquée.",
      color: "#E91E63",
      frequency: 0.1,
      sizeRange: { min: 70, max: 140 },
      rotationSpeed: { min: 0.1, max: 0.3 },
      atmosphereDensity: { min: 0.2, max: 0.5 },
      emission: {
        intensity: { min: 0.2, max: 0.8 },
        pulseSpeed: { min: 0.5, max: 2.0 }
      }
    },

    unknown: {
      name: "Planète Inconnue",
      description: "Une planète mystérieuse dont les caractéristiques n'ont pas encore été cataloguées. Des lectures de capteurs contradictoires empêchent une classification précise. Une exploration plus approfondie est nécessaire pour déterminer sa nature.",
      color: "#9E9E9E",
      frequency: 0.05,
      sizeRange: { min: 70, max: 200 },
      rotationSpeed: { min: 0.2, max: 0.8 },
      atmosphereDensity: { min: 0.3, max: 1.5 }
    }
  },

  // Configuration du rendu
  rendering: {
    pixelRatio: window.devicePixelRatio,
    antialias: true,
    shadows: false,           // Désactivé par défaut pour les performances
    exposure: 1.2,            // Exposition (HDR)
    bloom: {
      enabled: true,
      strength: 0.8,
      threshold: 0.2,
      radius: 0.7
    },
    quality: 'high',
    antialiasing: true,
    postProcessing: {
      bloom: true,
      bloomStrength: 0.5,
      bloomRadius: 0.7,
      bloomThreshold: 0.4
    }
  },

  // Configuration de la physique
  physics: {
    enabled: true,
    gravity: 6.67430e-11,     // Constante gravitationnelle
    timeScale: 1000,          // Échelle de temps (1 = temps réel)
    collisions: false         // Désactivé par défaut
  }
};
