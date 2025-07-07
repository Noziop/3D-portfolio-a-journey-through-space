import * as THREE from 'three';

/**
 * Classe de gestion des textures pour les planètes
 * Optimise le chargement des textures et leur application
 */
export class TextureManager {
  constructor() {
    // Initialiser le chargeur de textures
    this.textureLoader = new THREE.TextureLoader();

    // Cache des textures déjà chargées
    this.textureCache = {};

    // Chemins de base pour les textures
    this.basePath = '/assets/textures/planets/';

    // Définition des textures par type de planète
    this.textureDefinitions = {
      earthLike: {
        diffuse: 'earth/diffuse.jpg',
        normal: 'earth/normal.jpg',
        specular: 'earth/specular.jpg',
        clouds: 'earth/clouds.jpg',
        night: 'earth/night.jpg'
      },
      gasGiant: {
        diffuse: 'gas_giant/diffuse.jpg',
        normal: 'gas_giant/normal.jpg'
      },
      ringed: {
        diffuse: 'ringed/diffuse.jpg',
        normal: 'ringed/normal.jpg',
        rings: 'ringed/rings.png'
      },
      iceWorld: {
        diffuse: 'ice/diffuse.jpg',
        normal: 'ice/normal.jpg',
        specular: 'ice/specular.jpg'
      },
      oceanic: {
        diffuse: 'oceanic/diffuse.jpg',
        normal: 'oceanic/normal.jpg',
        specular: 'oceanic/specular.jpg'
      },
      toxicWorld: {
        diffuse: 'toxic/diffuse.jpg',
        normal: 'toxic/normal.jpg',
        emissive: 'toxic/emissive.jpg'
      }
    };

    // Textures par défaut pour les cas de fallback
    this.defaultTextures = {
      diffuse: 'default/diffuse.jpg',
      normal: 'default/normal.jpg'
    };

    // Précharger les textures de base au démarrage
    this.preloadBaseTextures();
  }

  /**
   * Précharge les textures de base
   */
  preloadBaseTextures() {
    this.loadTexture(this.defaultTextures.diffuse);
    this.loadTexture(this.defaultTextures.normal);
  }

  /**
   * Charge une texture et la met en cache
   * @param {string} path - Chemin relatif de la texture
   * @param {Function} onProgress - Callback de progression (optionnel)
   * @returns {Promise<THREE.Texture>} - La texture chargée
   */
  loadTexture(path, onProgress = null) {
    const fullPath = this.basePath + path;

    // Vérifier si la texture est déjà en cache
    if (this.textureCache[fullPath]) {
      return Promise.resolve(this.textureCache[fullPath]);
    }

    // Charger la texture
    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        fullPath,
        (texture) => {
          // Configurer la texture
          texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
          texture.anisotropy = 4;

          // Mettre en cache
          this.textureCache[fullPath] = texture;
          resolve(texture);
        },
        (progress) => {
          if (onProgress) onProgress(progress);
        },
        (error) => {
          console.error(`Erreur lors du chargement de la texture ${fullPath}:`, error);
          reject(error);
        }
      );
    });
  }

  /**
   * Récupère les textures pour un type de planète spécifique
   * @param {string} planetType - Type de planète
   * @param {Function} onProgress - Callback de progression (optionnel)
   * @returns {Promise<Object>} - Object contenant les textures
   */
  async getPlanetTextures(planetType, onProgress = null) {
    // Vérifier si le type de planète est supporté
    const textureSet = this.textureDefinitions[planetType] || this.defaultTextures;

    const textures = {};
    const promises = [];

    // Charger chaque texture du set
    for (const [key, path] of Object.entries(textureSet)) {
      const promise = this.loadTexture(path, onProgress)
        .then(texture => {
          textures[key] = texture;
        })
        .catch(error => {
          // En cas d'erreur, utiliser la texture par défaut si disponible
          if (this.defaultTextures[key]) {
            return this.loadTexture(this.defaultTextures[key])
              .then(texture => {
                textures[key] = texture;
              });
          }
        });

      promises.push(promise);
    }

    // Attendre que toutes les textures soient chargées
    await Promise.all(promises);

    return textures;
  }

  /**
   * Applique des textures à un matériau
   * @param {THREE.Material} material - Le matériau à modifier
   * @param {Object} textures - Les textures à appliquer
   * @param {Object} options - Options supplémentaires
   */
  applyTexturesToMaterial(material, textures, options = {}) {
    if (!material || !textures) return;

    // Appliquer les textures de base
    if (textures.diffuse) {
      material.map = textures.diffuse;
      material.needsUpdate = true;
    }

    if (textures.normal) {
      material.normalMap = textures.normal;
      material.normalScale = new THREE.Vector2(options.normalScale || 1, options.normalScale || 1);
      material.needsUpdate = true;
    }

    if (textures.specular) {
      material.roughnessMap = textures.specular;
      material.metalnessMap = textures.specular;
      material.needsUpdate = true;
    }

    if (textures.emissive) {
      material.emissiveMap = textures.emissive;
      material.emissive = new THREE.Color(options.emissiveColor || 0xffffff);
      material.emissiveIntensity = options.emissiveIntensity || 0.5;
      material.needsUpdate = true;
    }

    // Autres paramètres du matériau
    if (options.transparent !== undefined) {
      material.transparent = options.transparent;
    }

    if (options.opacity !== undefined) {
      material.opacity = options.opacity;
    }
  }

  /**
   * Libère les ressources des textures
   * @param {Array} textureKeys - Clés des textures à nettoyer (optionnel)
   */
  disposeTextures(textureKeys = null) {
    if (textureKeys) {
      // Disposer des textures spécifiques
      textureKeys.forEach(key => {
        if (this.textureCache[key]) {
          this.textureCache[key].dispose();
          delete this.textureCache[key];
        }
      });
    } else {
      // Disposer de toutes les textures
      Object.values(this.textureCache).forEach(texture => {
        texture.dispose();
      });
      this.textureCache = {};
    }
  }
}
