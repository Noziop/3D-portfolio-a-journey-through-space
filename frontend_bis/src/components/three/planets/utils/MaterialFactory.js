import * as THREE from 'three';

/**
 * Factory responsable de la création de matériaux pour les planètes
 * Responsabilité unique : Créer et configurer des matériaux
 */
export class MaterialFactory {
  constructor() {
    this.shaderLibrary = new Map();
  }

  /**
   * Crée un matériau pour une planète en fonction des options
   * @param {Object} params - Paramètres du matériau
   * @returns {THREE.Material} - Le matériau créé
   */
  async createPlanetMaterial(params = {}) {
    const {
      materialType = 'standard',
      materialOptions = {},
      textures = {}
    } = params;

    // Déterminer le type de matériau à créer
    switch (materialType.toLowerCase()) {
      case 'basic':
        return this.createBasicMaterial(materialOptions, textures);
      case 'phong':
        return this.createPhongMaterial(materialOptions, textures);
      case 'physical':
        return this.createPhysicalMaterial(materialOptions, textures);
      case 'toon':
        return this.createToonMaterial(materialOptions, textures);
      case 'custom':
        return this.createCustomMaterial(materialOptions, textures);
      case 'standard':
      default:
        return this.createStandardMaterial(materialOptions, textures);
    }
  }

  /**
   * Crée un matériau standard (MeshStandardMaterial)
   * @param {Object} options - Options du matériau
   * @param {Object} textures - Textures à appliquer
   * @returns {THREE.MeshStandardMaterial} - Le matériau créé
   */
  createStandardMaterial(options = {}, textures = {}) {
    // Options par défaut
    const defaultOptions = {
      color: 0xffffff,
      roughness: 0.7,
      metalness: 0.2,
      flatShading: false
    };

    // Fusionner les options par défaut avec les options fournies
    const materialOptions = { ...defaultOptions, ...options };

    // Ajouter les textures aux options du matériau
    const combinedOptions = { ...materialOptions, ...textures };

    // Créer le matériau
    const material = new THREE.MeshStandardMaterial(combinedOptions);

    // Configurer les options avancées
    this.configureAdvancedOptions(material, options);

    return material;
  }

  /**
   * Crée un matériau basique (MeshBasicMaterial)
   * @param {Object} options - Options du matériau
   * @param {Object} textures - Textures à appliquer
   * @returns {THREE.MeshBasicMaterial} - Le matériau créé
   */
  createBasicMaterial(options = {}, textures = {}) {
    // Options par défaut
    const defaultOptions = {
      color: 0xffffff,
      flatShading: false
    };

    // Fusionner les options par défaut avec les options fournies
    const materialOptions = { ...defaultOptions, ...options };

    // Ne conserver que les textures compatibles avec le matériau basique
    const compatibleTextures = {
      map: textures.map,
      alphaMap: textures.alphaMap,
      aoMap: textures.aoMap,
      lightMap: textures.lightMap,
      specularMap: textures.specularMap
    };

    // Ajouter les textures aux options du matériau
    const combinedOptions = { ...materialOptions, ...compatibleTextures };

    // Créer le matériau
    const material = new THREE.MeshBasicMaterial(combinedOptions);

    // Configurer les options avancées
    this.configureAdvancedOptions(material, options);

    return material;
  }

  /**
   * Crée un matériau Phong (MeshPhongMaterial)
   * @param {Object} options - Options du matériau
   * @param {Object} textures - Textures à appliquer
   * @returns {THREE.MeshPhongMaterial} - Le matériau créé
   */
  createPhongMaterial(options = {}, textures = {}) {
    // Options par défaut
    const defaultOptions = {
      color: 0xffffff,
      shininess: 30,
      specular: 0x111111,
      flatShading: false
    };

    // Fusionner les options par défaut avec les options fournies
    const materialOptions = { ...defaultOptions, ...options };

    // Ajouter les textures aux options du matériau
    const combinedOptions = { ...materialOptions, ...textures };

    // Créer le matériau
    const material = new THREE.MeshPhongMaterial(combinedOptions);

    // Configurer les options avancées
    this.configureAdvancedOptions(material, options);

    return material;
  }

  /**
   * Crée un matériau Physical (MeshPhysicalMaterial)
   * @param {Object} options - Options du matériau
   * @param {Object} textures - Textures à appliquer
   * @returns {THREE.MeshPhysicalMaterial} - Le matériau créé
   */
  createPhysicalMaterial(options = {}, textures = {}) {
    // Options par défaut
    const defaultOptions = {
      color: 0xffffff,
      roughness: 0.5,
      metalness: 0.5,
      clearcoat: 0.0,
      clearcoatRoughness: 0.0,
      flatShading: false
    };

    // Fusionner les options par défaut avec les options fournies
    const materialOptions = { ...defaultOptions, ...options };

    // Ajouter les textures aux options du matériau
    const combinedOptions = { ...materialOptions, ...textures };

    // Créer le matériau
    const material = new THREE.MeshPhysicalMaterial(combinedOptions);

    // Configurer les options avancées
    this.configureAdvancedOptions(material, options);

    return material;
  }

  /**
   * Crée un matériau Toon (MeshToonMaterial)
   * @param {Object} options - Options du matériau
   * @param {Object} textures - Textures à appliquer
   * @returns {THREE.MeshToonMaterial} - Le matériau créé
   */
  createToonMaterial(options = {}, textures = {}) {
    // Options par défaut
    const defaultOptions = {
      color: 0xffffff,
      gradientMap: null
    };

    // Fusionner les options par défaut avec les options fournies
    const materialOptions = { ...defaultOptions, ...options };

    // Ajouter les textures aux options du matériau
    const combinedOptions = { ...materialOptions, ...textures };

    // Créer le matériau
    const material = new THREE.MeshToonMaterial(combinedOptions);

    // Configurer les options avancées
    this.configureAdvancedOptions(material, options);

    return material;
  }

  /**
   * Crée un matériau personnalisé avec des shaders
   * @param {Object} options - Options du matériau
   * @param {Object} textures - Textures à appliquer
   * @returns {THREE.ShaderMaterial} - Le matériau créé
   */
  createCustomMaterial(options = {}, textures = {}) {
    // Récupérer les shaders
    const vertexShader = options.vertexShader || this.getDefaultVertexShader();
    const fragmentShader = options.fragmentShader || this.getDefaultFragmentShader();

    // Définir les uniforms par défaut
    const defaultUniforms = {
      diffuseMap: { value: textures.map || null },
      normalMap: { value: textures.normalMap || null },
      roughnessMap: { value: textures.roughnessMap || null },
      metalnessMap: { value: textures.metalnessMap || null },
      diffuseColor: { value: new THREE.Color(options.color || 0xffffff) },
      roughness: { value: options.roughness || 0.5 },
      metalness: { value: options.metalness || 0.5 },
      time: { value: 0.0 }
    };

    // Fusionner avec les uniforms personnalisés
    const uniforms = { ...defaultUniforms, ...(options.uniforms || {}) };

    // Créer le matériau shader
    const material = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      transparent: options.transparent !== undefined ? options.transparent : false,
      side: options.side || THREE.FrontSide,
      flatShading: options.flatShading !== undefined ? options.flatShading : false,
      wireframe: options.wireframe !== undefined ? options.wireframe : false
    });

    return material;
  }

  /**
   * Crée un matériau d'atmosphère pour les planètes
   * @param {Object} options - Options du matériau
   * @returns {THREE.Material} - Le matériau d'atmosphère
   */
  createAtmosphereMaterial(options = {}) {
    // Options par défaut
    const defaultOptions = {
      color: 0x88ccff,
      transparent: true,
      opacity: 0.5,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    };

    // Fusionner les options par défaut avec les options fournies
    const materialOptions = { ...defaultOptions, ...options };

    // Déterminer le type de matériau à utiliser
    if (options.customShader) {
      return this.createCustomAtmosphereMaterial(materialOptions);
    } else {
      // Utiliser un matériau standard
      return new THREE.MeshPhongMaterial(materialOptions);
    }
  }

  /**
   * Crée un matériau d'atmosphère personnalisé avec des shaders
   * @param {Object} options - Options du matériau
   * @returns {THREE.ShaderMaterial} - Le matériau créé
   */
  createCustomAtmosphereMaterial(options = {}) {
    // Shaders pour l'atmosphère
    const vertexShader = options.vertexShader || `
      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = options.fragmentShader || `
      uniform vec3 glowColor;
      uniform float intensity;
      uniform float falloff;

      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        float depth = 1.0 - abs(dot(normalize(-vPosition), vNormal));
        float glow = pow(depth, falloff) * intensity;
        gl_FragColor = vec4(glowColor, glow);
      }
    `;

    // Définir les uniforms
    const uniforms = {
      glowColor: { value: new THREE.Color(options.color || 0x88ccff) },
      intensity: { value: options.intensity || 1.0 },
      falloff: { value: options.falloff || 4.0 }
    };

    // Créer le matériau shader
    return new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
  }

  /**
   * Configure les options avancées d'un matériau
   * @param {THREE.Material} material - Le matériau à configurer
   * @param {Object} options - Options avancées
   */
  configureAdvancedOptions(material, options = {}) {
    // Côté de rendu
    if (options.side) {
      material.side = options.side;
    }

    // Transparence
    if (options.transparent !== undefined) {
      material.transparent = options.transparent;
    }

    // Opacité
    if (options.opacity !== undefined) {
      material.opacity = options.opacity;
    }

    // Ombres
    if (options.shadows) {
      material.shadowSide = options.shadowSide || THREE.FrontSide;
    }

    // Wireframe
    if (options.wireframe !== undefined) {
      material.wireframe = options.wireframe;
    }

    // Flat shading
    if (options.flatShading !== undefined) {
      material.flatShading = options.flatShading;
    }

    // Mode de mélange (blending)
    if (options.blending) {
      material.blending = options.blending;
    }

    // Mise à jour avant compilation des shaders
    if (typeof options.onBeforeCompile === 'function') {
      material.onBeforeCompile = options.onBeforeCompile;
    }

    // Rendu côté vertices
    if (options.vertexColors !== undefined) {
      material.vertexColors = options.vertexColors;
    }

    // Décalage de profondeur pour éviter le z-fighting
    if (options.depthTest !== undefined) {
      material.depthTest = options.depthTest;
    }

    if (options.depthWrite !== undefined) {
      material.depthWrite = options.depthWrite;
    }

    if (options.polygonOffset !== undefined) {
      material.polygonOffset = options.polygonOffset;
      if (options.polygonOffset) {
        material.polygonOffsetFactor = options.polygonOffsetFactor || 1;
        material.polygonOffsetUnits = options.polygonOffsetUnits || 1;
      }
    }

    // Mettre à jour le matériau
    material.needsUpdate = true;
  }

  /**
   * Obtient un shader vertex par défaut
   * @returns {string} - Code du shader vertex
   */
  getDefaultVertexShader() {
    return `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
  }

  /**
   * Obtient un shader fragment par défaut
   * @returns {string} - Code du shader fragment
   */
  getDefaultFragmentShader() {
    return `
      uniform sampler2D diffuseMap;
      uniform vec3 diffuseColor;
      uniform float roughness;
      uniform float metalness;
      uniform float time;

      varying vec2 vUv;
      varying vec3 vNormal;

      void main() {
        vec4 texColor = diffuseMap ? texture2D(diffuseMap, vUv) : vec4(1.0);
        vec3 color = texColor.rgb * diffuseColor;
        gl_FragColor = vec4(color, texColor.a);
      }
    `;
  }

  /**
   * Enregistre un shader personnalisé dans la bibliothèque
   * @param {string} name - Nom du shader
   * @param {Object} shader - Objet contenant les codes vertex et fragment
   */
  registerShader(name, shader) {
    this.shaderLibrary.set(name, shader);
  }

  /**
   * Récupère un shader de la bibliothèque
   * @param {string} name - Nom du shader
   * @returns {Object|null} - Objet contenant les codes vertex et fragment, ou null si non trouvé
   */
  getShader(name) {
    return this.shaderLibrary.has(name) ? this.shaderLibrary.get(name) : null;
  }
}

// Instance singleton
export const materialFactory = new MaterialFactory();
