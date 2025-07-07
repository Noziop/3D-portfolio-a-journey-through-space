import * as THREE from 'three';

/**
 * Classe responsable du chargement et de la gestion des textures pour les planètes
 * Responsabilité unique : Gérer le chargement et le cache des textures
 */
export class TextureLoader {
  constructor() {
    this.loader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.loadingPromises = new Map();
  }

  // ... [code existant conservé] ...

  /**
   * Charge un cube map à partir d'un ensemble d'URLs
   * @param {Array<string>} urls - Tableau d'URLs pour les 6 faces du cube
   * @returns {Promise<THREE.CubeTexture>} - Promesse contenant la texture cube
   */
  loadCubeMap(urls) {
    if (!urls || urls.length !== 6) {
      console.error('Un cube map nécessite exactement 6 URLs');
      return Promise.reject(new Error('URLs invalides pour le cube map'));
    }

    const cacheKey = `cubemap_${urls.join('_')}`;

    // Vérifier si le cube map est déjà en cache
    if (this.textureCache.has(cacheKey)) {
      return Promise.resolve(this.textureCache.get(cacheKey));
    }

    // Vérifier si un chargement est déjà en cours
    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey);
    }

    // Créer un nouveau chargeur de cube map
    const cubeLoader = new THREE.CubeTextureLoader();

    // Lancer le chargement
    const loadPromise = new Promise((resolve, reject) => {
      cubeLoader.load(
        urls,
        (cubeTexture) => {
          this.textureCache.set(cacheKey, cubeTexture);
          this.loadingPromises.delete(cacheKey);
          resolve(cubeTexture);
        },
        undefined,
        (error) => {
          console.error('Erreur lors du chargement du cube map:', error);
          this.loadingPromises.delete(cacheKey);
          reject(error);
        }
      );
    });

    this.loadingPromises.set(cacheKey, loadPromise);
    return loadPromise;
  }

  /**
   * Charge des textures en lots avec une barre de progression
   * @param {Array<Object>} textureInfos - Tableau d'objets {url, type, options}
   * @param {Function} onProgress - Callback de progression (index, total)
   * @returns {Promise<Object>} - Promesse contenant les textures chargées
   */
  async loadBatch(textureInfos, onProgress = null) {
    const results = {};
    const total = textureInfos.length;

    for (let i = 0; i < total; i++) {
      const { url, type, options } = textureInfos[i];

      try {
        const texture = await this.load(url, options);
        results[type] = texture;

        if (onProgress) {
          onProgress(i + 1, total, type);
        }
      } catch (error) {
        console.warn(`Échec du chargement de la texture ${type} (${url}):`, error);
      }
    }

    return results;
  }

  /**
   * Génère une texture procédurale simple
   * @param {number} width - Largeur de la texture
   * @param {number} height - Hauteur de la texture
   * @param {Function} generator - Fonction qui génère les données de pixels
   * @returns {THREE.DataTexture} - Texture générée
   */
  createProceduralTexture(width = 256, height = 256, generator) {
    const size = width * height;
    const data = new Uint8Array(4 * size);

    // Remplir les données avec la fonction de génération
    for (let i = 0; i < size; i++) {
      const stride = i * 4;
      const x = i % width;
      const y = Math.floor(i / width);

      // La fonction generator doit retourner [r, g, b, a]
      const rgba = generator(x, y, width, height);

      data[stride] = rgba[0];      // r
      data[stride + 1] = rgba[1];  // g
      data[stride + 2] = rgba[2];  // b
      data[stride + 3] = rgba[3];  // a
    }

    // Créer la texture avec les données générées
    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    texture.needsUpdate = true;

    return texture;
  }

  /**
   * Crée une texture de bruit procédural (peut être utile pour les nuages, terrains, etc.)
   * @param {number} width - Largeur de la texture
   * @param {number} height - Hauteur de la texture
   * @param {Object} options - Options de génération
   * @returns {THREE.DataTexture} - Texture de bruit
   */
  createNoiseTexture(width = 256, height = 256, options = {}) {
    const { scale = 1, octaves = 1, persistence = 0.5, lacunarity = 2, seed = Math.random() * 1000 } = options;

    // Fonction simple de bruit 2D pseudo-aléatoire
    const noise2D = (nx, ny) => {
      // Hashage simple basé sur le seed
      const hash = (x, y) => {
        const h = seed + x * 374761393 + y * 668265263;
        return (h ^ (h >>> 13)) * 1274126177;
      };

      // Interpolation cubique
      const fade = t => t * t * t * (t * (t * 6 - 15) + 10);

      // Indices des 4 coins
      const ix0 = Math.floor(nx);
      const iy0 = Math.floor(ny);
      const ix1 = ix0 + 1;
      const iy1 = iy0 + 1;

      // Coordonnées normalisées dans la cellule
      const fx = nx - ix0;
      const fy = ny - iy0;

      // Interpoler les valeurs des 4 coins
      const v00 = hash(ix0, iy0) & 0xfffffff;
      const v10 = hash(ix1, iy0) & 0xfffffff;
      const v01 = hash(ix0, iy1) & 0xfffffff;
      const v11 = hash(ix1, iy1) & 0xfffffff;

      // Normaliser entre 0 et 1
      const n00 = (v00 / 0xfffffff) * 2 - 1;
      const n10 = (v10 / 0xfffffff) * 2 - 1;
      const n01 = (v01 / 0xfffffff) * 2 - 1;
      const n11 = (v11 / 0xfffffff) * 2 - 1;

      // Interpolations
      const u = fade(fx);
      const v = fade(fy);

      const nx0 = mix(n00, n10, u);
      const nx1 = mix(n01, n11, u);

      return mix(nx0, nx1, v);
    };

    // Fonction simple de mélange linéaire
    const mix = (a, b, t) => a * (1 - t) + b * t;

    // Générer la texture de bruit
    return this.createProceduralTexture(width, height, (x, y) => {
      // Normaliser les coordonnées
      const nx = x / width;
      const ny = y / height;

      // Accumuler les octaves de bruit
      let amplitude = 1;
      let frequency = scale;
      let noiseValue = 0;
      let totalAmplitude = 0;

      for (let i = 0; i < octaves; i++) {
        noiseValue += amplitude * noise2D(nx * frequency, ny * frequency);
        totalAmplitude += amplitude;
        amplitude *= persistence;
        frequency *= lacunarity;
      }

      // Normaliser la valeur finale
      noiseValue = (noiseValue / totalAmplitude) * 0.5 + 0.5;

      // Convertir en RGBA (niveau de gris)
      const value = Math.floor(noiseValue * 255);
      return [value, value, value, 255];
    });
  }

  /**
   * Génère une texture de dégradé entre deux couleurs
   * @param {THREE.Color|number} color1 - Première couleur
   * @param {THREE.Color|number} color2 - Deuxième couleur
   * @param {number} width - Largeur de la texture (par défaut 256)
   * @param {boolean} vertical - Direction du dégradé (horizontal par défaut)
   * @returns {THREE.Texture} - Texture de dégradé
   */
  createGradientTexture(color1, color2, width = 256, vertical = false) {
    const height = vertical ? width : 1;
    const width2 = vertical ? 1 : width;

    // Convertir en couleurs THREE.js
    const c1 = color1 instanceof THREE.Color ? color1 : new THREE.Color(color1);
    const c2 = color2 instanceof THREE.Color ? color2 : new THREE.Color(color2);

    return this.createProceduralTexture(width2, height, (x, y) => {
      // Calculer la position normalisée
      const t = vertical ? y / (height - 1) : x / (width2 - 1);

      // Interpoler entre les deux couleurs
      const r = Math.floor((c1.r + (c2.r - c1.r) * t) * 255);
      const g = Math.floor((c1.g + (c2.g - c1.g) * t) * 255);
      const b = Math.floor((c1.b + (c2.b - c1.b) * t) * 255);

      return [r, g, b, 255];
    });
  }

  /**
   * Précharge les textures fréquemment utilisées dans le système de planètes
   * @param {Object} config - Configuration du système de planètes
   * @returns {Promise<void>} - Promesse résolue lorsque toutes les textures sont préchargées
   */
  async preloadPlanetTextures(config) {
    const commonTextures = config?.common?.textures || {};
    const texturePromises = [];

    // Précharger les textures communes
    for (const [key, url] of Object.entries(commonTextures)) {
      if (url) {
        texturePromises.push(this.load(url));
      }
    }

    // Précharger les textures spécifiques à chaque type de planète
    if (config?.typeSpecific) {
      for (const typeConfig of Object.values(config.typeSpecific)) {
        if (typeConfig.textures) {
          for (const url of Object.values(typeConfig.textures)) {
            if (url) {
              texturePromises.push(this.load(url));
            }
          }
        }
      }
    }

    // Attendre que toutes les textures soient chargées
    await Promise.all(texturePromises);
    console.log(`Préchargement de ${texturePromises.length} textures terminé`);
  }

  /**
   * Libère toutes les textures du cache
   */
  disposeAll() {
    for (const texture of this.textureCache.values()) {
      texture.dispose();
    }
    this.textureCache.clear();
    this.loadingPromises.clear();
  }
}

// Instance singleton
export const textureLoader = new TextureLoader();
