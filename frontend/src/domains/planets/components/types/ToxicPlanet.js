import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes toxiques
 * Planètes avec atmosphère toxique, acide et environnement hostile
 */
export default class ToxicPlanet extends Planet {
  /**
   * Crée une planète toxique
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('toxic', position, size);

    // Propriétés spécifiques aux planètes toxiques
    this.hasAtmosphere = true;
    this.toxicityLevel = 0.7 + Math.random() * 0.3; // Niveau de toxicité (0.7-1.0)
    this.atmosphereDensity = 0.5 + Math.random() * 0.5; // Densité de l'atmosphère toxique
    this.vaporClouds = Math.random() > 0.3; // 70% de chance d'avoir des nuages de vapeur toxique
    this.rotationSpeed = PlanetsConfig.rotationDefaults.toxic;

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

    // Couleur de base toxique (vert ou jaune acide)
    const material = new THREE.MeshBasicMaterial({
      color: PlanetsConfig.typeSpecific.toxic.colors.base
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère toxique simplifiée
    this.addToxicAtmosphere();
  }

  /**
   * Ajoute une atmosphère toxique simplifiée
   */
  addToxicAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.1, // Atmosphère épaisse
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0xaaff66,
      transparent: true,
      opacity: 0.4 * this.atmosphereDensity,
      side: THREE.BackSide
    });

    this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(this.atmosphere);
  }

  /**
   * Planifie le développement progressif de la planète
   * @override
   */
  scheduleDevelopment() {
    const taskQueue = this.getTaskQueue();

    // Amélioration niveau 1: Détails de base et atmosphère plus sophistiquée
    taskQueue.addTask(() => {
      if (!this.mesh) return false;

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `toxic-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Détails avancés et effets visuels toxiques
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `toxic-upgrade-2-${this.id}`);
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

    // Générer la texture toxique de base
    this.generateSimpleToxicTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau avec un effet légèrement lumineux pour l'aspect toxique
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture,
      emissive: new THREE.Color(PlanetsConfig.typeSpecific.toxic.colors?.toxic || 0xa2ff44),
      emissiveIntensity: 0.1 * this.toxicityLevel
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère toxique
    this.upgradeToxicAtmosphere();
  }

  /**
   * Améliore l'atmosphère toxique
   */
  upgradeToxicAtmosphere() {
    if (this.atmosphere) {
      // Supprimer l'atmosphère existante
      this.mesh.remove(this.atmosphere);
      if (this.atmosphere.geometry) this.atmosphere.geometry.dispose();
      if (this.atmosphere.material) this.atmosphere.material.dispose();

      // Créer une atmosphère plus détaillée avec effet toxique
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * (1.1 + this.atmosphereDensity * 0.1),
        32,
        32
      );

      // Couleur variable selon le type de toxicité
      const atmosphereColor = this.getToxicAtmosphereColor();

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: atmosphereColor,
        transparent: true,
        opacity: 0.5 * this.atmosphereDensity,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        shininess: 5
      });

      this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
      this.mesh.add(this.atmosphere);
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

    // Générer la texture toxique détaillée
    this.generateDetailedToxicTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une texture de relief pour simuler les cratères et zones corrodées
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateToxicBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Créer une texture d'émission pour les zones radioactives/toxiques actives
    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = 1024;
    emissiveCanvas.height = 512;
    const emissiveCtx = emissiveCanvas.getContext('2d');
    this.generateToxicEmissiveMap(emissiveCtx, emissiveCanvas.width, emissiveCanvas.height);
    const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);

    // Remplacer le matériau avec des effets plus sophistiqués
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.2,
      emissiveMap: emissiveMap,
      emissive: new THREE.Color(this.getToxicGlowColor()),
      emissiveIntensity: 0.3 * this.toxicityLevel,
      specular: new THREE.Color(0x333333),
      shininess: 5
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Ajouter des nuages de vapeur toxique si nécessaire
    if (this.vaporClouds) {
      this.addToxicVaporClouds();
    }

    // Ajouter des émanations toxiques occasionnelles
    this.addToxicEmissions();
  }

  /**
   * Ajoute des nuages de vapeur toxique
   */
  addToxicVaporClouds() {
    const cloudsGeometry = new THREE.SphereGeometry(this.size * 1.12, 32, 32);

    // Créer la texture des nuages toxiques
    const cloudsCanvas = document.createElement('canvas');
    cloudsCanvas.width = 1024;
    cloudsCanvas.height = 512;
    const cloudsCtx = cloudsCanvas.getContext('2d');

    // Générer les nuages avec du bruit de Perlin
    this.generateToxicCloudsTexture(cloudsCtx, cloudsCanvas.width, cloudsCanvas.height);
    const cloudsTexture = new THREE.CanvasTexture(cloudsCanvas);

    // Créer un matériau semi-transparent pour les nuages toxiques
    const cloudsMaterial = new THREE.MeshPhongMaterial({
      map: cloudsTexture,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      depthWrite: false,
      emissive: new THREE.Color(this.getToxicGlowColor()),
      emissiveIntensity: 0.1
    });

    this.clouds = new THREE.Mesh(cloudsGeometry, cloudsMaterial);
    this.mesh.add(this.clouds);

    // Rotation spécifique pour les nuages
    this.cloudRotationSpeed = this.rotationSpeed * 0.8; // 20% plus lent que la planète
  }

  /**
   * Ajoute des émanations toxiques (particules/fumée)
   */
  addToxicEmissions() {
    // Pour les vraies particules, il faudrait utiliser un système de particules THREE.js
    // Ici, on simule avec quelques sphères brillantes qui émergent périodiquement

    // Nombre de points d'émission
    const emissionCount = 2 + Math.floor(Math.random() * 3);

    for (let i = 0; i < emissionCount; i++) {
      // Position aléatoire sur la planète
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);

      const x = this.size * Math.sin(theta) * Math.cos(phi);
      const y = this.size * Math.sin(theta) * Math.sin(phi);
      const z = this.size * Math.cos(theta);

      // Créer une petite sphère pour représenter l'émission
      const emissionGeometry = new THREE.SphereGeometry(this.size * 0.05, 8, 8);
      const emissionMaterial = new THREE.MeshBasicMaterial({
        color: this.getToxicGlowColor(),
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending
      });

      const emission = new THREE.Mesh(emissionGeometry, emissionMaterial);
      emission.position.set(x, y, z);

      // Ajouter une légère animation d'intensité
      emission.userData = {
        baseSize: this.size * 0.05,
        pulseFactor: 0.3 + Math.random() * 0.3,
        pulseSpeed: 0.5 + Math.random() * 1.0,
        pulseOffset: Math.random() * Math.PI * 2
      };

      this.mesh.add(emission);

      // Stocker dans les objets enfants pour la gestion de cycle de vie
      this.childObjects.push(emission);
    }
  }

  /**
   * Génère une texture simple pour la surface toxique
   */
  generateSimpleToxicTexture(ctx, width, height) {
    // Teinte toxique de base pour cette planète
    const toxicHue = this.getToxicHue();

    // Remplir avec la couleur de base
    ctx.fillStyle = `hsl(${toxicHue}, 70%, 40%)`;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des variations pour simuler les zones toxiques
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width;
        const ny = y / height;

        // Utiliser du bruit pour créer des variations
        const noise = this.noise2D(nx * 5, ny * 5);

        // Appliquer des variations si le bruit dépasse un certain seuil
        if (Math.abs(noise) > 0.3) {
          // Variation de couleur pour les zones toxiques
          const hueShift = noise * 20;
          const saturation = 70 + noise * 20;
          const lightness = 40 + noise * 30;

          ctx.fillStyle = `hsla(${toxicHue + hueShift}, ${saturation}%, ${lightness}%, 0.7)`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter quelques "lakes" toxiques
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 10 + Math.random() * 30;

      // Couleur du lac toxique, plus saturée et lumineuse
      const lakeHue = toxicHue + (Math.random() * 40 - 20);

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `hsla(${lakeHue}, 90%, 60%, 0.8)`);
      gradient.addColorStop(0.7, `hsla(${lakeHue}, 80%, 50%, 0.5)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour la surface toxique
   */
  generateDetailedToxicTexture(ctx, width, height) {
    // Teinte toxique de base pour cette planète
    const toxicHue = this.getToxicHue();

    // Remplir le fond avec un dégradé toxique
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, `hsl(${toxicHue - 10}, 65%, 35%)`);
    gradient.addColorStop(0.5, `hsl(${toxicHue}, 75%, 40%)`);
    gradient.addColorStop(1, `hsl(${toxicHue - 10}, 65%, 35%)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Générer la texture de surface avec plusieurs couches de détail
    this.generateToxicSurfaceDetails(ctx, width, height, toxicHue);

    // Ajouter des lacs toxiques plus détaillés
    this.addToxicLakes(ctx, width, height, toxicHue);

    // Ajouter des fractures et veines toxiques
    this.addToxicVeins(ctx, width, height, toxicHue);

    // Ajouter des zones de cristallisation toxique
    if (Math.random() > 0.5) {
      this.addToxicCrystals(ctx, width, height, toxicHue);
    }
  }

  /**
   * Génère des détails de surface pour la planète toxique
   */
  generateToxicSurfaceDetails(ctx, width, height, baseHue) {
    // Utiliser différentes échelles de bruit pour créer des détails
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width;
        const ny = y / height;

        // Combinaison de plusieurs couches de bruit à différentes échelles
        let noise1 = this.noise2D(nx * 3, ny * 3);
        let noise2 = this.noise2D(nx * 6, ny * 6) * 0.5;
        let noise3 = this.noise2D(nx * 12, ny * 12) * 0.25;
        let combinedNoise = (noise1 + noise2 + noise3) / 1.75;

        // Mapper le bruit à une variation de couleur
        const hueVariation = combinedNoise * 30;
        const saturation = 65 + combinedNoise * 30;
        const lightness = 35 + combinedNoise * 25;

        // Appliquer la couleur variée
        ctx.fillStyle = `hsl(${baseHue + hueVariation}, ${saturation}%, ${lightness}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  /**
   * Ajoute des lacs toxiques à la surface
   */
  addToxicLakes(ctx, width, height, baseHue) {
    // Nombre de lacs
    const lakeCount = 3 + Math.floor(Math.random() * 4);

    for (let i = 0; i < lakeCount; i++) {
      // Position aléatoire, éviter les pôles
      const x = Math.random() * width;
      const y = height * 0.2 + Math.random() * (height * 0.6);

      // Taille variable
      const size = 20 + Math.random() * 40;

      // Forme irrégulière avec plusieurs cercles
      const circleCount = 3 + Math.floor(Math.random() * 4);

      // Couleur du lac, plus vive et saturée
      const lakeHue = baseHue + (Math.random() * 60 - 30);
      const lakeSaturation = 85 + Math.random() * 15;
      const lakeLightness = 50 + Math.random() * 20;

      // Dessiner chaque "bulle" du lac
      for (let j = 0; j < circleCount; j++) {
        const offsetX = Math.random() * size * 0.8 - size * 0.4;
        const offsetY = Math.random() * size * 0.8 - size * 0.4;
        const radius = size * (0.5 + Math.random() * 0.5);

        // Créer un gradient pour le lac
        const gradient = ctx.createRadialGradient(
          x + offsetX, y + offsetY, 0,
          x + offsetX, y + offsetY, radius
        );

        gradient.addColorStop(0, `hsla(${lakeHue}, ${lakeSaturation}%, ${lakeLightness}%, 0.9)`);
        gradient.addColorStop(0.7, `hsla(${lakeHue}, ${lakeSaturation * 0.8}%, ${lakeLightness * 0.8}%, 0.6)`);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
        ctx.fill();

        // Ajouter un effet de brillance au centre
        const glowRadius = radius * 0.3;
        const glowGradient = ctx.createRadialGradient(
          x + offsetX, y + offsetY, 0,
          x + offsetX, y + offsetY, glowRadius
        );

        glowGradient.addColorStop(0, `hsla(${lakeHue + 20}, 100%, 70%, 0.8)`);
        glowGradient.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(x + offsetX, y + offsetY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * Ajoute des veines toxiques à la surface
   */
  addToxicVeins(ctx, width, height, baseHue) {
    // Nombre de systèmes de veines
    const veinSystems = 2 + Math.floor(Math.random() * 3);

    for (let system = 0; system < veinSystems; system++) {
      // Point de départ
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      // Couleur des veines, souvent complémentaire ou décalée
      const veinHue = (baseHue + 180) % 360; // Complémentaire
      const veinSaturation = 80 + Math.random() * 20;
      const veinLightness = 55 + Math.random() * 15;

      // Nombre de branches principales
      const branchCount = 3 + Math.floor(Math.random() * 4);

      // Créer les branches principales
      for (let branch = 0; branch < branchCount; branch++) {
        // Direction initiale aléatoire
        let angle = Math.random() * Math.PI * 2;
        let x = startX;
        let y = startY;

        // Épaisseur de la veine (diminue graduellement)
        let thickness = 2 + Math.random() * 3;

        // Longueur variable
        const length = 50 + Math.random() * 150;

        // Créer la veine segment par segment
        for (let segment = 0; segment < length; segment++) {
          // Légère variation d'angle pour créer des courbes
          angle += (Math.random() * 0.8 - 0.4);

          // Calculer le nouveau point
          const newX = x + Math.cos(angle) * 1;
          const newY = y + Math.sin(angle) * 1;

          // Vérifier si on reste dans les limites
          if (newX < 0 || newX >= width || newY < 0 || newY >= height) {
            break;
          }

          // Dessiner la veine avec une opacité variable
          const opacity = 0.6 - segment / length * 0.4;

          ctx.strokeStyle = `hsla(${veinHue}, ${veinSaturation}%, ${veinLightness}%, ${opacity})`;
          ctx.lineWidth = thickness * (1 - segment / length * 0.7);

          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(newX, newY);
          ctx.stroke();

          // Créer des sous-branches occasionnellement
          if (segment > 10 && Math.random() < 0.05) {
            // Créer une sous-branche
            let subAngle = angle + (Math.random() * Math.PI - Math.PI/2);
            let subX = newX;
            let subY = newY;
            let subThickness = ctx.lineWidth * 0.7;
            const subLength = length * 0.3 * Math.random();

            for (let subSegment = 0; subSegment < subLength; subSegment++) {
              // Légère variation d'angle
              subAngle += (Math.random() * 0.8 - 0.4);

              // Calculer le nouveau point
              const newSubX = subX + Math.cos(subAngle) * 1;
              const newSubY = subY + Math.sin(subAngle) * 1;

              // Vérifier les limites
              if (newSubX < 0 || newSubX >= width || newSubY < 0 || newSubY >= height) {
                break;
              }

              // Dessiner le segment de sous-branche
              const subOpacity = 0.5 - subSegment / subLength * 0.4;

              ctx.strokeStyle = `hsla(${veinHue+10}, ${veinSaturation}%, ${veinLightness+10}%, ${subOpacity})`;
              ctx.lineWidth = subThickness * (1 - subSegment / subLength * 0.8);

              ctx.beginPath();
              ctx.moveTo(subX, subY);
              ctx.lineTo(newSubX, newSubY);
              ctx.stroke();

              subX = newSubX;
              subY = newSubY;
              subThickness *= 0.98;
            }
          }

          x = newX;
          y = newY;
          thickness *= 0.995;
        }
      }
    }
  }

  /**
   * Ajoute des formations de cristaux toxiques
   */
  addToxicCrystals(ctx, width, height, baseHue) {
    // Nombre de zones de cristaux
    const crystalZones = 1 + Math.floor(Math.random() * 3);

    for (let zone = 0; zone < crystalZones; zone++) {
      // Centre de la zone
      const centerX = Math.random() * width;
      const centerY = Math.random() * height;

      // Rayon de la zone
      const zoneRadius = 20 + Math.random() * 40;

      // Couleur des cristaux - souvent dans des teintes brillantes et saturées
      const crystalHue = (baseHue + 120) % 360; // Décalage significatif

      // Nombre de cristaux dans cette zone
      const crystalCount = 10 + Math.floor(Math.random() * 20);

      for (let i = 0; i < crystalCount; i++) {
        // Position relative au centre de la zone
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * zoneRadius;

        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;

        // Taille du cristal
        const size = 1 + Math.random() * 5;

        // Orientation aléatoire
        const rotation = Math.random() * Math.PI;

        // Variations de couleur
        const hueVariation = Math.random() * 40 - 20;
        const saturation = 90 + Math.random() * 10;
        const lightness = 60 + Math.random() * 20;

        // Dessiner le cristal (forme de diamant simplifiée)
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        // Créer un gradient pour l'effet cristallin
        const gradient = ctx.createLinearGradient(-size, -size, size, size);
        gradient.addColorStop(0, `hsla(${crystalHue + hueVariation - 10}, ${saturation}%, ${lightness - 10}%, 0.9)`);
        gradient.addColorStop(0.5, `hsla(${crystalHue + hueVariation}, ${saturation}%, ${lightness}%, 0.9)`);
        gradient.addColorStop(1, `hsla(${crystalHue + hueVariation + 10}, ${saturation}%, ${lightness - 15}%, 0.9)`);

        ctx.fillStyle = gradient;

        // Dessiner la forme du cristal
        ctx.beginPath();
        ctx.moveTo(0, -size * 2); // Pointe supérieure
        ctx.lineTo(size, 0);      // Côté droit
        ctx.lineTo(0, size * 2);  // Pointe inférieure
        ctx.lineTo(-size, 0);     // Côté gauche
        ctx.closePath();
        ctx.fill();

        // Dessiner un petit éclat au centre
        ctx.fillStyle = `hsla(${crystalHue + hueVariation}, 100%, 90%, 0.8)`;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }
  }

  /**
   * Génère une bump map pour la texture toxique
   */
  generateToxicBumpMap(ctx, width, height) {
    // Base grise
    ctx.fillStyle = "#777777";
    ctx.fillRect(0, 0, width, height);

    // Ajouter du bruit pour texture générale
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width * 10;
        const ny = y / height * 5;

        // Plusieurs couches de bruit
        let noise1 = this.noise2D(nx, ny) * 0.5;
        let noise2 = this.noise2D(nx * 2, ny * 2) * 0.25;
        let noise3 = this.noise2D(nx * 4, ny * 4) * 0.125;

        let combinedNoise = (noise1 + noise2 + noise3) / 0.875;

        // Normaliser entre 0 et 1
        combinedNoise = (combinedNoise + 1) * 0.5;

        // Plus le relief est important, plus la bump map est claire
        const bumpValue = Math.floor(combinedNoise * 255);
        ctx.fillStyle = `rgb(${bumpValue}, ${bumpValue}, ${bumpValue})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des reliefs pour les lacs toxiques (zones de dépression)
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 20 + Math.random() * 30;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgb(50, 50, 50)'); // Plus sombre au centre (dépression)
      gradient.addColorStop(0.6, 'rgb(100, 100, 100)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ajouter du relief pour les veines (en relief positif)
    for (let i = 0; i < 3; i++) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      let x = startX;
      let y = startY;
      let angle = Math.random() * Math.PI * 2;
      let thickness = 3 + Math.random() * 2;

      // Longueur de la veine
      const length = 50 + Math.random() * 100;

      for (let segment = 0; segment < length; segment++) {
        // Variation d'angle
        angle += (Math.random() * 0.6 - 0.3);

        // Nouveau point
        const newX = x + Math.cos(angle) * 1;
        const newY = y + Math.sin(angle) * 1;

        // Vérifier les limites
        if (newX < 0 || newX >= width || newY < 0 || newY >= height) {
          break;
        }

        // Dessiner le segment en relief (plus clair = plus haut)
        ctx.strokeStyle = 'rgb(200, 200, 200)';
        ctx.lineWidth = thickness * (1 - segment / length * 0.6);

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(newX, newY);
        ctx.stroke();

        x = newX;
        y = newY;
        thickness *= 0.995;
      }
    }

    // Ajouter du relief pour les cristaux (en relief positif)
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 2 + Math.random() * A;
      const rotation = Math.random() * Math.PI;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);

      // Dessiner un cristal plus clair (en relief)
      ctx.fillStyle = 'rgb(230, 230, 230)';
      ctx.beginPath();
      ctx.moveTo(0, -size * 2);
      ctx.lineTo(size, 0);
      ctx.lineTo(0, size * 2);
      ctx.lineTo(-size, 0);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  /**
   * Génère une carte d'émission pour les zones radioactives
   */
  generateToxicEmissiveMap(ctx, width, height) {
    // Fond noir (aucune émission par défaut)
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    // Ajouter des zones d'émission pour les lacs toxiques
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 20 + Math.random() * 30;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgb(255, 255, 255)'); // Émission maximum au centre
      gradient.addColorStop(0.6, 'rgb(100, 100, 100)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ajouter de l'émission pour les veines toxiques
    for (let i = 0; i < 3; i++) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      let x = startX;
      let y = startY;
      let angle = Math.random() * Math.PI * 2;
      let thickness = 2 + Math.random() * 1.5;

      // Longueur de la veine
      const length = 50 + Math.random() * 100;

      for (let segment = 0; segment < length; segment++) {
        // Variation d'angle
        angle += (Math.random() * 0.6 - 0.3);

        // Nouveau point
        const newX = x + Math.cos(angle) * 1;
        const newY = y + Math.sin(angle) * 1;

        // Vérifier les limites
        if (newX < 0 || newX >= width || newY < 0 || newY >= height) {
          break;
        }

        // Dessiner le segment émissif (intensité variable)
        const intensity = 255 - Math.floor(segment / length * 200);
        ctx.strokeStyle = `rgb(${intensity}, ${intensity}, ${intensity})`;
        ctx.lineWidth = thickness * (1 - segment / length * 0.6);

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(newX, newY);
        ctx.stroke();

        x = newX;
        y = newY;
        thickness *= 0.995;
      }
    }

    // Ajouter de l'émission pour les cristaux
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 2 + Math.random() * 5;
      const rotation = Math.random() * Math.PI;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);

      // Intensité d'émission variable
      const intensity = 150 + Math.floor(Math.random() * 100);

      // Dessiner un cristal émissif
      ctx.fillStyle = `rgb(${intensity}, ${intensity}, ${intensity})`;
      ctx.beginPath();
      ctx.moveTo(0, -size * 2);
      ctx.lineTo(size, 0);
      ctx.lineTo(0, size * 2);
      ctx.lineTo(-size, 0);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  /**
   * Génère une texture pour les nuages toxiques
   */
  generateToxicCloudsTexture(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);

    // Teinte pour les nuages toxiques
    const cloudHue = this.getToxicHue() + (Math.random() > 0.5 ? 30 : -30);

    // Générer les nuages avec bruit de Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const nx = x / width * 4;
        const ny = y / height * 2;

        // Plusieurs octaves de bruit
        let val = this.noise2D(nx, ny) * 0.5;
        val += this.noise2D(nx * 2, ny * 2) * 0.25;
        val += this.noise2D(nx * 4, ny * 4) * 0.125;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Seuil pour déterminer la densité des nuages
        const threshold = 0.5;
        if (val > threshold) {
          // Intensité variable
          const alpha = (val - threshold) / (1 - threshold);

          // Couleur variable en fonction de la densité
          const saturation = 70 + alpha * 20;
          const lightness = 40 + alpha * 20;

          ctx.fillStyle = `hsla(${cloudHue}, ${saturation}%, ${lightness}%, ${alpha * 0.6})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter quelques nuages toxiques plus denses
    for (let i = 0; i < 3; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 30 + Math.random() * 50;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `hsla(${cloudHue}, 90%, 60%, 0.8)`);
      gradient.addColorStop(0.6, `hsla(${cloudHue}, 80%, 50%, 0.4)`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Retourne la teinte toxique de base pour cette planète
   */
  getToxicHue() {
    // Utiliser l'identifiant unique pour générer une couleur constante
    const idHash = this.hashString(this.id || 'default');

    // Palette de couleurs toxiques
    const toxicHues = [
      100, // Vert acide
      70,  // Jaune-vert toxique
      40,  // Jaune moutarde
      120, // Vert toxique
      150  // Vert-bleu toxique
    ];

    return toxicHues[idHash % toxicHues.length];
  }

  /**
   * Retourne la couleur d'atmosphère toxique pour cette planète
   */
  getToxicAtmosphereColor() {
    // Utiliser l'identifiant unique pour générer une couleur constante
    const idHash = this.hashString(this.id || 'default');

    // Palette de couleurs d'atmosphère toxique
    const atmosphereColors = [
      0x88ff00, // Vert acide
      0xccff00, // Jaune-vert toxique
      0x22dd88, // Vert-turquoise toxique
      0x88aa00, // Vert-jaune foncé
      0x44ff44  // Vert clair toxique
    ];

    return atmosphereColors[idHash % atmosphereColors.length];
  }

  /**
   * Retourne la couleur de lueur toxique pour cette planète
   */
  getToxicGlowColor() {
    // Utiliser l'identifiant unique pour générer une couleur constante
    const idHash = this.hashString(this.id || 'default');

    // Palette de couleurs de lueur toxique
    const glowColors = [
      0xccff00, // Jaune-vert toxique
      0x88ff44, // Vert clair toxique
      0x00ff88, // Vert-turquoise toxique
      0xddff00, // Jaune-vert clair
      0x66ff22  // Vert vif toxique
    ];

    return glowColors[idHash % glowColors.length];
  }

  /**
   * Fonction de hachage simple pour obtenir une valeur numérique d'une chaîne
   */
  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash = hash & hash;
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

    // Animation des nuages si présents
    if (this.clouds && this.cloudRotationSpeed) {
      this.clouds.rotation.y += this.cloudRotationSpeed * delta;
    }

    // Animation des émissions toxiques (pulsation)
    this.childObjects.forEach(child => {
      if (child.userData && child.userData.pulseFactor) {
        const pulse = Math.sin(
          performance.now() * 0.001 * child.userData.pulseSpeed +
          child.userData.pulseOffset
        ) * 0.5 + 0.5;

        // Moduler la taille
        const scale = 1 + pulse * child.userData.pulseFactor;
        child.scale.set(scale, scale, scale);

        // Moduler l'opacité
        if (child.material) {
          child.material.opacity = 0.5 + pulse * 0.5;
        }
      }
    });
  }
}
