import * as THREE from 'three';

/**
 * Classe responsable du rendu des atmosphères des planètes
 * Responsabilité unique : Créer et gérer les effets visuels d'atmosphère
 */
export class PlanetAtmosphere {
  /**
   * Constructeur du système d'atmosphère
   * @param {Object} options - Options de configuration de l'atmosphère
   */
  constructor(options = {}) {
    // Couleur de base de l'atmosphère
    this.color = options.color || new THREE.Color(0x88ccff);

    // Intensité de l'effet atmosphérique
    this.intensity = options.intensity || 1.0;

    // Échelle de l'atmosphère par rapport à la planète (1.0 = taille identique)
    this.scale = options.scale || 1.05;

    // Opacité de l'atmosphère
    this.opacity = options.opacity || 0.5;

    // Mode de fusion (blending) pour l'atmosphère
    this.blending = options.blending || THREE.AdditiveBlending;

    // Dépend de la profondeur pour les rendu
    this.depthWrite = options.depthWrite !== undefined ? options.depthWrite : false;

    // Type d'atmosphère: 'shader' pour shader personnalisé, 'mesh' pour mesh simple
    this.type = options.type || 'shader';

    // Collection des atmosphères créées
    this.atmospheres = new Map();
  }

  /**
   * Crée une atmosphère pour une planète
   * @param {string} planetId - Identifiant de la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {Object} options - Options spécifiques à cette atmosphère
   * @returns {THREE.Mesh} - Le mesh de l'atmosphère
   */
  createAtmosphere(planetId, planetMesh, options = {}) {
    // Si une atmosphère existe déjà pour cette planète, la supprimer
    if (this.atmospheres.has(planetId)) {
      this.removeAtmosphere(planetId);
    }

    // Fusionner les options par défaut avec les options spécifiques
    const atmosphereOptions = {
      color: options.color || this.color,
      intensity: options.intensity || this.intensity,
      scale: options.scale || this.scale,
      opacity: options.opacity || this.opacity,
      blending: options.blending || this.blending,
      depthWrite: options.depthWrite !== undefined ? options.depthWrite : this.depthWrite,
      type: options.type || this.type,
      planetRadius: options.planetRadius || planetMesh.geometry.parameters.radius || 1,
      segments: options.segments || planetMesh.geometry.parameters.widthSegments || 32
    };

    // Créer le mesh d'atmosphère selon le type
    let atmosphereMesh;

    if (atmosphereOptions.type === 'shader') {
      atmosphereMesh = this.createShaderAtmosphere(planetMesh, atmosphereOptions);
    } else {
      atmosphereMesh = this.createMeshAtmosphere(planetMesh, atmosphereOptions);
    }

    // Positionner l'atmosphère au même endroit que la planète
    atmosphereMesh.position.copy(planetMesh.position);

    // Ajouter l'atmosphère comme enfant de la planète pour qu'elle suive ses mouvements
    planetMesh.add(atmosphereMesh);

    // Stocker la référence à l'atmosphère
    this.atmospheres.set(planetId, {
      mesh: atmosphereMesh,
      options: atmosphereOptions,
      planetMesh: planetMesh
    });

    return atmosphereMesh;
  }

  /**
   * Crée une atmosphère basée sur un shader personnalisé
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {Object} options - Options de l'atmosphère
   * @returns {THREE.Mesh} - Le mesh de l'atmosphère
   */
  createShaderAtmosphere(planetMesh, options) {
    // Récupérer le rayon de la planète
    const radius = options.planetRadius;

    // Créer une sphère légèrement plus grande que la planète
    const geometry = new THREE.SphereGeometry(
      radius * options.scale,
      options.segments,
      options.segments
    );

    // Vertex shader pour l'atmosphère
    const vertexShader = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec2 vUv;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    // Fragment shader pour l'atmosphère
    const fragmentShader = `
      uniform vec3 glowColor;
      uniform float intensity;
      uniform sampler2D cloudTexture;
      uniform bool hasCloudTexture;

      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec2 vUv;

      void main() {
        // Calculer l'intensité du glow basée sur l'angle de vue
        float viewAngle = dot(normalize(-vPosition), vNormal);
        float glow = pow(1.0 - abs(viewAngle), 2.0) * intensity;

        // Base color
        vec4 color = vec4(glowColor, glow);

        // Ajouter texture de nuage si disponible
        if (hasCloudTexture) {
          vec4 cloudColor = texture2D(cloudTexture, vUv);
          color = mix(color, cloudColor, cloudColor.a * 0.5);
        }

        gl_FragColor = color;
      }
    `;

    // Uniforms pour le shader
    const uniforms = {
      glowColor: { value: options.color instanceof THREE.Color ? options.color : new THREE.Color(options.color) },
      intensity: { value: options.intensity },
      cloudTexture: { value: options.cloudTexture || null },
      hasCloudTexture: { value: options.cloudTexture ? true : false }
    };

    // Créer le matériau avec les shaders
    const material = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      side: THREE.BackSide,
      blending: options.blending,
      transparent: true,
      depthWrite: options.depthWrite
    });

    // Créer le mesh avec la géométrie et le matériau
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `atmosphere_${planetMesh.uuid}`;

    return mesh;
  }

  /**
   * Crée une atmosphère basée sur un mesh simple
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {Object} options - Options de l'atmosphère
   * @returns {THREE.Mesh} - Le mesh de l'atmosphère
   */
  createMeshAtmosphere(planetMesh, options) {
    // Récupérer le rayon de la planète
    const radius = options.planetRadius;

    // Créer une sphère légèrement plus grande que la planète
    const geometry = new THREE.SphereGeometry(
      radius * options.scale,
      options.segments,
      options.segments
    );

    // Créer le matériau pour l'atmosphère
    const material = new THREE.MeshPhongMaterial({
      color: options.color instanceof THREE.Color ? options.color : new THREE.Color(options.color),
      side: THREE.BackSide,
      blending: options.blending,
      transparent: true,
      opacity: options.opacity,
      depthWrite: options.depthWrite,
      emissive: options.color instanceof THREE.Color ? options.color : new THREE.Color(options.color),
      emissiveIntensity: options.intensity * 0.5
    });

    // Si une texture de nuages est fournie, l'appliquer
    if (options.cloudTexture) {
      material.map = options.cloudTexture;
    }

    // Créer le mesh avec la géométrie et le matériau
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `atmosphere_${planetMesh.uuid}`;

    return mesh;
  }

  /**
   * Met à jour une atmosphère existante
   * @param {string} planetId - Identifiant de la planète
   * @param {Object} options - Nouvelles options
   */
  updateAtmosphere(planetId, options = {}) {
    const atmosphere = this.atmospheres.get(planetId);

    if (!atmosphere) {
      console.warn(`Atmosphère non trouvée pour la planète ${planetId}`);
      return;
    }

    // Fusionner les options existantes avec les nouvelles
    const newOptions = { ...atmosphere.options, ...options };

    // Mettre à jour selon le type d'atmosphère
    if (atmosphere.mesh.material.type === 'ShaderMaterial') {
      // Mise à jour des uniforms du shader
      if (options.color) {
        atmosphere.mesh.material.uniforms.glowColor.value =
          options.color instanceof THREE.Color ? options.color : new THREE.Color(options.color);
      }

      if (options.intensity !== undefined) {
        atmosphere.mesh.material.uniforms.intensity.value = options.intensity;
      }

      if (options.cloudTexture) {
        atmosphere.mesh.material.uniforms.cloudTexture.value = options.cloudTexture;
        atmosphere.mesh.material.uniforms.hasCloudTexture.value = true;
      }
    } else {
      // Mise à jour du matériau standard
      if (options.color) {
        atmosphere.mesh.material.color.set(options.color);
        atmosphere.mesh.material.emissive.set(options.color);
      }

      if (options.opacity !== undefined) {
        atmosphere.mesh.material.opacity = options.opacity;
      }

      if (options.intensity !== undefined) {
        atmosphere.mesh.material.emissiveIntensity = options.intensity * 0.5;
      }

      if (options.cloudTexture) {
        atmosphere.mesh.material.map = options.cloudTexture;
        atmosphere.mesh.material.needsUpdate = true;
      }
    }

    // Si l'échelle a changé, recréer l'atmosphère
    if (options.scale !== undefined && options.scale !== atmosphere.options.scale) {
      this.createAtmosphere(planetId, atmosphere.planetMesh, newOptions);
      return;
    }

    // Mettre à jour les options stockées
    atmosphere.options = newOptions;
  }

  /**
   * Supprime l'atmosphère d'une planète
   * @param {string} planetId - Identifiant de la planète
   */
  removeAtmosphere(planetId) {
    const atmosphere = this.atmospheres.get(planetId);

    if (!atmosphere) {
      return;
    }

    // Supprimer le mesh de la scène
    if (atmosphere.mesh.parent) {
      atmosphere.mesh.parent.remove(atmosphere.mesh);
    }

    // Nettoyer les ressources
    if (atmosphere.mesh.geometry) {
      atmosphere.mesh.geometry.dispose();
    }

    if (atmosphere.mesh.material) {
      atmosphere.mesh.material.dispose();
    }

    // Supprimer de la collection
    this.atmospheres.delete(planetId);
  }

  /**
   * Anime les atmosphères (nuages, scintillement, etc.)
   * @param {number} deltaTime - Temps écoulé depuis la dernière mise à jour
   */
  update(deltaTime) {
    for (const [planetId, atmosphere] of this.atmospheres.entries()) {
      // Animer seulement si le matériau est un ShaderMaterial
      if (atmosphere.mesh.material.type === 'ShaderMaterial') {
        // Le paramètre temps peut être utilisé pour animer les nuages
        if (atmosphere.mesh.material.uniforms.time) {
          atmosphere.mesh.material.uniforms.time.value += deltaTime;
        }
      }

      // Faire tourner légèrement l'atmosphère si elle a des nuages
      if (atmosphere.options.cloudRotationSpeed) {
        atmosphere.mesh.rotation.y += deltaTime * atmosphere.options.cloudRotationSpeed;
      }
    }
  }

  /**
   * Configure une atmosphère pour une planète de type "Earth-like"
   * @param {string} planetId - Identifiant de la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {Object} options - Options spécifiques
   * @returns {THREE.Mesh} - Le mesh de l'atmosphère
   */
  createEarthLikeAtmosphere(planetId, planetMesh, options = {}) {
    const earthOptions = {
      color: new THREE.Color(0x8cb3ff),
      intensity: 0.8,
      scale: 1.025,
      opacity: 0.6,
      type: 'shader',
      cloudRotationSpeed: 0.00005,
      ...options
    };

    return this.createAtmosphere(planetId, planetMesh, earthOptions);
  }

  /**
   * Configure une atmosphère pour une planète de type "Gas Giant"
   * @param {string} planetId - Identifiant de la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {Object} options - Options spécifiques
   * @returns {THREE.Mesh} - Le mesh de l'atmosphère
   */
  createGasGiantAtmosphere(planetId, planetMesh, options = {}) {
    const gasGiantOptions = {
      color: new THREE.Color(0xffaa22),
      intensity: 1.2,
      scale: 1.1,
      opacity: 0.7,
      type: 'shader',
      cloudRotationSpeed: 0.0001,
      ...options
    };

    return this.createAtmosphere(planetId, planetMesh, gasGiantOptions);
  }

  /**
   * Configure une atmosphère pour une planète de type "Ice"
   * @param {string} planetId - Identifiant de la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {Object} options - Options spécifiques
   * @returns {THREE.Mesh} - Le mesh de l'atmosphère
   */
  createIceAtmosphere(planetId, planetMesh, options = {}) {
    const iceOptions = {
      color: new THREE.Color(0xaaddff),
      intensity: 0.6,
      scale: 1.02,
      opacity: 0.4,
      type: 'shader',
      ...options
    };

    return this.createAtmosphere(planetId, planetMesh, iceOptions);
  }

  /**
   * Configure une atmosphère pour une planète de type "Lava"
   * @param {string} planetId - Identifiant de la planète
   * @param {THREE.Mesh} planetMesh - Mesh de la planète
   * @param {Object} options - Options spécifiques
   * @returns {THREE.Mesh} - Le mesh de l'atmosphère
   */
  createLavaAtmosphere(planetId, planetMesh, options = {}) {
    const lavaOptions = {
      color: new THREE.Color(0xff3300),
      intensity: 1.5,
      scale: 1.04,
      opacity: 0.5,
      type: 'shader',
      ...options
    };

    return this.createAtmosphere(planetId, planetMesh, lavaOptions);
  }

  /**
   * Applique un effet de scintillement à l'atmosphère
   * @param {string} planetId - Identifiant de la planète
   * @param {Object} options - Options de scintillement
   */
  applyTwinkleEffect(planetId, options = {}) {
    const atmosphere = this.atmospheres.get(planetId);

    if (!atmosphere) {
      console.warn(`Atmosphère non trouvée pour la planète ${planetId}`);
      return;
    }

    const twinkleOptions = {
      frequency: options.frequency || 0.5,
      amplitude: options.amplitude || 0.2,
      speed: options.speed || 1.0
    };

    // Stocker les options de scintillement
    atmosphere.options.twinkle = twinkleOptions;

    // Ajouter un gestionnaire d'animation pour le scintillement
    const animate = (time) => {
      const opacity = atmosphere.options.opacity *
        (1 + twinkleOptions.amplitude *
         Math.sin(time * 0.001 * twinkleOptions.frequency * twinkleOptions.speed));

      if (atmosphere.mesh.material.type === 'ShaderMaterial') {
        // Pour les shaders, moduler l'intensité
        atmosphere.mesh.material.uniforms.intensity.value =
          atmosphere.options.intensity *
          (1 + twinkleOptions.amplitude *
           Math.sin(time * 0.001 * twinkleOptions.frequency * twinkleOptions.speed));
      } else {
        // Pour les matériaux standard, moduler l'opacité
        atmosphere.mesh.material.opacity = opacity;
      }

      atmosphere.twinkleAnimationId = requestAnimationFrame(animate);
    };

    // Démarrer l'animation
    atmosphere.twinkleAnimationId = requestAnimationFrame(animate);
  }

  /**
   * Arrête l'effet de scintillement
   * @param {string} planetId - Identifiant de la planète
   */
  stopTwinkleEffect(planetId) {
    const atmosphere = this.atmospheres.get(planetId);

    if (!atmosphere || !atmosphere.twinkleAnimationId) {
      return;
    }

    // Arrêter l'animation
    cancelAnimationFrame(atmosphere.twinkleAnimationId);
    atmosphere.twinkleAnimationId = null;

    // Restaurer les valeurs d'origine
    if (atmosphere.mesh.material.type === 'ShaderMaterial') {
      atmosphere.mesh.material.uniforms.intensity.value = atmosphere.options.intensity;
    } else {
      atmosphere.mesh.material.opacity = atmosphere.options.opacity;
    }
  }

  /**
   * Nettoie toutes les ressources
   */
  dispose() {
    // Supprimer toutes les atmosphères
    for (const planetId of this.atmospheres.keys()) {
      this.removeAtmosphere(planetId);
    }

    this.atmospheres.clear();
  }
}

/**
 * Crée une instance du système d'atmosphère
 * @param {Object} options - Options de configuration
 * @returns {PlanetAtmosphere} - Instance du système
 */
export function createPlanetAtmosphere(options = {}) {
  return new PlanetAtmosphere(options);
}
