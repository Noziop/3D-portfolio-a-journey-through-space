import * as THREE from 'three';

/**
 * Gestionnaire de textures pour le système de planètes
 * Permet de charger et mettre en cache les textures
 */
export class PlanetTextureManager {
  constructor() {
    // Loader Three.js
    this.textureLoader = new THREE.TextureLoader();

    // Cache de textures
    this.textureCache = new Map();

    // Chemin de base des textures
    this.basePath = '/assets/textures/planets/';

    // Définition des textures disponibles par type de planète
    this.textureDefinitions = {
      earthLike: {
        diffuse: 'earth/earth_diffuse.jpg',
        normal: 'earth/earth_normal.jpg',
        specular: 'earth/earth_specular.jpg',
        clouds: 'earth/earth_clouds.png',
        night: 'earth/earth_night.jpg',
        displacement: 'earth/earth_displacement.jpg'
      },
      gasGiant: {
        diffuse: 'gas_giants/gas_giant_diffuse.jpg',
        normal: 'gas_giants/gas_giant_normal.jpg',
        clouds: 'gas_giants/gas_giant_clouds.png'
      },
      ringed: {
        diffuse: 'ringed/ringed_diffuse.jpg',
        normal: 'ringed/ringed_normal.jpg',
        rings: 'ringed/planet_rings.png',
        ringsAlpha: 'ringed/planet_rings_alpha.png'
      },
      iceWorld: {
        diffuse: 'ice/ice_diffuse.jpg',
        normal: 'ice/ice_normal.jpg',
        specular: 'ice/ice_specular.jpg',
        roughness: 'ice/ice_roughness.jpg'
      },
      oceanic: {
        diffuse: 'oceanic/oceanic_diffuse.jpg',
        normal: 'oceanic/oceanic_normal.jpg',
        specular: 'oceanic/oceanic_specular.jpg',
        roughness: 'oceanic/oceanic_roughness.jpg'
      },
      toxicWorld: {
        diffuse: 'toxic/toxic_diffuse.jpg',
        normal: 'toxic/toxic_normal.jpg',
        emission: 'toxic/toxic_emission.jpg',
        clouds: 'toxic/toxic_clouds.png'
      },
      // Textures génériques pour les planètes générées procéduralement
      procedural: {
        noise: 'shared/noise.jpg',
        cloud: 'shared/cloud.jpg',
        perlin: 'shared/perlin.jpg',
        voronoi: 'shared/voronoi.jpg'
      }
    };

    // Paramètres de textures
    this.textureParams = {
      defaultAnisotropy: 4,
      defaultRepeat: new THREE.Vector2(1, 1),
      lod: {
        thresholds: [
          { distance: 5000, size: 2048 },
          { distance: 10000, size: 1024 },
          { distance: 20000, size: 512 },
          { distance: 40000, size: 256 }
        ]
      }
    };

    // Préchargement des textures communes
    this.preloadCommonTextures();
  }

  /**
   * Précharge les textures communes utilisées par plusieurs types de planètes
   */
  preloadCommonTextures() {
    // Précharger les textures procédurales partagées
    Object.keys(this.textureDefinitions.procedural).forEach(key => {
      const texturePath = this.textureDefinitions.procedural[key];
      this.loadTexture(texturePath);
    });
  }

  /**
   * Charge une texture avec le chemin spécifié
   * @param {string} texturePath - Chemin de la texture
   * @param {Object} options - Options de chargement
   * @returns {Promise<THREE.Texture>} - Promise contenant la texture
   */
  loadTexture(texturePath, options = {}) {
    const fullPath = this.basePath + texturePath;

    // Si la texture est déjà en cache, la retourner
    if (this.textureCache.has(fullPath)) {
      return Promise.resolve(this.textureCache.get(fullPath));
    }

    // Paramètres par défaut
    const defaultParams = {
      anisotropy: this.textureParams.defaultAnisotropy,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      repeat: this.textureParams.defaultRepeat.clone()
    };

    // Fusionner les options par défaut avec celles spécifiées
    const params = { ...defaultParams, ...options };

    // Charger la texture
    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        fullPath,
        (texture) => {
          // Appliquer les paramètres
          texture.anisotropy = params.anisotropy;
          texture.wrapS = params.wrapS;
          texture.wrapT = params.wrapT;
          texture.repeat.copy(params.repeat);

          // Mettre en cache la texture
          this.textureCache.set(fullPath, texture);

          resolve(texture);
        },
        undefined,
        (error) => {
          console.error(`Erreur lors du chargement de la texture ${fullPath}:`, error);
          reject(error);
        }
      );
    });
  }

  /**
   * Charge toutes les textures pour un type de planète
   * @param {string} planetType - Type de planète
   * @param {Object} options - Options de chargement
   * @returns {Promise<Object>} - Promise contenant un objet avec toutes les textures
   */
  async loadPlanetTextures(planetType, options = {}) {
    // Vérifier si le type de planète est supporté
    if (!this.textureDefinitions[planetType]) {
      console.warn(`Type de planète non supporté pour les textures: ${planetType}, utilisation des textures procédurales.`);
      planetType = 'procedural';
    }

    const textureDefinitions = this.textureDefinitions[planetType];
    const texturePromises = {};

    // Charger chaque texture définie pour ce type
    for (const [key, path] of Object.entries(textureDefinitions)) {
      texturePromises[key] = this.loadTexture(path, options);
    }

    // Attendre que toutes les textures soient chargées
    try {
      const result = {};
      for (const [key, promise] of Object.entries(texturePromises)) {
        result[key] = await promise;
      }
      return result;
    } catch (error) {
      console.error(`Erreur lors du chargement des textures pour ${planetType}:`, error);
      throw error;
    }
  }

  /**
   * Ajuste la qualité des textures en fonction de la distance
   * @param {THREE.Texture} texture - Texture à ajuster
   * @param {number} distance - Distance à la caméra
   */
  adjustTextureQuality(texture, distance) {
    if (!texture) return;

    const lod = this.textureParams.lod;

    // Trouver le niveau de détail approprié en fonction de la distance
    for (const threshold of lod.thresholds) {
      if (distance >= threshold.distance) {
        // Réduire la taille de la texture pour économiser de la mémoire
        if (texture.image && texture.image.width > threshold.size) {
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.generateMipmaps = true;
          return;
        }
      }
    }

    // Pour de courtes distances, utiliser la pleine qualité
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
  }

  /**
   * Décharge une texture du cache
   * @param {string} texturePath - Chemin de la texture
   */
  releaseTexture(texturePath) {
    const fullPath = this.basePath + texturePath;

    if (this.textureCache.has(fullPath)) {
      const texture = this.textureCache.get(fullPath);
      texture.dispose();
      this.textureCache.delete(fullPath);
    }
  }

  /**
   * Nettoie le cache de textures pour libérer de la mémoire
   */
  clearCache() {
    this.textureCache.forEach(texture => {
      texture.dispose();
    });

    this.textureCache.clear();

    // Rechargement des textures communes
    this.preloadCommonTextures();
  }
}
