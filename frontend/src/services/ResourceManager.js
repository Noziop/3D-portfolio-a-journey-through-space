import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { UniverseConfig } from '@/config';

export class ResourceManager {
  constructor() {
    // Loaders
    this.textureLoader = new THREE.TextureLoader();
    this.gltfLoader = new GLTFLoader();

    // Cache
    this.textures = {};
    this.models = {};

    // Statistiques de chargement
    this.stats = {
      totalItems: 0,
      loadedItems: 0,
      errors: 0
    };

    // Callbacks
    this.onProgressCallbacks = [];

    // File d'attente pour limiter les chargements simultanés
    this.queue = [];
    this.activeLoads = 0;
    this.maxSimultaneousLoads = UniverseConfig.performance?.maxSimultaneousLoads || 4;

    // Indicateur de priorité
    this.highPriorityQueue = [];

    // Initialiser les textures procédurales
    this.initProceduralTextures();
  }

  // Initialiser les textures procédurales
  initProceduralTextures() {
    console.log("Création des textures procédurales...");

    // Créer des textures procédurales pour différents types de planètes
    this.createProceduralTexture('earthLike', {
      baseColor: '#2244aa',
      landColor: '#116633'
    });

    this.createProceduralTexture('gasGiant', {
      baseColor: '#d4a056',
      bandCount: 12
    });

    this.createProceduralTexture('iceWorld', {
      baseColor: '#88ccff'
    });

    this.createProceduralTexture('lavaWorld', {
      baseColor: '#dd3311',
      lavaColor: '#ff5500'
    });

    this.createProceduralTexture('desert', {
      baseColor: '#ddbb77'
    });
  }

  // Créer une texture procédurale
  createProceduralTexture(name, options = {}) {
    const size = options.size || 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Couleurs par défaut
    const baseColor = options.baseColor || '#888888';

    // Remplir avec la couleur de base
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);

    // Appliquer des motifs selon le type de planète
    switch (name) {
      case 'earthLike':
        this.generateEarthTexture(ctx, size, options);
        break;

      case 'gasGiant':
        this.generateGasGiantTexture(ctx, size, options);
        break;

      case 'iceWorld':
        this.generateIceWorldTexture(ctx, size, options);
        break;

      case 'lavaWorld':
        this.generateLavaWorldTexture(ctx, size, options);
        break;

      case 'desert':
        this.generateDesertTexture(ctx, size, options);
        break;

      default:
        // Texture générique avec du bruit pour les autres types
        this.generateNoiseTexture(ctx, size, options);
    }

    // Créer la texture Three.js
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    // Sauvegarder dans le cache
    const textureUrl = `procedural:${name}`;
    this.textures[textureUrl] = texture;

    console.log(`Texture procédurale '${name}' créée`);
    return texture;
  }

  // Générer une texture de type Terre (continents et océans)
  generateEarthTexture(ctx, size, options) {
    const landColor = options.landColor || '#116633';

    // Dessiner des continents aléatoires
    ctx.fillStyle = landColor;

    // Seed aléatoire pour générer différentes planètes à chaque fois
    const seed = options.seed || Math.random() * 10000;

    // Utiliser un générateur de bruit simplifié
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Calculer les coordonnées normalisées
        const nx = x / size * 2 - 1;
        const ny = y / size * 2 - 1;

        // Ne dessiner que sur la sphère
        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist <= 1) {
          // Coordonnées sphériques
          const u = 0.5 + Math.atan2(nx, ny) / (2 * Math.PI);
          const v = 0.5 - Math.asin(dist) / Math.PI;

          // Génération simplifiée de bruit pour les continents
          const noise = this.simpleNoise(u * 5 + seed, v * 5 + seed);

          if (noise > 0.5) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // Ajouter des nuages
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const nx = x / size * 2 - 1;
        const ny = y / size * 2 - 1;

        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist <= 1) {
          const u = 0.5 + Math.atan2(nx, ny) / (2 * Math.PI);
          const v = 0.5 - Math.asin(dist) / Math.PI;

          // Utiliser un décalage différent pour les nuages
          const noise = this.simpleNoise(u * 8 + seed + 1.5, v * 8 + seed + 2.5);

          if (noise > 0.6) {
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    }
  }

  // Générer une texture pour géant gazeux
  generateGasGiantTexture(ctx, size, options) {
    const bandCount = options.bandCount || 8;
    const bandColors = options.bandColors || [
      '#d48d33', '#c29351', '#e6b678', '#8f6c3d'
    ];

    const seed = options.seed || Math.random() * 10000;

    // Dessiner des bandes horizontales
    for (let y = 0; y < size; y++) {
      // Déterminer la bande
      const band = Math.floor((y / size) * bandCount) % bandColors.length;
      ctx.fillStyle = bandColors[band];

      // Ajouter de la variation
      for (let x = 0; x < size; x++) {
        const nx = x / size * 2 - 1;
        const ny = y / size * 2 - 1;

        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist <= 1) {
          const u = 0.5 + Math.atan2(nx, ny) / (2 * Math.PI);
          const noise = this.simpleNoise(u * 10 + seed, band * 0.5 + seed);

          if (noise > 0.3) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // Ajouter une grande tempête (comme la tache rouge de Jupiter)
    if (Math.random() > 0.5) {
      ctx.fillStyle = '#ff6600';
      const stormX = size * (0.3 + Math.random() * 0.4);
      const stormY = size * (0.3 + Math.random() * 0.4);
      const stormSize = size * 0.15;

      ctx.beginPath();
      ctx.ellipse(stormX, stormY, stormSize, stormSize * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Générer une texture pour monde glacé
  generateIceWorldTexture(ctx, size, options) {
    const crackColor = options.crackColor || '#ffffff';
    const seed = options.seed || Math.random() * 10000;

    // Dessiner des craquelures dans la glace
    ctx.fillStyle = crackColor;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = x / size * 2 - 1;
        const ny = y / size * 2 - 1;

        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist <= 1) {
          const u = 0.5 + Math.atan2(nx, ny) / (2 * Math.PI);
          const v = 0.5 - Math.asin(dist) / Math.PI;

          // Craquelures plus prononcées aux pôles
          const polarFactor = Math.abs(ny);
          const noise = this.simpleNoise(u * 8 + seed, v * 8 + seed);

          if (noise > 0.65 - polarFactor * 0.3) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // Ajouter des "lacs" gelés
    ctx.fillStyle = 'rgba(150, 200, 255, 0.7)';
    for (let i = 0; i < 5 + Math.random() * 5; i++) {
      const lakeX = Math.random() * size;
      const lakeY = Math.random() * size;
      const lakeSize = 5 + Math.random() * 15;

      ctx.beginPath();
      ctx.arc(lakeX, lakeY, lakeSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Générer une texture pour monde volcanique
  generateLavaWorldTexture(ctx, size, options) {
    const lavaColor = options.lavaColor || '#ff5500';
    const crustColor = options.crustColor || '#442211';
    const seed = options.seed || Math.random() * 10000;

    // Dessiner la croûte et la lave
    ctx.fillStyle = crustColor;
    ctx.fillRect(0, 0, size, size);

    // Dessiner des veines de lave
    ctx.fillStyle = lavaColor;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = x / size * 2 - 1;
        const ny = y / size * 2 - 1;

        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist <= 1) {
          const u = 0.5 + Math.atan2(nx, ny) / (2 * Math.PI);
          const v = 0.5 - Math.asin(dist) / Math.PI;

          const noise = this.simpleNoise(u * 5 + seed, v * 5 + seed);

          if (noise > 0.65) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // Ajouter des points chauds (éruptions)
    ctx.fillStyle = '#ffaa00';
    for (let i = 0; i < 30; i++) {
      const spotX = Math.random() * size;
      const spotY = Math.random() * size;
      const spotSize = 1 + Math.random() * 3;

      ctx.beginPath();
      ctx.arc(spotX, spotY, spotSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Générer une texture pour monde désertique
  generateDesertTexture(ctx, size, options) {
    const duneColor = options.duneColor || '#ccaa66';
    const seed = options.seed || Math.random() * 10000;

    // Dessiner des motifs de dunes
    ctx.fillStyle = duneColor;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = x / size * 2 - 1;
        const ny = y / size * 2 - 1;

        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist <= 1) {
          const u = 0.5 + Math.atan2(nx, ny) / (2 * Math.PI);
          const v = 0.5 - Math.asin(dist) / Math.PI;

          // Bruit orienté pour simuler des dunes
          const noise = this.simpleNoise(u * 6 + seed, v * 3 + seed);

          if (noise > 0.55) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // Ajouter quelques cratères
    ctx.fillStyle = '#aa9955';
    for (let i = 0; i < 10; i++) {
      const craterX = Math.random() * size;
      const craterY = Math.random() * size;
      const craterSize = 3 + Math.random() * 15;

      ctx.beginPath();
      ctx.arc(craterX, craterY, craterSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Générer une texture de bruit général
  generateNoiseTexture(ctx, size, options) {
    const noiseColor = options.noiseColor || '#aaaaaa';
    const seed = options.seed || Math.random() * 10000;

    ctx.fillStyle = noiseColor;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = x / size * 2 - 1;
        const ny = y / size * 2 - 1;

        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist <= 1) {
          const noise = this.simpleNoise(x / 20 + seed, y / 20 + seed);

          if (noise > 0.5) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }
  }

  // Générateur de bruit simplifié
  simpleNoise(x, y) {
    // Implémentation simplifiée de bruit
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    x -= Math.floor(x);
    y -= Math.floor(y);

    // Fonction de fade pour un bruit plus lisse
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

    const u = fade(x);
    const v = fade(y);

    // Valeurs de coin (simulées)
    const a = this.hashCoord(X, Y);
    const b = this.hashCoord(X + 1, Y);
    const c = this.hashCoord(X, Y + 1);
    const d = this.hashCoord(X + 1, Y + 1);

    // Interpolation bilinéaire
    const value = this.lerp(
      this.lerp(a, b, u),
      this.lerp(c, d, u),
      v
    );

    // Normaliser entre 0 et 1
    return (value + 1) / 2;
  }

  // Fonction de hachage simple pour les coordonnées
  hashCoord(x, y) {
    const h = (x * 73 + y * 149) % 100 / 50 - 1;
    return h;
  }

  // Interpolation linéaire
  lerp(a, b, t) {
    return a + t * (b - a);
  }

  // Obtenir une texture procédurale par son nom
  getProceduralTexture(name) {
    const textureUrl = `procedural:${name}`;

    // Si elle existe déjà, la renvoyer
    if (this.textures[textureUrl]) {
      return this.textures[textureUrl];
    }

    // Sinon, la créer
    return this.createProceduralTexture(name);
  }

  // S'abonner aux mises à jour de progression
  onProgress(callback) {
    if (typeof callback === 'function') {
      this.onProgressCallbacks.push(callback);
    }
    return this;
  }

  // Notifier tous les abonnés
  notifyProgress() {
    const progress = {
      loaded: this.stats.loadedItems,
      total: this.stats.totalItems,
      percentage: this.stats.totalItems ? (this.stats.loadedItems / this.stats.totalItems * 100) : 0,
      errors: this.stats.errors
    };

    this.onProgressCallbacks.forEach(callback => callback(progress));
  }

  // Traiter la file d'attente
  processQueue() {
    // D'abord traiter les éléments de haute priorité
    while (this.activeLoads < this.maxSimultaneousLoads && this.highPriorityQueue.length > 0) {
      const task = this.highPriorityQueue.shift();
      this.activeLoads++;
      task().finally(() => {
        this.activeLoads--;
        this.processQueue();
      });
    }

    // Ensuite traiter la file normale
    while (this.activeLoads < this.maxSimultaneousLoads && this.queue.length > 0) {
      const task = this.queue.shift();
      this.activeLoads++;
      task().finally(() => {
        this.activeLoads--;
        this.processQueue();
      });
    }
  }

  // Ajouter une tâche à la file d'attente
  addToQueue(task, highPriority = false) {
    if (highPriority) {
      this.highPriorityQueue.push(task);
    } else {
      this.queue.push(task);
    }
    this.processQueue();
  }

  // Charger une texture avec mise en cache et file d'attente
  loadTexture(url, options = {}, highPriority = false) {
    // Vérifier si c'est une demande de texture procédurale explicite
    if (url.startsWith('procedural:')) {
      const textureName = url.split(':')[1];
      return Promise.resolve(this.getProceduralTexture(textureName));
    }

    // Vérifier si le chemin correspond à une texture de planète
    if (url.includes('/planets/') && url.includes('.jpg')) {
      // Extraire le type de planète du nom de fichier
      let typeName = 'generic';
      if (url.includes('earth')) typeName = 'earthLike';
      else if (url.includes('gas')) typeName = 'gasGiant';
      else if (url.includes('ice')) typeName = 'iceWorld';
      else if (url.includes('lava')) typeName = 'lavaWorld';
      else if (url.includes('desert')) typeName = 'desert';

      console.log(`Remplaçant la texture ${url} par une texture procédurale de type ${typeName}`);
      return Promise.resolve(this.getProceduralTexture(typeName));
    }

    // Si déjà chargée, renvoyer depuis le cache
    if (this.textures[url]) {
      return Promise.resolve(this.textures[url]);
    }

    this.stats.totalItems++;
    this.notifyProgress();

    return new Promise((resolve, reject) => {
      const loadTask = () => {
        return new Promise((taskResolve, taskReject) => {
          this.textureLoader.load(
            url,
            (texture) => {
              // Configurer la texture
              if (options.wrapS) texture.wrapS = options.wrapS;
              if (options.wrapT) texture.wrapT = options.wrapT;
              if (options.repeat) texture.repeat.set(options.repeat.x, options.repeat.y);
              if (options.offset) texture.offset.set(options.offset.x, options.offset.y);
              if (options.anisotropy) texture.anisotropy = options.anisotropy;

              // Mettre en cache
              this.textures[url] = texture;

              // Mettre à jour les statistiques
              this.stats.loadedItems++;
              this.notifyProgress();

              resolve(texture);
              taskResolve();
            },
            (progress) => {
              // Progression optionnelle
            },
            (error) => {
              console.error(`Erreur lors du chargement de la texture: ${url}`, error);
              console.log("Création d'une texture procédurale de remplacement...");

              // Créer une texture procédurale de secours
              const fallbackTexture = this.createProceduralTexture('generic');

              // Mettre en cache
              this.textures[url] = fallbackTexture;

              // Mettre à jour les statistiques
              this.stats.errors++;
              this.stats.loadedItems++;
              this.notifyProgress();

              // Résoudre avec la texture de secours
              resolve(fallbackTexture);
              taskResolve();
            }
          );
        });
      };

      this.addToQueue(loadTask, highPriority);
    });
  }

  // Charger un modèle GLTF avec mise en cache et file d'attente
  loadModel(url, highPriority = false) {
    // Si déjà chargé, renvoyer depuis le cache
    if (this.models[url]) {
      return Promise.resolve(this.models[url]);
    }

    this.stats.totalItems++;
    this.notifyProgress();

    return new Promise((resolve, reject) => {
      const loadTask = () => {
        return new Promise((taskResolve, taskReject) => {
          this.gltfLoader.load(
            url,
            (gltf) => {
              // Optimiser le modèle (réduction mémoire)
              gltf.scene.traverse(child => {
                if (child.isMesh) {
                  // Optimiser la géométrie si possible
                  if (child.geometry) {
                    child.geometry.attributes.position.needsUpdate = false;
                    child.geometry.attributes.normal.needsUpdate = false;
                    if (child.geometry.attributes.uv) {
                      child.geometry.attributes.uv.needsUpdate = false;
                    }
                  }
                }
              });

              // Mettre en cache
              this.models[url] = gltf;

              // Mettre à jour les statistiques
              this.stats.loadedItems++;
              this.notifyProgress();

              resolve(gltf);
              taskResolve();
            },
            (progress) => {
              // Progression optionnelle
            },
            (error) => {
              console.error(`Erreur lors du chargement du modèle: ${url}`, error);
              this.stats.errors++;
              this.stats.loadedItems++;
              this.notifyProgress();
              reject(error);
              taskReject(error);
            }
          );
        });
      };

      this.addToQueue(loadTask, highPriority);
    });
  }

  // Précharger un ensemble de ressources
  preload(resources) {
    const promises = [];

    if (resources.textures) {
      resources.textures.forEach(texture => {
        const priority = texture.priority === 'high';
        promises.push(this.loadTexture(texture.url, texture.options || {}, priority));
      });
    }

    if (resources.models) {
      resources.models.forEach(model => {
        const priority = model.priority === 'high';
        promises.push(this.loadModel(model.url, priority));
      });
    }

    return Promise.all(promises);
  }

  // Libérer les ressources
  dispose() {
    // Libérer les textures
    Object.values(this.textures).forEach(texture => {
      texture.dispose();
    });
    this.textures = {};

    // Libérer les modèles (pas de méthode dispose directe dans GLTFLoader)
    // Mais on peut parcourir les meshes et libérer leurs ressources
    Object.values(this.models).forEach(gltf => {
      if (gltf.scene) {
        gltf.scene.traverse(child => {
          if (child.isMesh) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach(material => this.disposeMaterial(material));
              } else {
                this.disposeMaterial(child.material);
              }
            }
          }
        });
      }
    });
    this.models = {};

    // Réinitialiser les stats
    this.stats = {
      totalItems: 0,
      loadedItems: 0,
      errors: 0
    };

    // Vider les files d'attente
    this.queue = [];
    this.highPriorityQueue = [];
    this.activeLoads = 0;
  }

  // Méthode auxiliaire pour libérer les ressources d'un matériau
  disposeMaterial(material) {
    if (material.map) material.map.dispose();
    if (material.normalMap) material.normalMap.dispose();
    if (material.specularMap) material.specularMap.dispose();
    if (material.emissiveMap) material.emissiveMap.dispose();
    if (material.metalnessMap) material.metalnessMap.dispose();
    if (material.roughnessMap) material.roughnessMap.dispose();
    if (material.bumpMap) material.bumpMap.dispose();
    if (material.alphaMap) material.alphaMap.dispose();
    material.dispose();
  }
}

// Singleton pour usage global
export const resourceManager = new ResourceManager();
