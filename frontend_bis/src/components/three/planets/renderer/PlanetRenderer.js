import * as THREE from 'three';

/**
 * Classe responsable du rendu visuel des planètes et des effets spéciaux
 * Responsabilité unique : Gérer l'apparence visuelle des planètes
 */
export class PlanetRenderer {
  /**
   * Constructeur du gestionnaire de rendu des planètes
   * @param {Object} options - Options de configuration
   */
  constructor(options = {}) {
    // Configuration par défaut
    this.config = {
      // Facteur d'atténuation de la taille (distance/taille)
      sizeAttenuationFactor: options.sizeAttenuationFactor || 0.8,
      // Distance minimale pour l'atténuation complète
      minAttenuationDistance: options.minAttenuationDistance || 100,
      // Distance maximale pour l'atténuation
      maxAttenuationDistance: options.maxAttenuationDistance || 10000,
      // Activer les effets atmosphériques
      enableAtmosphericEffects: options.enableAtmosphericEffects !== undefined ?
                              options.enableAtmosphericEffects : true,
      // Facteur de brillance de l'atmosphère
      atmosphericGlowFactor: options.atmosphericGlowFactor || 1.2,
      // Couleur de base de l'atmosphère (peut être remplacée par planète)
      defaultAtmosphereColor: options.defaultAtmosphereColor || 0x88ccff,
      // Épaisseur de l'atmosphère (en % du rayon)
      atmosphereThickness: options.atmosphereThickness || 0.15,
      // Activer les ombres
      enableShadows: options.enableShadows !== undefined ? options.enableShadows : true,
      // Qualité des ombres (valeurs: 'low', 'medium', 'high')
      shadowQuality: options.shadowQuality || 'medium',
      // Niveau de détail maximal (segments de la géométrie)
      maxDetailLevel: options.maxDetailLevel || 128
    };

    // Stockage des états d'atténuation par planète
    this.attenuationStates = new Map();

    // Objets d'effet atmosphérique par planète
    this.atmospheres = new Map();

    // Stockage des shaders personnalisés
    this.customShaders = new Map();

    // Collection d'effets visuels (aurores, nuages, etc.) par planète
    this.visualEffects = new Map();
  }

  /**
   * Initialise le rendu pour une planète spécifique
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète avec les propriétés requises
   * @param {Object} options - Options spécifiques pour cette planète
   */
  initializePlanet(planetId, planet, options = {}) {
    if (!planet || !planet.group) {
      console.warn(`Impossible d'initialiser le rendu pour une planète invalide: ${planetId}`);
      return;
    }

    // Configurer l'atténuation de taille
    this.configureAttenuation(planetId, planet, options);

    // Créer l'atmosphère si activée
    if (this.config.enableAtmosphericEffects &&
        options.hasAtmosphere !== false) {
      this.createAtmosphere(planetId, planet, options);
    }

    // Configurer les ombres si activées
    if (this.config.enableShadows) {
      this.configureShadows(planetId, planet, options);
    }

    // Ajouter des effets visuels spécifiques à cette planète
    this.addVisualEffects(planetId, planet, options);
  }

  /**
   * Configure l'atténuation de taille pour une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options d'atténuation
   */
  configureAttenuation(planetId, planet, options = {}) {
    // Obtenir le rayon initial de la planète
    const baseScale = planet.group.scale.clone();
    const baseRadius = this.getPlanetRadius(planet);

    // Configuration de l'atténuation pour cette planète
    const attenuationConfig = {
      // Facteur d'atténuation spécifique (ou utiliser celui global)
      factor: options.sizeAttenuationFactor || this.config.sizeAttenuationFactor,
      // Rayon de base de la planète
      baseRadius,
      // Échelle de base du groupe
      baseScale,
      // Échelle maximale (quand on est très proche)
      maxScale: options.maxScale || 2.0,
      // Échelle minimale (quand on est très loin)
      minScale: options.minScale || 0.5,
      // Distance minimale pour l'atténuation
      minDistance: options.minAttenuationDistance || this.config.minAttenuationDistance,
      // Distance maximale pour l'atténuation
      maxDistance: options.maxAttenuationDistance || this.config.maxAttenuationDistance,
      // Activer l'atténuation pour cette planète
      enabled: options.enableSizeAttenuation !== undefined ?
              options.enableSizeAttenuation : true
    };

    // Stocker l'état d'atténuation pour cette planète
    this.attenuationStates.set(planetId, {
      config: attenuationConfig,
      // Échelle actuelle (à mettre à jour lors du rendu)
      currentScale: baseScale.clone(),
      // Dernière distance connue
      lastDistance: Infinity,
      // Référence au groupe de la planète
      group: planet.group
    });
  }

  /**
   * Crée une atmosphère pour une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options pour l'atmosphère
   */
  createAtmosphere(planetId, planet, options = {}) {
    // Obtenir le rayon de la planète
    const radius = this.getPlanetRadius(planet);

    // Épaisseur de l'atmosphère (en % du rayon)
    const thickness = options.atmosphereThickness || this.config.atmosphereThickness;

    // Rayon de l'atmosphère (légèrement plus grand que la planète)
    const atmosphereRadius = radius * (1 + thickness);

    // Couleur de l'atmosphère (spécifique ou par défaut)
    const atmosphereColor = options.atmosphereColor || this.config.defaultAtmosphereColor;

    // Créer la géométrie de l'atmosphère (sphère)
    const geometry = new THREE.SphereGeometry(
      atmosphereRadius,
      32,  // Segments horizontaux (résolution inférieure à la planète)
      32   // Segments verticaux
    );

    // Si un shader atmosphérique personnalisé est spécifié
    if (options.customAtmosphereShader) {
      // Créer un matériau atmosphérique avec shaders personnalisés
      const material = this.createAtmosphericShaderMaterial(options);

      // Créer le mesh avec la géométrie et le matériau
      const atmosphere = new THREE.Mesh(geometry, material);

      // Configuration du mesh
      atmosphere.name = `atmosphere_${planetId}`;
      atmosphere.renderOrder = -1; // Rendre avant la planète

      // Ajouter l'atmosphère au groupe de la planète
      planet.group.add(atmosphere);

      // Stocker la référence pour pouvoir la mettre à jour
      this.atmospheres.set(planetId, {
        mesh: atmosphere,
        material: material,
        type: 'custom',
        planetId
      });
    } else {
      // Créer un matériau standard pour l'atmosphère
      const material = new THREE.MeshPhongMaterial({
        color: new THREE.Color(atmosphereColor),
        transparent: true,
        opacity: 0.15 + (options.atmosphereOpacity || 0),
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        shininess: 100,
        emissive: new THREE.Color(atmosphereColor).multiplyScalar(0.3)
      });

      // Créer le mesh avec la géométrie et le matériau
      const atmosphere = new THREE.Mesh(geometry, material);

      // Configuration du mesh
      atmosphere.name = `atmosphere_${planetId}`;
      atmosphere.renderOrder = -1; // Rendre avant la planète

      // Ajouter l'atmosphère au groupe de la planète
      planet.group.add(atmosphere);

      // Stocker la référence pour pouvoir la mettre à jour
      this.atmospheres.set(planetId, {
        mesh: atmosphere,
        material: material,
        type: 'standard',
        planetId
      });
    }
  }

  /**
   * Crée un matériau avec shader pour l'atmosphère
   * @param {Object} options - Options pour le shader
   * @returns {THREE.ShaderMaterial} - Le matériau créé
   */
  createAtmosphericShaderMaterial(options = {}) {
    // Couleur de l'atmosphère
    const color = new THREE.Color(options.atmosphereColor || this.config.defaultAtmosphereColor);

    // Shader de vertex
    const vertexShader = options.atmosphereVertexShader || `
      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    // Shader de fragment
    const fragmentShader = options.atmosphereFragmentShader || `
      uniform vec3 glowColor;
      uniform float intensity;
      uniform float falloff;

      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        float depth = 1.0 - abs(dot(normalize(-vPosition), vNormal));
        float glow = pow(depth, falloff) * intensity;
        gl_FragColor = vec4(glowColor, 1.0) * vec4(glow, glow, glow, glow);
      }
    `;

    // Créer le matériau avec les shaders
    return new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: color },
        intensity: { value: options.atmosphericGlowFactor || this.config.atmosphericGlowFactor },
        falloff: { value: options.atmosphereFalloff || 4.0 }
      },
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
  }

  /**
   * Configure les ombres pour une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options pour les ombres
   */
  configureShadows(planetId, planet, options = {}) {
    // Qualité des ombres
    const quality = options.shadowQuality || this.config.shadowQuality;

    // Parcourir tous les meshes de la planète
    planet.group.traverse((child) => {
      if (child.isMesh) {
        // Activer la projection et la réception d'ombres
        child.castShadow = true;
        child.receiveShadow = true;

        // Configurer la qualité des ombres selon le niveau demandé
        switch (quality) {
          case 'high':
            child.shadowMapSize = new THREE.Vector2(2048, 2048);
            break;
          case 'medium':
            child.shadowMapSize = new THREE.Vector2(1024, 1024);
            break;
          case 'low':
            child.shadowMapSize = new THREE.Vector2(512, 512);
            break;
        }
      }
    });
  }

  /**
   * Ajoute des effets visuels spécifiques à une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options pour les effets visuels
   */
  addVisualEffects(planetId, planet, options = {}) {
    // Collection d'effets pour cette planète
    const effectsCollection = [];

    // Ajouter des nuages si spécifié
    if (options.hasClouds) {
      const cloudEffect = this.createCloudLayer(planetId, planet, options);
      if (cloudEffect) {
        effectsCollection.push(cloudEffect);
      }
    }

    // Ajouter des anneaux si spécifié (comme pour Saturne)
    if (options.hasRings) {
      const ringEffect = this.createPlanetaryRings(planetId, planet, options);
      if (ringEffect) {
        effectsCollection.push(ringEffect);
      }
    }

    // Ajouter des aurores polaires si spécifié
    if (options.hasAurora) {
      const auroraEffect = this.createAuroraEffect(planetId, planet, options);
      if (auroraEffect) {
        effectsCollection.push(auroraEffect);
      }
    }

    // Ajouter des effets d'illumination (lueur nocturne des villes, etc.)
    if (options.hasNightLights) {
      const nightLightsEffect = this.createNightLightsEffect(planetId, planet, options);
      if (nightLightsEffect) {
        effectsCollection.push(nightLightsEffect);
      }
    }

    // Stocker les effets pour cette planète
    if (effectsCollection.length > 0) {
      this.visualEffects.set(planetId, effectsCollection);
    }
  }

  /**
   * Crée une couche de nuages pour une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options pour les nuages
   * @returns {Object} - Informations sur l'effet de nuages créé
   */
  createCloudLayer(planetId, planet, options = {}) {
    // Rayon de la planète
    const radius = this.getPlanetRadius(planet);

    // Hauteur des nuages au-dessus de la surface
    const cloudHeight = options.cloudHeight || 0.02;

    // Rayon des nuages
    const cloudRadius = radius * (1 + cloudHeight);

    // Créer la géométrie des nuages
    const geometry = new THREE.SphereGeometry(
      cloudRadius,
      32,  // Segments horizontaux
      32   // Segments verticaux
    );

    // Créer le matériau des nuages
    const material = new THREE.MeshStandardMaterial({
      map: options.cloudTexture || null,
      transparent: true,
      opacity: options.cloudOpacity || 0.8,
      alphaMap: options.cloudAlphaMap || null,
      roughness: 1.0,
      metalness: 0.0,
      depthWrite: false,
      side: THREE.FrontSide
    });

    // Créer le mesh des nuages
    const clouds = new THREE.Mesh(geometry, material);
    clouds.name = `clouds_${planetId}`;

    // Ajouter les nuages au groupe de la planète
    planet.group.add(clouds);

    // Définir la vitesse de rotation des nuages (différente de la planète)
    const rotationSpeed = options.cloudRotationSpeed || 0.2;

    // Retourner les informations sur l'effet
    return {
      type: 'clouds',
      mesh: clouds,
      material: material,
      update: (delta) => {
        // Faire tourner les nuages lentement
        clouds.rotation.y += rotationSpeed * delta;
      }
    };
  }

  /**
   * Crée des anneaux pour une planète (comme Saturne)
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options pour les anneaux
   * @returns {Object} - Informations sur l'effet d'anneaux créé
   */
  createPlanetaryRings(planetId, planet, options = {}) {
    // Rayon de la planète
    const radius = this.getPlanetRadius(planet);

    // Rayon intérieur et extérieur des anneaux
    const innerRadius = radius * (options.ringInnerFactor || 1.4);
    const outerRadius = radius * (options.ringOuterFactor || 2.2);

    // Créer la géométrie des anneaux (disque)
    const geometry = new THREE.RingGeometry(
      innerRadius,
      outerRadius,
      64,  // Segments radiaux
      8    // Segments concentriques
    );

    // Modifier les coordonnées UV pour appliquer correctement la texture
    const pos = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    const v3 = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);

      // Calculer les nouvelles coordonnées UV
      uv.setXY(
        i,
        (v3.length() - innerRadius) / (outerRadius - innerRadius),
        0
      );
    }

    // Créer le matériau des anneaux
    const material = new THREE.MeshStandardMaterial({
      map: options.ringTexture || null,
      transparent: true,
      opacity: options.ringOpacity || 0.8,
      alphaMap: options.ringAlphaMap || null,
      roughness: 0.9,
      metalness: 0.1,
      side: THREE.DoubleSide
    });

    // Créer le mesh des anneaux
    const rings = new THREE.Mesh(geometry, material);
    rings.name = `rings_${planetId}`;

    // Rotation pour que les anneaux soient horizontaux
    rings.rotation.x = Math.PI / 2;

    // Ajouter les anneaux au groupe de la planète
    planet.group.add(rings);

    // Retourner les informations sur l'effet
    return {
      type: 'rings',
      mesh: rings,
      material: material,
      update: (delta) => {
        // Animation légère des anneaux si nécessaire
        // rings.rotation.z += 0.01 * delta;
      }
    };
  }

  /**
   * Crée un effet d'aurore polaire pour une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options pour l'aurore
   * @returns {Object} - Informations sur l'effet d'aurore créé
   */
  createAuroraEffect(planetId, planet, options = {}) {
    // Implémentation simple des aurores (peut être améliorée avec des shaders)

    // Rayon de la planète
    const radius = this.getPlanetRadius(planet);

    // Hauteur des aurores au-dessus de la surface
    const auroraHeight = options.auroraHeight || 0.05;

    // Rayon des aurores
    const auroraRadius = radius * (1 + auroraHeight);

    // Créer la géométrie des aurores (sphère partielle)
    const geometry = new THREE.SphereGeometry(
      auroraRadius,
      32,  // Segments horizontaux
      32,  // Segments verticaux
      0,   // phiStart
      Math.PI * 2, // phiLength
      0,   // thetaStart
      Math.PI * 0.4  // thetaLength (portion nord)
    );

    // Créer le matériau des aurores (effet de lueur)
    const material = new THREE.MeshBasicMaterial({
      color: options.auroraColor || 0x00ff77,
      transparent: true,
      opacity: options.auroraOpacity || 0.3,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    // Créer le mesh des aurores nord
    const auroraNorth = new THREE.Mesh(geometry, material);
    auroraNorth.name = `aurora_north_${planetId}`;

    // Créer le mesh des aurores sud (rotation inverse)
    const auroraSouth = new THREE.Mesh(geometry, material.clone());
    auroraSouth.name = `aurora_south_${planetId}`;
    auroraSouth.rotation.x = Math.PI; // Rotation pour le pôle sud

    // Groupe pour contenir les deux aurores
    const auroraGroup = new THREE.Group();
    auroraGroup.name = `aurora_group_${planetId}`;
    auroraGroup.add(auroraNorth);
    auroraGroup.add(auroraSouth);

    // Ajouter le groupe d'aurores au groupe de la planète
    planet.group.add(auroraGroup);

    // Variables pour l'animation
    let time = 0;

    // Retourner les informations sur l'effet
    return {
      type: 'aurora',
      group: auroraGroup,
      meshes: [auroraNorth, auroraSouth],
      materials: [material, auroraSouth.material],
      update: (delta) => {
        // Animation de l'intensité des aurores
        time += delta;
        const pulseValue = (Math.sin(time * 0.5) * 0.3 + 0.7);

        // Appliquer la pulsation à l'opacité
        material.opacity = (options.auroraOpacity || 0.3) * pulseValue;
        auroraSouth.material.opacity = material.opacity;

        // Rotation lente des aurores
        auroraGroup.rotation.y += 0.1 * delta;
      }
    };
  }

  /**
   * Crée un effet de lumières nocturnes pour une planète habitée
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planet - Objet planète
   * @param {Object} options - Options pour les lumières
   * @returns {Object} - Informations sur l'effet de lumières créé
   */
  createNightLightsEffect(planetId, planet, options = {}) {
    // Rayon de la planète
    const radius = this.getPlanetRadius(planet);

    // Hauteur des lumières au-dessus de la surface
    const lightsHeight = 0.001;

    // Rayon des lumières (juste au-dessus de la surface)
    const lightsRadius = radius * (1 + lightsHeight);

    // Créer la géométrie des lumières
    const geometry = new THREE.SphereGeometry(
      lightsRadius,
      32,  // Segments horizontaux
      32   // Segments verticaux
    );

    // Créer le matériau des lumières nocturnes
    const material = new THREE.MeshBasicMaterial({
      map: options.nightLightsTexture || null,
      transparent: true,
      opacity: options.nightLightsOpacity || 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    // Créer le mesh des lumières
    const nightLights = new THREE.Mesh(geometry, material);
    nightLights.name = `night_lights_${planetId}`;

    // Ajouter les lumières au groupe de la planète
    planet.group.add(nightLights);

    // Retourner les informations sur l'effet
    return {
      type: 'nightLights',
      mesh: nightLights,
      material: material,
      update: (delta) => {
        // Synchroniser la rotation avec la planète
        // Pas de rotation supplémentaire requise
      }
    };
  }

  /**
   * Met à jour l'atténuation de taille pour une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {THREE.Vector3} cameraPosition - Position actuelle de la caméra
   */
  updateSizeAttenuation(planetId, cameraPosition) {
    const state = this.attenuationStates.get(planetId);

    if (!state || !state.config.enabled || !state.group) {
      return;
    }

    // Calculer la distance entre la caméra et la planète
    const distance = cameraPosition.distanceTo(state.group.position);

    // Stocker la dernière distance connue
    state.lastDistance = distance;

    // Calculer le facteur d'atténuation en fonction de la distance
    let attenuationFactor;

    if (distance <= state.config.minDistance) {
      // À distance minimale ou moins, utiliser l'échelle maximale
      attenuationFactor = state.config.maxScale;
    } else if (distance >= state.config.maxDistance) {
      // À distance maximale ou plus, utiliser l'échelle minimale
      attenuationFactor = state.config.minScale;
    } else {
      // Entre les deux, interpoler linéairement
      const t = (distance - state.config.minDistance) /
               (state.config.maxDistance - state.config.minDistance);
      attenuationFactor = state.config.maxScale * (1 - t) + state.config.minScale * t;
    }

    // Appliquer le facteur à l'échelle de base
    state.currentScale.copy(state.config.baseScale).multiplyScalar(attenuationFactor);

    // Mettre à jour l'échelle du groupe
    state.group.scale.copy(state.currentScale);
  }

  /**
   * Met à jour les effets visuels d'une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {number} delta - Temps écoulé depuis la dernière mise à jour
   */
  updateVisualEffects(planetId, delta) {
    const effects = this.visualEffects.get(planetId);

    if (!effects) {
      return;
    }

    // Mettre à jour chaque effet
    for (const effect of effects) {
      if (effect.update) {
        effect.update(delta);
      }
    }
  }

  /**
   * Met à jour l'apparence de l'atmosphère en fonction de la distance
   * @param {string} planetId - Identifiant unique de la planète
   * @param {THREE.Vector3} cameraPosition - Position actuelle de la caméra
   */
  updateAtmosphere(planetId, cameraPosition) {
    const atmosphere = this.atmospheres.get(planetId);
    const state = this.attenuationStates.get(planetId);

    if (!atmosphere || !state) {
      return;
    }

    const distance = state.lastDistance;
    const { mesh, material, type } = atmosphere;

    if (type === 'custom' && material.uniforms) {
      // Ajuster l'intensité de l'atmosphère en fonction de la distance
      const minDist = state.config.minDistance;
      const maxDist = state.config.maxDistance;

      // Calculer l'intensité (plus forte quand on est proche)
      let intensity;

      if (distance <= minDist) {
        intensity = this.config.atmosphericGlowFactor * 1.5; // Plus intense quand très proche
      } else if (distance >= maxDist) {
        intensity = this.config.atmosphericGlowFactor * 0.5; // Moins intense quand loin
      } else {
        const t = (distance - minDist) / (maxDist - minDist);
        intensity = this.config.atmosphericGlowFactor * (1.5 - t);
      }

      // Mettre à jour l'intensité dans le shader
      material.uniforms.intensity.value = intensity;
    } else if (type === 'standard') {
      // Ajuster l'opacité de l'atmosphère standard en fonction de la distance
      const minDist = state.config.minDistance;
      const maxDist = state.config.maxDistance;

      // Calculer l'opacité
      let opacity;

      if (distance <= minDist) {
        opacity = 0.25; // Plus opaque quand très proche
      } else if (distance >= maxDist) {
        opacity = 0.1; // Plus transparent quand loin
      } else {
        const t = (distance - minDist) / (maxDist - minDist);
        opacity = 0.25 - (0.15 * t);
      }

      // Mettre à jour l'opacité du matériau
      material.opacity = opacity;
    }
  }

  /**
   * Met à jour l'apparence visuelle d'une planète
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} params - Paramètres de mise à jour
   */
  updatePlanet(planetId, params = {}) {
    const { cameraPosition, delta = 0.016 } = params;

    if (!cameraPosition) {
      console.warn('Position de caméra requise pour la mise à jour du rendu');
      return;
    }

    // Mettre à jour l'atténuation de taille
    this.updateSizeAttenuation(planetId, cameraPosition);

    // Mettre à jour l'atmosphère
    this.updateAtmosphere(planetId, cameraPosition);

    // Mettre à jour les effets visuels
    this.updateVisualEffects(planetId, delta);
  }

  /**
   * Met à jour toutes les planètes enregistrées
   * @param {Object} params - Paramètres de mise à jour
   */
  update(params = {}) {
    // Mettre à jour chaque planète
    for (const planetId of this.attenuationStates.keys()) {
      this.updatePlanet(planetId, params);
    }
  }

  /**
   * Détermine le rayon approximatif d'une planète
   * @param {Object} planet - Objet planète
   * @returns {number} - Rayon estimé
   */
  getPlanetRadius(planet) {
    // Essayer d'obtenir le rayon à partir des données de la planète
    if (planet.options && planet.options.radius) {
      return planet.options.radius;
    }

    // Sinon, estimer à partir de la géométrie (si disponible)
    let maxRadius = 0;

    if (planet.group) {
      planet.group.traverse(child => {
        if (child.isMesh && child.geometry) {
          if (child.geometry.boundingSphere === null) {
            child.geometry.computeBoundingSphere();
          }
          if (child.geometry.boundingSphere) {
            maxRadius = Math.max(maxRadius, child.geometry.boundingSphere.radius);
          }
        }
      });
    }

    return maxRadius > 0 ? maxRadius : 100; // Valeur par défaut
  }

  /**
   * Supprime une planète du système de rendu
   * @param {string} planetId - Identifiant unique de la planète
   */
  removePlanet(planetId) {
    // Supprimer les états d'atténuation
    this.attenuationStates.delete(planetId);

    // Supprimer l'atmosphère
    if (this.atmospheres.has(planetId)) {
      const atmosphere = this.atmospheres.get(planetId);
      if (atmosphere.mesh.parent) {
        atmosphere.mesh.parent.remove(atmosphere.mesh);
      }
      if (atmosphere.mesh.geometry) {
        atmosphere.mesh.geometry.dispose();
      }
      if (atmosphere.material) {
        atmosphere.material.dispose();
      }
      this.atmospheres.delete(planetId);
    }

    // Supprimer les effets visuels
    if (this.visualEffects.has(planetId)) {
      const effects = this.visualEffects.get(planetId);
      for (const effect of effects) {
        if (effect.mesh && effect.mesh.parent) {
          effect.mesh.parent.remove(effect.mesh);
        }
        if (effect.mesh && effect.mesh.geometry) {
          effect.mesh.geometry.dispose();
        }
        if (effect.material) {
          effect.material.dispose();
        }
        if (effect.group && effect.group.parent) {
          effect.group.parent.remove(effect.group);
        }
      }
      this.visualEffects.delete(planetId);
    }
  }

  /**
   * Nettoie toutes les ressources
   */
  dispose() {
    // Parcourir toutes les planètes et nettoyer leurs ressources
    for (const planetId of this.attenuationStates.keys()) {
      this.removePlanet(planetId);
    }

    // Vider les collections
    this.attenuationStates.clear();
    this.atmospheres.clear();
    this.visualEffects.clear();
    this.customShaders.clear();
  }
}

/**
 * Crée une instance du gestionnaire de rendu des planètes
 * @param {Object} options - Options de configuration
 * @returns {PlanetRenderer} - Instance du gestionnaire
 */
export function createPlanetRenderer(options = {}) {
  return new PlanetRenderer(options);
}
