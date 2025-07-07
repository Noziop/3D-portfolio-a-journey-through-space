import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes géantes gazeuses
 * Planètes de grandes tailles composées principalement de gaz
 */
export default class GasGiantPlanet extends Planet {
  /**
   * Crée une planète géante gazeuse
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('gasGiant', position, size);

    // Propriétés spécifiques aux géantes gazeuses
    this.hasAtmosphere = true;
    this.hasClouds = false; // Intégrés à la texture principale
    this.hasStorms = true;
    this.rotationSpeed = PlanetsConfig.typeSpecific.gasGiant.rotationSpeed.min; // Rotation rapide

    // Création du placeholder initial
    this.createPlaceholder();

    // Planifier le développement progressif
    this.scheduleDevelopment();
  }

  /**
   * Crée le placeholder initial simple
   * @override
   */
  createPlaceholder() {
    // Géométrie simple basse résolution
    const geometry = new THREE.SphereGeometry(this.size, 16, 16);

    // Couleur de base jaunâtre-orangée
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.gasGiant.colors.base[0].hue
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère simple
    this.addSimpleAtmosphere();
  }

  /**
   * Ajoute une atmosphère simplifiée
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.05,
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.COLORS.GAS_GIANT.ATMOSPHERE,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide
    });

    this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(this.atmosphere);
  }

  /**
   * Planifie le développement progressif
   * @override
   */
  scheduleDevelopment() {
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Texture de base
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Planète détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `gas-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Texture détaillée et effets
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `gas-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore la planète à une qualité moyenne
   */
  upgradeToMediumQuality() {
    // Meilleure géométrie
    const newGeometry = new THREE.SphereGeometry(this.size, 32, 32);

    // Créer une texture de base
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture de base
    this.generateSimpleGasTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;
  }

  /**
   * Améliore la planète à une qualité élevée
   */
  upgradeToHighQuality() {
    // Géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.size, 64, 64);

    // Texture détaillée
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture détaillée avec bandes et tempêtes
    this.generateDetailedGasTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Nouveau matériau avec effet lumineux
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 30,
      specular: new THREE.Color(0x777777)
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere();
  }

  /**
   * Améliore l'atmosphère de la planète
   */
  upgradeAtmosphere() {
    if (this.atmosphere) {
      // Remplacer par une atmosphère plus sophistiquée
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.05,
        32,
        32
      );

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: PlanetsConfig.COLORS.GAS_GIANT.ATMOSPHERE,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
      });

      // Libérer les ressources
      this.atmosphere.geometry.dispose();
      this.atmosphere.material.dispose();

      // Mettre à jour l'atmosphère
      this.atmosphere.geometry = atmosphereGeometry;
      this.atmosphere.material = atmosphereMaterial;
    }
  }

  /**
   * Génère une texture simple pour les géantes gazeuses
   */
  generateSimpleGasTexture(ctx, width, height) {
    // Choisir une couleur de base
    const baseColor = PlanetsConfig.typeSpecific.gasGiant.colors.base[0].hue;

    // Calculer la couleur en format RGB
    const colorObj = new THREE.Color(baseColor);
    const r = Math.floor(colorObj.r * 255);
    const g = Math.floor(colorObj.g * 255);
    const b = Math.floor(colorObj.b * 255);

    // Remplir le fond
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, 0, width, height);

    // Ajouter quelques bandes horizontales simplifiées
    for (let y = 0; y < height; y++) {
      // Position relative verticale (-1 à 1)
      const vy = (y / height) * 2 - 1;

      // Créer des bandes avec fonction sinus
      const bandIntensity = Math.sin(vy * 10) * 0.5 + 0.5;

      // Créer des variations de couleur pour les bandes
      const bandR = r + Math.floor(bandIntensity * 40 - 20);
      const bandG = g + Math.floor(bandIntensity * 30 - 15);
      const bandB = b + Math.floor(bandIntensity * 20 - 10);

      // Dessiner la ligne horizontale
      ctx.fillStyle = `rgb(${bandR}, ${bandG}, ${bandB})`;
      ctx.fillRect(0, y, width, 1);
    }
  }

  /**
   * Génère une texture détaillée pour les géantes gazeuses avec bandes et tempêtes
   */
  generateDetailedGasTexture(ctx, width, height) {
    // Couleurs de base aléatoires pour la planète gazeuse
    const hue = this.getPlanetHue(); // Couleur de base propre à cette planète
    const baseColor = `hsl(${hue}, 80%, 50%)`;

    // Remplir le fond
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, width, height);

    // Générer des bandes nuageuses détaillées
    for (let y = 0; y < height; y++) {
      // Position relative verticale (-1 à 1)
      const vy = (y / height) * 2 - 1;

      // Bandes horizontales - varient en fonction de la latitude
      let bandIntensity = Math.sin(vy * 12) * 0.5 + 0.5;

      // Ajouter du bruit pour éviter les transitions trop lisses
      bandIntensity += (this.noise2D(0, y * 0.01) * 0.3);
      bandIntensity = Math.max(0, Math.min(1, bandIntensity));

      // Variation de couleur basée sur les bandes
      const bandHue = hue + bandIntensity * 20 - 10;
      const bandSaturation = 70 + bandIntensity * 20;
      const bandLightness = 40 + bandIntensity * 20;

      for (let x = 0; x < width; x++) {
        // Ajouter des turbulences dans les bandes
        const nx = x / width * 4;

        // Plusieurs niveaux de bruit pour la turbulence
        let turbulence = this.noise2D(nx, vy * 8) * 0.5;
        turbulence += this.noise2D(nx * 2, vy * 16) * 0.25;

        // Normaliser
        turbulence = (turbulence + 0.75) * 0.5;

        // Appliquer la turbulence à l'intensité de la bande
        const finalIntensity = bandIntensity * (0.8 + turbulence * 0.4);

        // Ajuster les couleurs avec la turbulence
        const finalHue = bandHue + turbulence * 10 - 5;
        const finalSaturation = bandSaturation + turbulence * 10;
        const finalLightness = bandLightness + turbulence * 15 - 5;

        // Dessiner le pixel
        ctx.fillStyle = `hsl(${finalHue}, ${finalSaturation}%, ${finalLightness}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des tempêtes/cyclones
    this.addStorms(ctx, width, height);
  }

  /**
   * Ajoute des tempêtes et cyclones à la texture de la planète gazeuse
   */
  addStorms(ctx, width, height) {
    // Nombre de tempêtes (3-6)
    const stormCount = 3 + Math.floor(Math.random() * 4);

    for (let i = 0; i < stormCount; i++) {
      // Position aléatoire
      const x = Math.random() * width;
      // Restreindre les tempêtes aux latitudes moyennes pour plus de réalisme
      const y = Math.random() * (height * 0.6) + height * 0.2;

      // Taille aléatoire
      const size = Math.random() * 50 + 20;

      // Couleur de la tempête - variation autour du thème de la planète
      const baseHue = this.getPlanetHue();
      const hue = baseHue + (Math.random() * 40 - 20);
      const saturation = 70 + Math.random() * 20;
      const lightness = 70 + Math.random() * 20;
      const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;

      // Dessiner la tempête ovale
      ctx.save();
      ctx.translate(x, y);

      // La plupart des tempêtes sont allongées horizontalement
      ctx.scale(2 + Math.random(), 1);

      // Gradient radial pour effet de tempête
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, 'rgba(255,255,255,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Ajouter une "Grande Tache Rouge" pour certaines planètes (comme Jupiter)
    if (Math.random() < 0.7) {
      this.addGreatSpot(ctx, width, height);
    }
  }

  /**
   * Ajoute une grande tache inspirée de la Grande Tache Rouge de Jupiter
   */
  addGreatSpot(ctx, width, height) {
    // Position - généralement dans l'hémisphère sud
    const x = Math.random() * width;
    const y = height * (0.65 + Math.random() * 0.2);

    // Taille importante
    const sizeX = width * (0.1 + Math.random() * 0.15);
    const sizeY = sizeX * (0.4 + Math.random() * 0.3);

    // Couleur - souvent rougeâtre, mais peut varier
    let spotHue;
    if (Math.random() < 0.6) {
      // Rouge-orangé (comme Jupiter)
      spotHue = 0 + Math.random() * 30;
    } else {
      // Autre couleur contrastante
      spotHue = this.getPlanetHue() + 180 + Math.random() * 60 - 30;
    }

    // Saturation et luminosité
    const spotSaturation = 70 + Math.random() * 20;
    const spotLightness = 60 + Math.random() * 15;

    // Dessiner la grande tache
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI * 0.1); // Légère rotation

    // Gradient elliptique pour effet plus réaliste
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(sizeX, sizeY));
    gradient.addColorStop(0, `hsla(${spotHue}, ${spotSaturation}%, ${spotLightness}%, 0.9)`);
    gradient.addColorStop(0.7, `hsla(${spotHue}, ${spotSaturation * 0.8}%, ${spotLightness * 0.8}%, 0.5)`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = gradient;
    ctx.scale(1, sizeY / sizeX); // Oval
    ctx.beginPath();
    ctx.arc(0, 0, sizeX, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Retourne la teinte de base de cette planète
   * @returns {Number} Valeur HSL de teinte (0-360)
   */
  getPlanetHue() {
    // Utiliser l'identifiant unique pour générer une couleur constante
    const idHash = this.hashString(this.id || 'default');

    // Ceinture de couleurs jaune-orange-rouge
    return (idHash % 60) + 20;
  }

  /**
   * Fonction de hachage simple pour obtenir une valeur numérique d'une chaîne
   * @param {String} str - Chaîne à hacher
   * @returns {Number} Valeur de hachage
   */
  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash = hash & hash; // Conversion en 32bit
    }
    return Math.abs(hash);
  }

  /**
   * Fonction simplifiée pour simuler un bruit de Perlin 2D
   * Identique à celle dans EarthLikePlanet pour simplifier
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

  /**
   * Met à jour l'animation de la planète
   * @param {Number} delta - Temps écoulé depuis la dernière mise à jour
   * @override
   */
  update(delta) {
    super.update(delta);

    // Les géantes gazeuses peuvent avoir une rotation différentielle
    // Les pôles tournent à une vitesse légèrement différente de l'équateur
    // Ceci serait implémenté dans un shader avancé
  }
}
