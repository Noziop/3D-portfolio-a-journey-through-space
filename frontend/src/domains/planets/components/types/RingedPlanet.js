import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes à anneaux (comme Saturne)
 * Planètes avec un système d'anneaux complexe et distinctif
 */
export default class RingedPlanet extends Planet {
  /**
   * Crée une planète à anneaux
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('ringed', position, size);

    // Propriétés spécifiques aux planètes à anneaux
    this.hasRings = true;
    this.ringsScale = 1.8 + Math.random() * 0.5; // Échelle des anneaux (entre 1.8 et 2.3 fois la taille de la planète)
    this.ringsThickness = 0.01 + Math.random() * 0.02; // Épaisseur relative des anneaux
    this.ringsTilt = Math.random() * 0.3 + 0.1; // Inclinaison des anneaux (0.1 à 0.4 radians)
    this.rotationSpeed = PlanetsConfig.rotationDefaults.ringed;

    // Création du placeholder initial
    this.createPlaceholder();

    // Planifier le développement progressif
    this.scheduleDevelopment();
  }

  /**
   * Crée le placeholder initial pour la planète
   * @override
   */
  createPlaceholder() {
    // Géométrie simple basse résolution
    const geometry = new THREE.SphereGeometry(this.size, 16, 16);

    // Couleur de base pour une planète à anneaux (généralement des tons pastel)
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.ringed.color || 0xcccccc,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter des anneaux basiques
    this.addSimpleRings();
  }

  /**
   * Ajoute des anneaux simples pour le placeholder
   */
  addSimpleRings() {
    // Créer une géométrie d'anneau simple
    const innerRadius = this.size * 1.3;
    const outerRadius = this.size * this.ringsScale;
    const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 32, 1);

    // Matériau simple pour les anneaux
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.ringed.rings?.colorVariations?.[0]?.base || 0xccaa88 || 0xcccccc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    });

    // Créer le mesh des anneaux
    this.rings = new THREE.Mesh(ringGeometry, ringMaterial);

    // Positionner et incliner les anneaux (ils sont centrés sur la planète)
    this.rings.rotation.x = Math.PI / 2 + this.ringsTilt;

    // Ajouter les anneaux comme enfants de la planète
    this.mesh.add(this.rings);
  }

  /**
   * Planifie le développement progressif de la planète
   * @override
   */
  scheduleDevelopment() {
    // Utiliser la file d'attente pour améliorer progressivement
    const taskQueue = this.taskQueue;

    // Amélioration niveau 1: Texture de base et anneaux améliorés
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Planète déjà détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `ringed-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Texture détaillée et anneaux complexes
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Planète déjà détruite

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `ringed-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore la planète à une qualité moyenne (première étape)
   */
  upgradeToMediumQuality() {
    // Remplacer la géométrie par une version plus détaillée
    const newGeometry = new THREE.SphereGeometry(this.size, 32, 32);

    // Créer une texture de base
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture simple pour la planète
    this.generateSimplePlanetTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer les anneaux
    this.upgradeRingsToMedium();
  }

  /**
   * Améliore les anneaux à une qualité moyenne
   */
  upgradeRingsToMedium() {
    if (this.rings) {
      // Récupérer les anneaux existants
      this.mesh.remove(this.rings);
      if (this.rings.geometry) this.rings.geometry.dispose();
      if (this.rings.material) this.rings.material.dispose();

      // Créer de nouveaux anneaux plus détaillés
      const innerRadius = this.size * 1.3;
      const outerRadius = this.size * this.ringsScale;
      const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 64, 3);

      // Créer une texture pour les anneaux
      const ringCanvas = document.createElement('canvas');
      ringCanvas.width = 1024;
      ringCanvas.height = 128;
      const ringCtx = ringCanvas.getContext('2d');

      // Générer la texture des anneaux
      this.generateSimpleRingTexture(ringCtx, ringCanvas.width, ringCanvas.height);
      const ringTexture = new THREE.CanvasTexture(ringCanvas);

      // Configuration de la texture des anneaux
      ringTexture.wrapS = THREE.RepeatWrapping;
      ringTexture.repeat.set(2, 1);

      // Matériau plus sophistiqué pour les anneaux
      const ringMaterial = new THREE.MeshLambertMaterial({
        map: ringTexture,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      });

      // Créer le mesh des anneaux
      this.rings = new THREE.Mesh(ringGeometry, ringMaterial);

      // Positionner les anneaux
      this.rings.rotation.x = Math.PI / 2 + this.ringsTilt;

      // Ajouter les anneaux à la planète
      this.mesh.add(this.rings);
    }
  }

  /**
   * Améliore la planète à une qualité élevée (dernière étape)
   */
  upgradeToHighQuality() {
    // Remplacer par une géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.size, 64, 64);

    // Créer une texture détaillée
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture détaillée
    this.generateDetailedPlanetTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map pour le relief
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.3,
      specular: new THREE.Color(0x333333),
      shininess: 10
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer les anneaux à leur version finale
    this.upgradeRingsToHigh();

    // Ajouter une atmosphère légère si la planète est assez grande
    if (this.size >= PlanetsConfig.sizes.ringed.MIN * 1.5) {
      this.addSimpleAtmosphere();
    }
  }

  /**
   * Améliore les anneaux à une qualité élevée
   */
  upgradeRingsToHigh() {
    if (this.rings) {
      // Récupérer les anneaux existants
      this.mesh.remove(this.rings);
      if (this.rings.geometry) this.rings.geometry.dispose();
      if (this.rings.material) this.rings.material.dispose();

      // Créer des anneaux très détaillés avec plusieurs segments
      const innerRadius = this.size * 1.3;
      const outerRadius = this.size * this.ringsScale;
      const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 128, 8);

      // Créer une texture complexe pour les anneaux
      const ringCanvas = document.createElement('canvas');
      ringCanvas.width = 2048;
      ringCanvas.height = 256;
      const ringCtx = ringCanvas.getContext('2d');

      // Générer la texture détaillée des anneaux
      this.generateDetailedRingTexture(ringCtx, ringCanvas.width, ringCanvas.height);
      const ringTexture = new THREE.CanvasTexture(ringCanvas);

      // Configuration de la texture des anneaux
      ringTexture.wrapS = THREE.RepeatWrapping;
      ringTexture.repeat.set(3, 1);

      // Matériau sophistiqué pour les anneaux
      const ringMaterial = new THREE.MeshPhongMaterial({
        map: ringTexture,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        specular: new THREE.Color(0x444444),
        shininess: 8
      });

      // Créer le mesh des anneaux
      this.rings = new THREE.Mesh(ringGeometry, ringMaterial);

      // Positionner les anneaux
      this.rings.rotation.x = Math.PI / 2 + this.ringsTilt;

      // Ajouter une légère animation de rotation différentielle
      this.ringRotationSpeed = this.rotationSpeed * 0.7; // Les anneaux tournent légèrement plus lentement

      // Ajouter les anneaux à la planète
      this.mesh.add(this.rings);
    }
  }

  /**
   * Ajoute une atmosphère simplifiée autour de la planète
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.03,
      32,
      32
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.ringed.atmosphereParams?.color || 0xffffcc,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide
    });

    this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(this.atmosphere);
  }

  /**
   * Génère une texture simple pour l'étape intermédiaire
   */
  generateSimplePlanetTexture(ctx, width, height) {
    // Sélectionner une teinte de base pour cette planète
    const hue = this.getPlanetHue();

    // Remplir avec la couleur de base
    ctx.fillStyle = `hsl(${hue}, 60%, 50%)`;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des bandes horizontales simples (comme Jupiter mais plus subtiles)
    for (let y = 0; y < height; y++) {
      const v = y / height;
      const sinValue = Math.sin(v * 15) * 0.5 + 0.5;

      // Variation de luminosité pour créer les bandes
      const lightness = 40 + sinValue * 20;

      ctx.fillStyle = `hsla(${hue}, 60%, ${lightness}%, 0.3)`;
      ctx.fillRect(0, y, width, 1);
    }

    // Ajouter quelques taches/turbulences
    for (let i = 0; i < 8; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 20 + Math.random() * 40;

      const spotHue = hue + (Math.random() * 20 - 10);
      const spotLightness = 40 + Math.random() * 30;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `hsla(${spotHue}, 70%, ${spotLightness}%, 0.6)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour la planète
   */
  generateDetailedPlanetTexture(ctx, width, height) {
    // Teinte de base pour cette planète
    const hue = this.getPlanetHue();

    // Remplir avec la couleur de base
    ctx.fillStyle = `hsl(${hue}, 60%, 50%)`;
    ctx.fillRect(0, 0, width, height);

    // Générer des bandes horizontales avec du bruit pour plus de réalisme
    for (let y = 0; y < height; y++) {
      // Position relative (-1 à 1)
      const v = y / height * 2 - 1;

      // Bandes horizontales - variation sinusoïdale avec fréquence aléatoire
      const frequency = 10 + Math.random() * 5;
      let bandIntensity = Math.sin(v * frequency) * 0.5 + 0.5;

      // Ajouter du bruit pour éviter les transitions trop lisses
      bandIntensity += (this.noise2D(0, y * 0.01) * 0.3);
      bandIntensity = Math.max(0, Math.min(1, bandIntensity));

      // Variation de couleur basée sur les bandes
      const bandHue = hue + bandIntensity * 15 - 7.5;
      const bandSaturation = 60 + bandIntensity * 20;
      const bandLightness = 40 + bandIntensity * 25;

      for (let x = 0; x < width; x++) {
        // Ajouter des turbulences dans les bandes
        const nx = x / width * 5;

        // Plusieurs niveaux de bruit pour la turbulence
        let turbulence = this.noise2D(nx, v * 6) * 0.5;
        turbulence += this.noise2D(nx * 2, v * 12) * 0.25;

        // Normaliser
        turbulence = (turbulence + 0.75) * 0.5;

        // Appliquer la turbulence à l'intensité de la bande
        const finalIntensity = bandIntensity * (0.8 + turbulence * 0.4);

        // Ajuster les couleurs avec la turbulence
        const finalHue = bandHue + turbulence * 10 - 5;
        const finalSaturation = bandSaturation + turbulence * 10;
        const finalLightness = bandLightness + turbulence * 10 - 5;

        // Dessiner le pixel
        ctx.fillStyle = `hsl(${finalHue}, ${finalSaturation}%, ${finalLightness}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des formations nuageuses et des tourbillons
    this.addCloudFormations(ctx, width, height, hue);

    // Ajouter un léger assombrissement aux pôles
    this.addPolarDarkening(ctx, width, height);
  }

  /**
   * Ajoute des formations nuageuses et des tourbillons à la texture
   */
  addCloudFormations(ctx, width, height, baseHue) {
    // Nombre de formations (4-8)
    const formationCount = 4 + Math.floor(Math.random() * 5);

    for (let i = 0; i < formationCount; i++) {
      // Position aléatoire, éviter les pôles
      const x = Math.random() * width;
      const y = height * 0.2 + Math.random() * (height * 0.6);

      // Taille variable
      const sizeX = 30 + Math.random() * 70;
      const sizeY = sizeX * (0.5 + Math.random() * 0.5);

      // Orientation aléatoire
      const angle = Math.random() * Math.PI * 0.2 - Math.PI * 0.1;

      // Couleur de la formation - variation autour de la teinte de base
      const formationHue = baseHue + (Math.random() * 20 - 10);
      const saturation = 60 + Math.random() * 20;
      const lightness = 60 + Math.random() * 20;

      // Dessiner la formation
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      // Gradient pour effet de nuage
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(sizeX, sizeY));
      gradient.addColorStop(0, `hsla(${formationHue}, ${saturation}%, ${lightness}%, 0.7)`);
      gradient.addColorStop(0.7, `hsla(${formationHue}, ${saturation * 0.8}%, ${lightness * 0.9}%, 0.4)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.scale(1, sizeY / sizeX);
      ctx.beginPath();
      ctx.arc(0, 0, sizeX, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  /**
   * Ajoute un assombrissement aux régions polaires
   */
  addPolarDarkening(ctx, width, height) {
    // Léger gradient d'assombrissement aux pôles
    for (let y = 0; y < height; y++) {
      // Position normalisée (-1 à 1), 0 à l'équateur, ±1 aux pôles
      const v = (y / height) * 2 - 1;

      // Facteur d'assombrissement plus important près des pôles
      const darkFactor = Math.pow(Math.abs(v), 3) * 0.4;

      if (darkFactor > 0.05) {
        ctx.fillStyle = `rgba(0,0,0,${darkFactor})`;
        ctx.fillRect(0, y, width, 1);
      }
    }
  }

  /**
   * Génère une bump map pour le relief
   */
  generateBumpMap(ctx, width, height) {
    // Base grise
    ctx.fillStyle = "#777777";
    ctx.fillRect(0, 0, width, height);

    // Ajouter du bruit pour texture
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées (-0.5 à 0.5)
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Plusieurs échelles de bruit
        let val = this.noise2D(nx * 4, ny * 4) * 0.5;
        val += this.noise2D(nx * 8, ny * 8) * 0.25;
        val += this.noise2D(nx * 16, ny * 16) * 0.125;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Bandes horizontales subtiles
        const bandVal = Math.sin(ny * 30) * 0.1;
        val += bandVal;

        // Limiter entre 0 et 1
        val = Math.max(0, Math.min(1, val));

        // Convertir en niveau de gris
        const gray = Math.floor(val * 255);
        ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  /**
   * Génère une texture simple pour les anneaux
   */
  generateSimpleRingTexture(ctx, width, height) {
    // Transparence complète au début
    ctx.clearRect(0, 0, width, height);

    // Utiliser la teinte de la planète comme base
    const baseHue = this.getPlanetHue();

    // Créer des cercles concentriques
    for (let i = 0; i < width; i++) {
      // Opacité variable en fonction de la position radiale
      const pos = i / width;

      // Créer des bandes dans les anneaux avec fonction sinus
      const freq = 15 + Math.random() * 10;
      const intensity = Math.sin(pos * freq) * 0.5 + 0.5;

      // Couleur basée sur l'intensité
      const hue = baseHue + (intensity * 20 - 10);
      const saturation = 30 + intensity * 40;
      const lightness = 70 + intensity * 20;

      // Opacité variable pour créer des espaces dans les anneaux
      const opacity = intensity * 0.8;

      if (opacity > 0.05) {
        ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`;
        ctx.fillRect(i, 0, 1, height);
      }
    }
  }

  /**
   * Génère une texture détaillée pour les anneaux
   */
  generateDetailedRingTexture(ctx, width, height) {
    // Transparence complète au début
    ctx.clearRect(0, 0, width, height);

    // Utiliser la teinte de la planète comme base
    const baseHue = this.getPlanetHue();

    // Définir les zones principales des anneaux
    const ringZones = [
      { start: 0.0, end: 0.1, density: 0.2, name: "inner-gap" },
      { start: 0.1, end: 0.3, density: 0.7, name: "dense-ring-1" },
      { start: 0.3, end: 0.32, density: 0.1, name: "cassini-division" },
      { start: 0.32, end: 0.6, density: 0.8, name: "dense-ring-2" },
      { start: 0.6, end: 0.75, density: 0.6, name: "mid-ring" },
      { start: 0.75, end: 0.8, density: 0.3, name: "sparse-ring" },
      { start: 0.8, end: 0.95, density: 0.5, name: "outer-ring" },
      { start: 0.95, end: 1.0, density: 0.2, name: "outer-edge" },
    ];

    // Dessiner chaque position radiale avec variation
    for (let x = 0; x < width; x++) {
      const pos = x / width;

      // Trouver la zone de l'anneau pour cette position
      let currentZone = ringZones[0];
      for (const zone of ringZones) {
        if (pos >= zone.start && pos < zone.end) {
          currentZone = zone;
          break;
        }
      }

      // Variation au sein de la zone
      const zoneFactor = (pos - currentZone.start) / (currentZone.end - currentZone.start);

      // Bruit spécifique à cette zone
      const zoneNoise = this.noise2D(pos * 50, 0) * 0.5;

      // Opacité de base pour cette zone
      let opacity = currentZone.density;

      // Ajouter des micro-variations pour plus de réalisme
      for (let y = 0; y < height; y++) {
        // Position verticale normalisée
        const v = y / height;

        // Micro-variation basée sur le bruit de Perlin
        const noiseValue = this.noise2D(pos * 80, v * 20) * 0.5;

        // Ajuster l'opacité avec la variation
        const finalOpacity = Math.max(0, Math.min(1, opacity + noiseValue * 0.3));

        // Couleur basée sur la zone et la variation
        const hue = baseHue + (zoneNoise * 20) + (zoneFactor * 10 - 5);
        const saturation = 25 + finalOpacity * 30;
        const lightness = 75 - finalOpacity * 20;

        // Dessiner le pixel
        ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, ${finalOpacity})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des stries radiales pour plus de réalisme
    this.addRadialStreaks(ctx, width, height, baseHue);
  }

  /**
   * Ajoute des stries radiales aux anneaux
   */
  addRadialStreaks(ctx, width, height, baseHue) {
    const streakCount = 30 + Math.floor(Math.random() * 50);

    for (let i = 0; i < streakCount; i++) {
      // Position de la strie
      const startX = Math.floor(Math.random() * width * 0.8 + width * 0.2);
      const startWidth = 1 + Math.floor(Math.random() * 3);
      const length = height * (0.2 + Math.random() * 0.8);

      // Opacité variable
      const opacity = 0.1 + Math.random() * 0.2;

      // Couleur légèrement décalée
      const hue = baseHue + Math.random() * 20 - 10;
      const saturation = 20 + Math.random() * 30;
      const lightness = 60 + Math.random() * 20;

      // Dessiner la strie
      ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`;

      for (let y = 0; y < length; y++) {
        const yPos = Math.floor(Math.random() * height);
        ctx.fillRect(startX, yPos, startWidth, 1);
      }
    }
  }

  /**
   * Retourne la teinte de base de cette planète
   * @returns {Number} Valeur HSL de teinte (0-360)
   */
  getPlanetHue() {
    // Utiliser l'identifiant unique pour générer une couleur constante
    const idHash = this.hashString(this.id || 'default');

    // Utiliser une palette de couleurs pastels/saturées pour les planètes à anneaux
    // Jaune, beige, brun clair, orange pâle comme Saturne
    const basePalette = [30, 40, 50, 60];
    const baseHue = basePalette[idHash % basePalette.length];

    // Légère variation autour de la teinte de base
    return baseHue + (idHash % 10);
  }

  /**
   * Fonction de hachage simple pour obtenir une valeur numérique d'une chaîne
   * @param {String} str - Chaîne à hacher
   * @returns {Number} Valeur de hachage
   */
  hashString(str) {
    // Vérifier si str est défini, sinon utiliser une chaîne par défaut
    const safeStr = str || 'default-id-12345';
    let hash = 0;
    for (let i = 0; i < safeStr.length; i++) {
      hash = ((hash << 5) - hash) + safeStr.charCodeAt(i);
      hash = hash & hash; // Conversion en 32bit
    }
    return Math.abs(hash);
  }

  /**
   * Fonction simplifiée pour simuler un bruit de Perlin 2D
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

    // Animation de rotation différentielle des anneaux
    if (this.rings && this.ringRotationSpeed) {
      this.rings.rotation.z += this.ringRotationSpeed * delta;
    }
  }
}
