/**
 * Classe de base pour tous les types de planètes
 * Gère le cycle de vie et la structure commune à toutes les planètes
 */
import * as THREE from 'three';
import { PlanetsConfig } from '@planets/models/planets.config';
import TaskQueue from './TaskQueue';

export default class Planet {
  /**
   * Constructeur de base pour une planète
   * @param {String} type - Type de planète
   * @param {THREE.Vector3} position - Position dans l'espace
   * @param {Number} size - Taille de la planète
   */
  constructor(type, position, size = null) {
    this.type = type;
    this.position = position.clone();
    this.specs = PlanetsConfig.typeSpecific[type];
    this.size = size ?? PlanetFactory.getRandomSizeForType(type);

    // Propriétés de la planète
    this.rotationSpeed = 0.0005 + Math.random() * 0.002; // Vitesse de rotation aléatoire
    this.axialTilt = Math.random() * 0.4; // Inclinaison de l'axe

    // État de développement
    this.developmentStage = 'placeholder';

    // Référence à la file d'attente
    this.taskQueue = TaskQueue.getInstance();

    // Propriétés THREE.js
    this.mesh = null;
    this.childObjects = [];

    // Initialisation immédiate du placeholder
    this.createPlaceholder();
  }

  /**
   * Génère un hash simple à partir d'une chaîne
   */
  hashString(str) {
    if (!str || typeof str !== 'string') return 0;

    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  /**
   * ✅ Méthode getTaskQueue() centralisée
   * Compatible avec ton code existant qui appelle this.getTaskQueue()
   */
  getTaskQueue() {
    return this.taskQueue;
  }

  /**
   * ✅ Méthode helper pour planifier facilement des tâches
   */
  scheduleTask(taskFunction, priority, taskId) {
    return this.taskQueue.addTask(taskFunction, priority, taskId);
  }

  /**
   * ✅ Méthode helper pour planifier avec délai
   */
  scheduleDelayedTask(taskFunction, priority, taskId, delay) {
    setTimeout(() => {
      this.taskQueue.addTask(taskFunction, priority, taskId);
    }, delay);
  }

  /**
   * Crée un placeholder initial très simple pour la planète
   */
  createPlaceholder() {
    // Création d'une sphère très basique
    const resolution = { segments: 8 };
    const geometry = new THREE.SphereGeometry(this.size, resolution.segments, resolution.segments);

    // Matériau minimaliste avec la couleur de base
    const material = new THREE.MeshPhongMaterial({
      color: this.specs.baseColor,
      flatShading: true
    });

    // Créer le mesh
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Appliquer une inclinaison d'axe
    this.mesh.rotation.x = this.axialTilt;

    // État de développement
    this.developmentStage = 'placeholder';

    // Ajouter une atmosphère basique si spécifié dans les caractéristiques
    if (this.specs.features.includes('atmosphere')) {
      this.addBasicAtmosphere();
    }

    // Planifier l'amélioration géométrique
    this.scheduleBasicUpgrade();

    return this.mesh;
  }

  /**
   * Ajoute une atmosphère basique au placeholder
   */
  addBasicAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.05,
      8, 8
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: this.specs.atmosphereColor,
      transparent: true,
      opacity: this.specs.atmosphereOpacity * 0.6, // Plus légère pour le placeholder
      side: THREE.BackSide
    });

    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(atmosphere);
    this.childObjects.push(atmosphere);
  }

  /**
   * Programme l'amélioration vers le niveau basique
   */
  scheduleBasicUpgrade() {
    setTimeout(() => {
      if (!this.mesh) return; // La planète a peut-être été détruite

      this.taskQueue.addTask(
        () => this.upgradeToBasic(),
        2,
        `upgrade-to-basic-${this.type}`
      );
    }, 800);
  }

  /**
   * Améliore la planète vers le niveau basique
   */
  upgradeToBasic() {
    if (!this.mesh) return; // La planète a peut-être été détruite

    // Améliorer la géométrie
    const resolution = { segments: 16 };
    const newGeometry = new THREE.SphereGeometry(
      this.size,
      resolution.segments,
      resolution.segments
    );

    // Remplacer la géométrie
    this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Mettre à jour l'état
    this.developmentStage = 'basic';

    // Programmer la prochaine amélioration
    this.scheduleTexturedUpgrade();

    return true;
  }

  /**
   * Programme l'amélioration vers le niveau avec textures
   */
  scheduleTexturedUpgrade() {
    setTimeout(() => {
      if (!this.mesh) return; // La planète a peut-être été détruite

      this.taskQueue.addTask(
        () => this.upgradeToTextured(),
        1,
        `upgrade-to-textured-${this.type}`
      );
    }, 1500);
  }

  /**
   * Améliore la planète vers le niveau avec textures
   */
  upgradeToTextured() {
    if (!this.mesh) return; // La planète a peut-être été détruite

    // Créer une texture de qualité standard
    return this.taskQueue.addTask(() => {
      // Créer la texture
      const textureCanvas = this.createBaseTexture();
      const texture = new THREE.CanvasTexture(textureCanvas);

      // Appliquer la texture
      if (this.mesh.material) this.mesh.material.dispose();

      this.mesh.material = new THREE.MeshLambertMaterial({
        map: texture,
        shininess: 10
      });

      // Mettre à jour l'état
      this.developmentStage = 'textured';

      // Améliorer l'atmosphère si présente
      this.upgradeAtmosphere();

      // Programmer la dernière amélioration
      this.scheduleDetailedUpgrade();

      return true;
    }, 1, `create-texture-${this.type}`);
  }

  /**
   * Améliore l'atmosphère existante
   */
  upgradeAtmosphere() {
    if (!this.mesh) return;

    // Chercher l'atmosphère existante et la supprimer
    this.childObjects.forEach(child => {
      if (child.parent) child.parent.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    });

    // Vider la liste
    this.childObjects = [];

    // Créer une nouvelle atmosphère améliorée
    if (this.specs.features.includes('atmosphere')) {
      const resolution = { segments: 24 };
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.05,
        resolution.segments,
        resolution.segments
      );

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: this.specs.atmosphereColor,
        transparent: true,
        opacity: this.specs.atmosphereOpacity,
        side: THREE.BackSide,
        shininess: 15
      });

      const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
      this.mesh.add(atmosphere);
      this.childObjects.push(atmosphere);
    }
  }

  /**
   * Programme l'amélioration vers le niveau détaillé
   */
  scheduleDetailedUpgrade() {
    setTimeout(() => {
      if (!this.mesh) return; // La planète a peut-être été détruite

      this.taskQueue.addTask(
        () => this.upgradeToDetailed(),
        1,
        `upgrade-to-detailed-${this.type}`
      );
    }, 2500);
  }

  /**
   * Améliore la planète vers le niveau détaillé
   */
  upgradeToDetailed() {
    if (!this.mesh) return false;

    // Géométrie détaillée
    const resolution = { segments: 32 };
    const newGeometry = new THREE.SphereGeometry(
      this.size,
      resolution.segments,
      resolution.segments
    );

    // Remplacer la géométrie
    this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Créer une texture haute résolution
    return this.taskQueue.addTask(() => {
      const textureCanvas = this.createDetailedTexture();
      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.anisotropy = 4; // Améliorer la qualité

      // Appliquer la texture
      if (this.mesh.material) {
        this.mesh.material.map = texture;
        this.mesh.material.needsUpdate = true;
      } else {
        this.mesh.material = new THREE.MeshPhongMaterial({
          map: texture,
          shininess: 15
        });
      }

      // Ajouter des caractéristiques spéciales selon le type
      this.addSpecialFeatures();

      // Mettre à jour l'état
      this.developmentStage = 'detailed';

      return true;
    }, 1, `create-detail-${this.type}`);
  }

  /**
   * Ajoute des caractéristiques spéciales à la planète selon son type
   */
  addSpecialFeatures() {
    // Cette méthode sera surchargée par les classes dérivées
    // Implémentation par défaut pour des caractéristiques génériques

    // Ajouter une lumière ambiante pour meilleur rendu
    const light = new THREE.PointLight(0xffffff, 0.15, this.size * 8);
    this.mesh.add(light);
    this.childObjects.push(light);

    // Ajouter des anneaux si spécifié
    if (this.specs.features.includes('rings')) {
      this.addRings();
    }
  }

  /**
   * Ajoute des anneaux à la planète (pour les types qui en ont)
   */
  addRings() {
    const ringSpecs = this.specs.textureDetails.ringWidth || { inner: 1.3, outer: 2.0 };

    const ringGeometry = new THREE.RingGeometry(
      this.size * ringSpecs.inner,
      this.size * ringSpecs.outer,
      64
    );

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xccccaa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: this.specs.textureDetails.ringOpacity || 0.6
    });

    const rings = new THREE.Mesh(ringGeometry, ringMaterial);
    rings.rotation.x = Math.PI / 2;
    this.mesh.add(rings);
    this.childObjects.push(rings);
  }

  /**
   * Crée une texture de base pour la planète
   * @returns {HTMLCanvasElement} Canvas contenant la texture
   */
  createBaseTexture() {
    const resolution = { width: 256, height: 128 };
    const canvas = document.createElement('canvas');
    canvas.width = resolution.width;
    canvas.height = resolution.height;

    const ctx = canvas.getContext('2d');

    // Remplir avec la couleur de base
    ctx.fillStyle = this.specs.baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ajouter des variations de base
    this.addBasicTextureVariation(ctx, canvas.width, canvas.height);

    return canvas;
  }

  /**
   * Ajoute des variations de base à la texture
   * @param {CanvasRenderingContext2D} ctx - Contexte 2D du canvas
   * @param {Number} width - Largeur du canvas
   * @param {Number} height - Hauteur du canvas
   */
  addBasicTextureVariation(ctx, width, height) {
    // Ajouter quelques variations avec des gradients
    for (let i = 0; i < 12; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = width * (0.05 + Math.random() * 0.15);

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

      // Variation de couleur basée sur la teinte du type
      const hue = this.specs.hue + (Math.random() * 30 - 15);
      const saturation = 40 + Math.random() * 30;
      const lightness = 40 + Math.random() * 20;

      gradient.addColorStop(0, `hsla(${hue}, ${saturation}%, ${lightness}%, 0.6)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Crée une texture détaillée pour la planète
   * @returns {HTMLCanvasElement} Canvas contenant la texture
   */
  createDetailedTexture() {
    // Utiliser le canvas de base par défaut
    // Les sous-classes surchargeront cette méthode pour des textures spécifiques
    const resolution = { width: 1024, height: 512 };
    const canvas = document.createElement('canvas');
    canvas.width = resolution.width;
    canvas.height = resolution.height;

    const ctx = canvas.getContext('2d');

    // Remplir avec la couleur de base
    ctx.fillStyle = this.specs.baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ajouter des variations plus sophistiquées
    this.addDetailedTextureVariation(ctx, canvas.width, canvas.height);

    return canvas;
  }

  /**
   * Ajoute des variations détaillées à la texture
   * @param {CanvasRenderingContext2D} ctx - Contexte 2D du canvas
   * @param {Number} width - Largeur du canvas
   * @param {Number} height - Hauteur du canvas
   */
  addDetailedTextureVariation(ctx, width, height) {
    // Version plus détaillée des variations
    // Superposition de plusieurs couches de détails

    // 1. Couche de base avec beaucoup de variations subtiles
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = width * (0.02 + Math.random() * 0.08);

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

      const hue = this.specs.hue + (Math.random() * 20 - 10);
      const saturation = 40 + Math.random() * 30;
      const lightness = 40 + Math.random() * 25;

      gradient.addColorStop(0, `hsla(${hue}, ${saturation}%, ${lightness}%, 0.3)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Ajout de structures plus grandes
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = width * (0.1 + Math.random() * 0.2);

      const gradient = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);

      const hue = this.specs.hue + (Math.random() * 40 - 20);
      const saturation = 35 + Math.random() * 30;
      const lightness = 35 + Math.random() * 30;

      gradient.addColorStop(0, `hsla(${hue}, ${saturation}%, ${lightness}%, 0.5)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Ajouter du bruit pour texture
    this.addNoiseTexture(ctx, width, height, 0.05);
  }

  /**
   * Ajoute une texture de bruit pour plus de réalisme
   */
  addNoiseTexture(ctx, width, height, intensity = 0.1) {
    // Crée un canvas temporaire pour le bruit
    const noiseCanvas = document.createElement('canvas');
    noiseCanvas.width = width;
    noiseCanvas.height = height;
    const noiseCtx = noiseCanvas.getContext('2d');

    // Créer une image de bruit
    const imageData = noiseCtx.createImageData(width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const value = Math.floor(Math.random() * 255 * intensity);
      data[i] = value;     // R
      data[i + 1] = value; // G
      data[i + 2] = value; // B
      data[i + 3] = 50;    // Alpha
    }

    noiseCtx.putImageData(imageData, 0, 0);

    // Appliquer le bruit sur la texture principale
    ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(noiseCanvas, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  }

  /**
   * Mise à jour de la planète (rotation, animations, etc.)
   * @param {Number} delta - Temps écoulé depuis la dernière frame
   */
  update(delta) {
    if (!this.mesh) return;

    // Rotation autour de l'axe Y
    this.mesh.rotation.y += this.rotationSpeed * delta;

    // Les sous-classes peuvent implémenter des comportements spécifiques
  }

  /**
   * Supprime la planète et libère les ressources
   */
  dispose() {
    if (!this.mesh) return;

    // Supprimer les enfants
    this.childObjects.forEach(child => {
      if (child.parent) child.parent.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m && m.dispose());
        } else if (child.material) {
          child.material.dispose();
        }
      }
    });

    // Libérer les ressources
    if (this.mesh.geometry) this.mesh.geometry.dispose();

    if (this.mesh.material) {
      if (Array.isArray(this.mesh.material)) {
        this.mesh.material.forEach(m => m && m.dispose());
      } else {
        if (this.mesh.material.map) this.mesh.material.map.dispose();
        this.mesh.material.dispose();
      }
    }

    // Retirer de la scène
    if (this.mesh.parent) this.mesh.parent.remove(this.mesh);

    // Supprimer les références
    this.mesh = null;
    this.childObjects = [];
  }

  /**
   * Méthode utilitaire pour accéder aux propriétés de configuration de manière sécurisée
   */
  getConfigProperty(path, fallback = null) {
    try {
      const config = PlanetsConfig.typeSpecific[this.type];
      if (!config) return fallback;

      return path.split('.').reduce((obj, key) => obj?.[key], config) ?? fallback;
    } catch (error) {
      console.warn(`Erreur accès config ${this.type}.${path}:`, error);
      return fallback;
    }
  }

  /**
   * Récupère les couleurs de manière sécurisée
   */
  getColors() {
    return this.getConfigProperty('colors', {
      base: '#888888',
      atmosphere: 0xaaaaaa
    });
  }

  /**
   * Récupère les paramètres d'atmosphère
   */
  getAtmosphereParams() {
    return this.getConfigProperty('atmosphereParams', {
      color: 0xaaaaaa,
      opacity: 0.2,
      size: 1.025
    });
  }

  /**
   * Méthode hashString sécurisée
   */
  hashString(str = '') {
    if (typeof str !== 'string') str = String(str);

    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  /**
   * Récupère une taille aléatoire pour ce type de planète
   */
  getRandomSizeForType(type = this.type) {
    const sizeConfig = PlanetsConfig.sizes?.[type];

    if (!sizeConfig) {
      console.warn(`Taille non définie pour ${type}, utilisation d'earthLike`);
      const fallback = PlanetsConfig.sizes?.earthLike || { min: 18, max: 25 };
      return fallback.min + Math.random() * (fallback.max - fallback.min);
    }

    return sizeConfig.min + Math.random() * (sizeConfig.max - sizeConfig.min);
  }

  /**
   * Fonction simplifiée pour simuler un bruit de Perlin 2D
   * Identique à celle d'autres classes pour simplifier
   */
  noise2D(x, y) {
    // Approximation simple du bruit de Perlin
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);

    // Fonction de fondu
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

    const u = fade(xf);
    const v = fade(yf);

    // Hachage pour obtenir des valeurs pseudo-aléatoires
    const hash = (i) => {
      const a = i * 15731;
      const b = a + 1376312589;
      const c = b & 0x7fffffff;
      return 1.0 - (c / 1073741824.0);
    };

    const a = hash(X + Y * 57);
    const b = hash((X + 1) + Y * 57);
    const c = hash(X + (Y + 1) * 57);
    const d = hash((X + 1) + (Y + 1) * 57);

    // Interpolation pour le résultat final
    const i1 = this.lerp(a, b, u);
    const i2 = this.lerp(c, d, u);

    return this.lerp(i1, i2, v);
  }

  /**
   * Interpolation linéaire
   */
  lerp(a, b, t) {
    return a + t * (b - a);
  }
}
