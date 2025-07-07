export const PerformanceConfig = {
    // Stratégies de chargement
    loading: {
      strategy: "progressive",        // "all-at-once" ou "progressive"
      prioritizeInteractivity: true,  // Privilégier l'interactivité sur le chargement
      initialLoadTimeout: 5000,       // Temps maximum pour le chargement initial (5s)
      backgroundLoadDelay: 5000,      // Délai avant chargement en arrière-plan
      planetGenerationDelay: 3000,    // Délai entre chaque planète (3s)
      useUltraLightPlanets: true,     // Planètes simplifiées au chargement
      maxConcurrentOperations: 1,     // Limiter les opérations 3D concurrentes
      useWebWorkers: true             // Utiliser Web Workers pour le chargement
    },

    // Optimisations du rendu
    rendering: {
      adaptiveResolution: true,       // Résolution adaptative selon performance
      pixelRatio: {
        default: 1,                   // Ratio par défaut (1 = résolution native)
        mobile: 0.75,                 // Ratio pour appareils mobiles
        performanceMode: 0.5          // Ratio en mode performance réduite
      },
      antialiasing: {
        enabled: true,                // Activer l'anticrénelage
        adaptiveFSAA: false           // Antialiasing adaptatif (désactivé en basse perf)
      },
      frustumCulling: true,           // Ne pas rendre les objets hors champ de vision
      occlusionCulling: true,         // Ne pas rendre les objets cachés
      frameRateTarget: 60,            // FPS cible
      vsync: true                     // Synchronisation verticale
    },

    // Système d'ombres
    shadows: {
      enabled: true,                  // Activer les ombres
      type: "PCFSoftShadowMap",       // Type d'ombres (PCF, PCFSoft, VSM)
      mapSize: {                      // Taille des shadow maps
        default: 1024,
        highPerformance: 512,
        lowPerformance: 256
      },
      reduceShadowsOnFastMovement: true, // Réduire qualité des ombres en mouvement
      autoDisableDistance: 100,       // Distance à laquelle désactiver les ombres
      clipBias: 0.0001,               // Bias pour éviter le shadow acne
      dynamicShadows: true,           // Recalculer les ombres seulement si nécessaire
      cascadedShadowMaps: false       // Ombres en cascade (haute qualité mais coûteux)
    },

    // Optimisations de géométrie
    geometry: {
      useLOD: true,                   // Utiliser différents niveaux de détail
      lodDistances: [10, 50, 200],    // Distances pour les niveaux de détail
      mergeStaticGeometries: true,    // Fusionner les géométries statiques
      instancedMeshes: true,          // Utiliser InstancedMesh pour objets répétitifs
      optimizeVertices: true,         // Optimiser les vertex (déduplication)
      maxVerticesPerObject: 10000,    // Limite de vertex par objet
      maxPolygonsVisible: 2000000     // Limite de polygones visibles simultanément
    },

    // Optimisations de textures
    textures: {
      useMipmaps: true,               // Utiliser des mipmaps pour les textures
      compressTextures: true,         // Compression de textures
      maxTextureSize: 2048,           // Taille maximale de texture
      anisotropy: 4,                  // Filtrage anisotropique (1-16, plus = mieux)
      texturePooling: true,           // Réutiliser les textures similaires
      useTextureAtlases: true         // Combiner les textures en atlas
    },

    // Optimisations CPU/GPU
    processing: {
      useOffscreenCanvas: true,       // Utiliser OffscreenCanvas quand disponible
      useSharedArrayBuffer: true,     // Partager les buffers entre threads
      optimizeShaders: true,          // Optimiser les shaders pour la performance
      batchedUpdates: true,           // Regrouper les mises à jour
      gpuTuning: "auto",              // "high", "medium", "low", "auto"
      glExtensions: {                 // Extensions WebGL à activer
        ANGLE_instanced_arrays: true,
        OES_texture_float: true,
        OES_element_index_uint: true
      }
    },

    // Optimisations mémoire
    memory: {
      disposeUnusedAssets: true,      // Libérer les ressources inutilisées
      objectPooling: true,            // Réutiliser les objets (éviter garbage collection)
      maxTextureMemory: 512,          // Mémoire maximale pour textures (MB)
      maxGeometryMemory: 256,         // Mémoire maximale pour géométries (MB)
      aggressiveDisposal: false       // Nettoyage agressif de la mémoire
    },

    // Paramètres de debug
    debug: {
      showLoadingMetrics: true,       // Afficher les métriques de chargement
      logPerformanceIssues: true,     // Logger les problèmes de performance
      showFPS: false,                 // Afficher le compteur de FPS
      renderStats: false,             // Statistiques de rendu (drawcalls, etc.)
      monitorMemory: false,           // Surveiller l'utilisation mémoire
      wireframe: false                // Afficher en mode filaire (debug)
    }
  };
