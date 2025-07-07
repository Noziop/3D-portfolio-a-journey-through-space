/**
 * Configuration pour le système de génération de planètes
 */
export const PlanetsConfig = {
  // Paramètres communs à tous les types de planètes
  common: {
    // Paramètres de géométrie par défaut
    geometry: {
      defaultSegments: 32
    },

    // Tailles par défaut
    size: {
      default: 100,
      min: 50,
      max: 200
    },

    // Rotation par défaut
    rotationSpeed: {
      default: 0.002,
      min: 0.0005,
      max: 0.005
    },

    // Paramètres LOD (Level of Detail)
    lod: {
      enabled: true,
      thresholds: [
        { distance: 2000, segments: 64 },
        { distance: 5000, segments: 32 },
        { distance: 10000, segments: 16 },
        { distance: 30000, segments: 8 }
      ]
    }
  },

  // Paramètres de chargement initial
  loading: {
    count: 50,
    batchSize: 10,
    delay: 100
  },

  // Paramètres de placement dans l'espace
  placement: {
    minDistance: 2000,
    maxDistance: 7000,
    minDistanceBetweenPlanets: 500,
    maxAttempts: 50
  },

  // Configurations spécifiques à chaque type de planète
  typeSpecific: {
    // Planète de type Terre
    earthLike: {
      name: "Planète Terrestre",
      description: "Une planète avec de l'eau, des continents et une atmosphère",
      rarity: 10, // Fréquence relative d'apparition

      size: {
        min: 80,
        max: 120
      },

      colors: {
        land: 0x4B9D50,  // Vert terrestre
        ocean: 0x1A5FA0, // Bleu océan
        ice: 0xEEF3F6    // Blanc glacé
      },

      hasAtmosphere: true,
      atmosphereParams: {
        size: 1.05,
        color: 0x8AABCC,
        opacity: 0.3
      },

      cloudsParams: {
        enabled: true,
        height: 1.02,
        color: 0xFFFFFF,
        opacity: 0.6
      },

      features: {
        continents: {
          enabled: true,
          count: {
            min: 3,
            max: 7
          },
          size: {
            min: 5,
            max: 20
          }
        },

        polarCaps: {
          enabled: true,
          size: 15 // En pourcentage
        }
      },

      // Paramètres de rotation
      rotationSpeed: {
        min: 0.0008,
        max: 0.002
      },

      // Paramètres de géométrie
      geometry: {
        defaultSegments: 32
      }
    },

    // Géante gazeuse
    gasGiant: {
      name: "Géante Gazeuse",
      description: "Une immense planète gazeuse avec des nuages colorés",
      rarity: 5,

      size: {
        min: 150,
        max: 250
      },

      colors: {
        base: 0xE3B587,  // Beige orangé
        stripe1: 0xD38339, // Orange foncé
        stripe2: 0xEE9E4D  // Orange clair
      },

      hasAtmosphere: true,
      atmosphereParams: {
        size: 1.1,
        color: 0xF7E8D0,
        opacity: 0.4
      },

      cloudsParams: {
        enabled: true,
        height: 1.02,
        color: 0xFEEECC,
        opacity: 0.9
      },

      features: {
        stormSpots: {
          enabled: true,
          count: {
            min: 1,
            max: 3
          },
          size: {
            min: 5,
            max: 15
          },
          color: 0xCB6329  // Rouge-brun
        },

        bands: {
          enabled: true,
          count: {
            min: 5,
            max: 12
          }
        }
      },

      rotationSpeed: {
        min: 0.003,
        max: 0.007
      },

      geometry: {
        defaultSegments: 48
      }
    },

    // Planète avec anneaux
    ringed: {
      name: "Planète à Anneaux",
      description: "Une planète gazeuse entourée d'anneaux spectaculaires",
      rarity: 3,

      size: {
        min: 130,
        max: 220
      },

      colors: {
        base: 0xC5A167,  // Brun doré
        rings: [
          0xE1D3B0,  // Beige clair
          0xA89158,  // Marron
          0xD1BEFB,  // Mauve
          0x8A7A4E   // Brun foncé
        ]
      },

      hasAtmosphere: true,
      atmosphereParams: {
        size: 1.07,
        color: 0xD0C8B0,
        opacity: 0.25
      },

      cloudsParams: {
        enabled: true,
        height: 1.03,
        color: 0xEBE1C8,
        opacity: 0.5
      },

      rings: {
        enabled: true,
        innerRadius: 1.3,
        outerRadius: 2.5,
        segments: 64,
        tilt: {
          min: 0.2,
          max: 0.4
        },
        textureDensity: 3
      },

      features: {
        bands: {
          enabled: true,
          count: {
            min: 3,
            max: 8
          }
        }
      },

      rotationSpeed: {
        min: 0.001,
        max: 0.004
      },

      geometry: {
        defaultSegments: 40
      }
    },

    // Monde de glace
    iceWorld: {
      name: "Monde Glacé",
      description: "Une planète gelée recouverte de glace et de cryovolcans",
      rarity: 7,

      size: {
        min: 70,
        max: 110
      },

      colors: {
        base: 0xE2EAEF,  // Blanc bleuté
        ice: 0xC5DFE8,   // Bleu clair
        cracks: 0x57AEDF, // Bleu profond
        emission: 0x88BBDD // Bleu luminescent
      },

      hasAtmosphere: true,
      atmosphereParams: {
        size: 1.04,
        color: 0xD4EBF4,
        opacity: 0.2
      },

      cloudsParams: {
        enabled: false
      },

      features: {
        iceCracks: {
          enabled: true,
          count: {
            min: 10,
            max: 40
          },
          width: {
            min: 0.5,
            max: 2
          }
        },

        cryovolcanoes: {
          enabled: true,
          count: {
            min: 1,
            max: 5
          },
          size: {
            min: 3,
            max: 8
          },
          emission: 0x94C5E8
        }
      },

      rotationSpeed: {
        min: 0.0005,
        max: 0.001
      },

      // Effet de brillance de la glace
      emissiveIntensity: 0.05,

      geometry: {
        defaultSegments: 32
      }
    },

    // Planète océanique
    oceanic: {
      name: "Monde Océanique",
      description: "Une planète presque entièrement recouverte d'eau",
      rarity: 6,

      size: {
        min: 90,
        max: 140
      },

      colors: {
        base: 0x1C5FA0,  // Bleu profond
        shallow: 0x38A0D3, // Bleu clair
        deep: 0x0D3159,   // Bleu très foncé
        islands: 0x56A06D  // Vert des îles
      },

      hasAtmosphere: true,
      atmosphereParams: {
        size: 1.06,
        color: 0x81B1D2,
        opacity: 0.35
      },

      cloudsParams: {
        enabled: true,
        height: 1.03,
        color: 0xF0F8FF,
        opacity: 0.7
      },

      features: {
        islands: {
          enabled: true,
          count: {
            min: 5,
            max: 30
          },
          size: {
            min: 1,
            max: 4
          }
        },

        waves: {
          enabled: true,
          height: 0.5,
          speed: 0.03
        }
      },

      rotationSpeed: {
        min: 0.001,
        max: 0.003
      },

      geometry: {
        defaultSegments: 36
      }
    },

    // Monde toxique
    toxicWorld: {
      name: "Monde Toxique",
      description: "Une planète à l'atmosphère corrosive et aux lacs d'acide",
      rarity: 4,

      size: {
        min: 75,
        max: 125
      },

      colors: {
        base: 0x746B54,  // Gris-beige
        emission: 0x7AB95D  // Vert toxique
      },

      hasAtmosphere: true,
      atmosphereParams: {
        size: 1.08,
        color: 0xA6CF64,
        opacity: 0.45
      },

      cloudsParams: {
        enabled: true,
        height: 1.04,
        color: 0xB2D971,
        opacity: 0.65
      },

      features: {
        toxicLakes: {
          enabled: true,
          count: {
            min: 5,
            max: 15
          },
          size: {
            min: 3,
            max: 12
          },
          colors: [
            0x8ECA5F,  // Vert acide
            0xB3D967,  // Vert lime
            0x5BA64C   // Vert toxique foncé
          ],
          effects: {
            vapor: {
              enabled: true,
              height: 0.5,
              density: 3,
              color: 0xAEDC78,
              opacity: 0.7
            }
          }
        }
      },

      rotationSpeed: {
        min: 0.001,
        max: 0.0025
      },

      emissiveIntensity: 0.15,

      geometry: {
        defaultSegments: 32
      }
    },

    // Planète cristalline
    crystalline: {
      name: "Monde Cristallin",
      description: "Une planète aux formations cristallines scintillantes qui émettent une lumière mystérieuse",
      rarity: 4, // Assez rare

      size: {
        min: 85,
        max: 130
      },

      colors: {
        base: 0x1a1a3a,     // Base sombre violacée
        crystal: 0x88ccff,   // Cristaux bleu clair
        highlight: 0xaaaadd, // Reflets violacés
        emission: 0x66aaee   // Émission bleutée
      },

      hasAtmosphere: true,
      atmosphereParams: {
        size: 1.05,
        color: 0x6688aa,
        opacity: 0.25
      },

      cloudsParams: {
        enabled: false
      },

      features: {
        crystalFormations: {
          enabled: true,
          count: {
            min: 4,
            max: 12
          },
          size: {
            min: 5,
            max: 15
          },
          emissiveProbability: 0.4,
          emissiveIntensity: 0.5
        }
      },

      rotationSpeed: {
        min: 0.0008,
        max: 0.002
      },

      // Paramètres de réflexion et d'émission
      metalness: 0.4,
      roughness: 0.3,
      emissiveIntensity: 0.3,

      geometry: {
        defaultSegments: 36
      }
    }
  }
};
