import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes océaniques
 * Planètes majoritairement couvertes d'eau ou d'océans liquides
 */
export default class OceanicPlanet extends Planet {
  /**
   * Crée une planète océanique
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('oceanic', position, size);

    // Propriétés spécifiques aux planètes océaniques
    this.waterCoverage = 0.7 + Math.random() * 0.3; // Entre 70% et 100% de couverture d'eau
    this.hasIslands = Math.random() > 0.3; // 70% de chance d'avoir des îles
    this.atmosphereDensity = 0.4 + Math.random() * 0.6; // Densité de l'atmosphère
    this.waterColor = this.getRandomWaterColor();
    this.rotationSpeed = PlanetsConfig.rotationDefaults.oceanic;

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

    // Couleur de base océanique
    const material = new THREE.MeshBasicMaterial({
      color: this.waterColor
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère simplifiée
    this.addSimpleAtmosphere();
  }

  /**
   * Ajoute une atmosphère simplifiée
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.05, // Atmosphère fine
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0xaaddff,
      transparent: true,
      opacity: 0.3 * this.atmosphereDensity,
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
      // Utiliser la file d'attente pour améliorer progressivement
      const taskQueue = this.taskQueue;

      // Amélioration niveau 1: Planètes avec textures de base
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Système déjà détruit

        this.upgradeToMediumQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `binary-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Océans détaillés, îles, vagues et réflexions
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false;

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `oceanic-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore la planète à une qualité moyenne (première étape)
   */
  upgradeToMediumQuality() {
    // Remplacer la géométrie par une version plus détaillée
    const newGeometry = new THREE.SphereGeometry(this.size, 32, 32);

    // Créer une texture de base pour l'océan
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 256;
    const texCtx = textureCanvas.getContext('2d');

    this.generateBasicOceanTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map simple pour la surface de l'eau
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 512;
    bumpCanvas.height = 256;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateSimpleWaterBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Remplacer le matériau avec effets d'eau basiques
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.05,
      shininess: 60,
      specular: new THREE.Color(0x111111)
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere();
  }

  /**
   * Améliore l'atmosphère océanique
   */
  upgradeAtmosphere() {
    if (this.atmosphere) {
      // Supprimer l'atmosphère existante
      this.mesh.remove(this.atmosphere);
      if (this.atmosphere.geometry) this.atmosphere.geometry.dispose();
      if (this.atmosphere.material) this.atmosphere.material.dispose();

      // Créer une atmosphère plus détaillée
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.08,
        32,
        32
      );

      // Atmosphère bleue légère
      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: 0xaae8ff,
        transparent: true,
        opacity: 0.4 * this.atmosphereDensity,
        side: THREE.BackSide,
        shininess: 0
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

    // Créer une texture détaillée pour l'océan
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    this.generateDetailedOceanTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une bump map détaillée pour les vagues et le relief
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateDetailedWaterBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Créer une specular map pour les réflexions de l'eau
    const specularCanvas = document.createElement('canvas');
    specularCanvas.width = 1024;
    specularCanvas.height = 512;
    const specularCtx = specularCanvas.getContext('2d');
    this.generateWaterSpecularMap(specularCtx, specularCanvas.width, specularCanvas.height);
    const specularMap = new THREE.CanvasTexture(specularCanvas);

    // Remplacer le matériau avec des effets d'eau avancés
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      bumpMap: bumpMap,
      bumpScale: 0.15,
      specularMap: specularMap,
      shininess: 100,
      specular: new THREE.Color(0x6688aa)
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Ajouter des nuages si planète suffisamment atmosphérique
    if (this.atmosphereDensity > 0.5) {
      this.addClouds();
    }

    // Ajouter l'effet de réflection de la lumière sur l'eau
    this.addWaterHighlights();
  }

  /**
   * Ajoute des nuages au-dessus de l'océan
   */
  addClouds() {
    const cloudsGeometry = new THREE.SphereGeometry(this.size * 1.06, 32, 32);

    // Créer la texture des nuages
    const cloudsCanvas = document.createElement('canvas');
    cloudsCanvas.width = 1024;
    cloudsCanvas.height = 512;
    const cloudsCtx = cloudsCanvas.getContext('2d');

    // Générer les nuages avec du bruit de Perlin
    this.generateCloudsTexture(cloudsCtx, cloudsCanvas.width, cloudsCanvas.height);
    const cloudsTexture = new THREE.CanvasTexture(cloudsCanvas);

    // Créer un matériau semi-transparent pour les nuages
    const cloudsMaterial = new THREE.MeshPhongMaterial({
      map: cloudsTexture,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      depthWrite: false,
      color: 0xffffff
    });

    this.clouds = new THREE.Mesh(cloudsGeometry, cloudsMaterial);
    this.mesh.add(this.clouds);

    // Rotation spécifique pour les nuages
    this.cloudRotationSpeed = this.rotationSpeed * 1.5; // 50% plus rapide que la planète
  }

  /**
   * Ajoute un effet de réflexion spéculaire sur l'eau
   */
  addWaterHighlights() {
    // Créer un matériau pour simuler la réflexion de la lumière sur l'eau
    const highlightGeometry = new THREE.SphereGeometry(this.size * 1.001, 24, 24);

    // Créer une texture pour la réflexion
    const highlightCanvas = document.createElement('canvas');
    highlightCanvas.width = 512;
    highlightCanvas.height = 256;
    const highlightCtx = highlightCanvas.getContext('2d');

    this.generateWaterHighlightMap(highlightCtx, highlightCanvas.width, highlightCanvas.height);
    const highlightMap = new THREE.CanvasTexture(highlightCanvas);

    const highlightMaterial = new THREE.MeshBasicMaterial({
      map: highlightMap,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false
    });

    this.highlight = new THREE.Mesh(highlightGeometry, highlightMaterial);
    this.mesh.add(this.highlight);

    // Faire tourner légèrement ce highlight pour créer un effet animé
    this.highlightRotationSpeed = this.rotationSpeed * 0.3;
  }

  /**
   * Génère une texture océanique basique
   */
  generateBasicOceanTexture(ctx, width, height) {
    // Extraire les composantes RGB de la couleur de l'eau
    const waterColorObj = new THREE.Color(this.waterColor);
    const r = Math.floor(waterColorObj.r * 255);
    const g = Math.floor(waterColorObj.g * 255);
    const b = Math.floor(waterColorObj.b * 255);

    // Remplir avec la couleur d'eau basique
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des variations pour simuler les différentes profondeurs
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width;
        const ny = y / height;

        // Utiliser du bruit pour créer des variations
        const noise = this.noise2D(nx * 4, ny * 2);

        if (Math.abs(noise) > 0.3) {
          // Variations de profondeur
          const depthFactor = (noise + 1) / 2; // Normaliser entre 0 et 1

          // Plus profond = plus foncé
          const dr = Math.max(0, r - Math.floor(depthFactor * 40));
          const dg = Math.max(0, g - Math.floor(depthFactor * 40));
          const db = Math.max(0, b - Math.floor(depthFactor * 20)); // Moins de changement pour le bleu

          ctx.fillStyle = `rgb(${dr}, ${dg}, ${db})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter des îles si nécessaire
    if (this.hasIslands) {
      this.addBasicIslands(ctx, width, height);
    }
  }

  /**
   * Ajoute des îles simples à la texture
   */
  addBasicIslands(ctx, width, height) {
    // Déterminer le nombre d'îles selon la couverture d'eau
    const islandCount = Math.floor((1 - this.waterCoverage) * 20);

    for (let i = 0; i < islandCount; i++) {
      // Position aléatoire, éviter les pôles extrêmes
      const x = Math.random() * width;
      const y = height * 0.2 + Math.random() * (height * 0.6);

      // Taille variable
      const size = 5 + Math.random() * 15;

      // Forme de l'île (ovale aléatoire)
      const xRadius = size * (0.5 + Math.random());
      const yRadius = size * (0.5 + Math.random());

      // Couleur de l'île (tons de terre/sable)
      const islandHue = 30 + Math.random() * 30; // Tons de jaunes/bruns
      const islandSat = 60 + Math.random() * 20;
      const islandLight = 60 + Math.random() * 20;

      ctx.fillStyle = `hsl(${islandHue}, ${islandSat}%, ${islandLight}%)`;

      // Dessiner l'île
      ctx.beginPath();
      ctx.ellipse(x, y, xRadius, yRadius, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une bump map simple pour la surface de l'eau
   */
  generateSimpleWaterBumpMap(ctx, width, height) {
    // Fond gris moyen (neutre pour la bump map)
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, width, height);

    // Ajouter du bruit pour texture de vagues simples
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width * 8;
        const ny = y / height * 4;

        // Combiner plusieurs couches de bruit pour créer des vagues
        let noise = this.noise2D(nx, ny) * 0.5;
        noise += this.noise2D(nx * 2, ny * 2) * 0.25;

        // Normaliser le bruit (-1,1) vers (0,1)
        const normalizedNoise = (noise + 1) * 0.5;

        // Convertir en valeur de gris pour la bump map
        const bumpValue = Math.floor(normalizedNoise * 60) + 128; // Autour du gris moyen
        ctx.fillStyle = `rgb(${bumpValue}, ${bumpValue}, ${bumpValue})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter du relief pour les îles si nécessaire
    if (this.hasIslands) {
      this.addBasicIslandsBumpMap(ctx, width, height);
    }
  }

  /**
   * Ajoute du relief pour les îles dans la bump map
   */
  addBasicIslandsBumpMap(ctx, width, height) {
    // Même nombre d'îles que dans la texture
    const islandCount = Math.floor((1 - this.waterCoverage) * 20);

    for (let i = 0; i < islandCount; i++) {
      // Utiliser les mêmes positions que pour les îles dans la texture
      const x = Math.random() * width;
      const y = height * 0.2 + Math.random() * (height * 0.6);

      const size = 5 + Math.random() * 15;
      const xRadius = size * (0.5 + Math.random());
      const yRadius = size * (0.5 + Math.random());

      // Créer un gradient pour simuler l'élévation de l'île
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(xRadius, yRadius));
      gradient.addColorStop(0, 'rgb(220, 220, 220)'); // Plus clair au centre (plus haut)
      gradient.addColorStop(0.7, 'rgb(180, 180, 180)');
      gradient.addColorStop(1, 'rgb(128, 128, 128)'); // Retour au niveau de l'eau

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(x, y, xRadius, yRadius, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour l'océan
   */
  generateDetailedOceanTexture(ctx, width, height) {
    // Extraire les composantes RGB de la couleur de l'eau
    const waterColorObj = new THREE.Color(this.waterColor);
    const r = Math.floor(waterColorObj.r * 255);
    const g = Math.floor(waterColorObj.g * 255);
    const b = Math.floor(waterColorObj.b * 255);

    // Créer un dégradé pour l'océan (plus foncé aux pôles)
    const gradient = ctx.createLinearGradient(0, 0, 0, height);

    // Couleur plus foncée aux pôles (eau froide ou profonde)
    const polarR = Math.max(0, r - 40);
    const polarG = Math.max(0, g - 40);
    const polarB = Math.max(0, b - 20);

    gradient.addColorStop(0, `rgb(${polarR}, ${polarG}, ${polarB})`);
    gradient.addColorStop(0.3, `rgb(${r}, ${g}, ${b})`);
    gradient.addColorStop(0.7, `rgb(${r}, ${g}, ${b})`);
    gradient.addColorStop(1, `rgb(${polarR}, ${polarG}, ${polarB})`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Générer des détails de l'océan avec plusieurs couches
    this.generateOceanDetails(ctx, width, height, r, g, b);

    // Ajouter des îles détaillées si nécessaire
    if (this.hasIslands) {
      this.addDetailedIslands(ctx, width, height);
    }

    // Ajouter des courants océaniques
    this.addOceanCurrents(ctx, width, height, r, g, b);
  }

  /**
   * Génère des détails de l'océan
   */
  generateOceanDetails(ctx, width, height, r, g, b) {
    // Créer des variations de profondeur et courants océaniques
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width;
        const ny = y / height;

        // Combiner plusieurs fréquences de bruit
        let noise1 = this.noise2D(nx * 3, ny * 3) * 0.5;
        let noise2 = this.noise2D(nx * 6, ny * 6) * 0.25;
        let noise3 = this.noise2D(nx * 12, ny * 12) * 0.125;
        let combinedNoise = (noise1 + noise2 + noise3) / 0.875;

        // Variations de couleur selon la profondeur/les courants
        if (Math.abs(combinedNoise) > 0.2) {
          // Plus profond = plus foncé et plus bleu
          const depthFactor = (combinedNoise + 1) / 2;

          const dr = Math.max(0, r - Math.floor(depthFactor * 60));
          const dg = Math.max(0, g - Math.floor(depthFactor * 50));
          const db = Math.max(0, b - Math.floor(depthFactor * 30));

          ctx.fillStyle = `rgba(${dr}, ${dg}, ${db}, 0.7)`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  /**
   * Ajoute des îles détaillées à la texture
   */
  addDetailedIslands(ctx, width, height) {
    // Déterminer le nombre d'îles selon la couverture d'eau
    const islandCount = Math.floor((1 - this.waterCoverage) * 15);

    // Générer des archipels d'îles
    const archipelagoCount = Math.floor(islandCount / 3) + 1;

    for (let a = 0; a < archipelagoCount; a++) {
      // Centre de l'archipel
      const centerX = Math.random() * width;
      const centerY = height * 0.2 + Math.random() * (height * 0.6);

      // Nombre d'îles dans cet archipel
      const islandsInArchipelago = Math.floor(islandCount / archipelagoCount) +
                                  (a < islandCount % archipelagoCount ? 1 : 0);

      for (let i = 0; i < islandsInArchipelago; i++) {
        // Position autour du centre de l'archipel
        const distance = 5 + Math.random() * 30;
        const angle = Math.random() * Math.PI * 2;

        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;

        // Vérifier les limites
        if (x < 0 || x >= width || y < 0 || y >= height) continue;

        // Taille variable
        const size = 3 + Math.random() * 12;

        // Forme irrégulière avec plusieurs cercles
        const circleCount = 2 + Math.floor(Math.random() * 3);

        // Type d'île aléatoire
        const islandType = Math.floor(Math.random() * 3); // 0=sable, 1=rocheux, 2=végétation

        // Couleur selon le type
        let islandHue, islandSat, islandLight;

        switch (islandType) {
          case 0: // Sable
            islandHue = 40 + Math.random() * 20;
            islandSat = 70 + Math.random() * 30;
            islandLight = 70 + Math.random() * 20;
            break;
          case 1: // Rocheux
            islandHue = 0 + Math.random() * 20;
            islandSat = 10 + Math.random() * 20;
            islandLight = 50 + Math.random() * 20;
            break;
          case 2: // Végétation
            islandHue = 80 + Math.random() * 40;
            islandSat = 60 + Math.random() * 40;
            islandLight = 40 + Math.random() * 30;
            break;
        }

        // Dessiner l'île avec forme irrégulière
        for (let j = 0; j < circleCount; j++) {
          const offsetX = Math.random() * size * 0.8 - size * 0.4;
          const offsetY = Math.random() * size * 0.8 - size * 0.4;
          const radius = size * (0.5 + Math.random() * 0.5);

          // Variation de couleur pour chaque partie
          const hueVariation = Math.random() * 10 - 5;
          const satVariation = Math.random() * 10 - 5;
          const lightVariation = Math.random() * 10 - 5;

          ctx.fillStyle = `hsl(${islandHue + hueVariation}, ${islandSat + satVariation}%, ${islandLight + lightVariation}%)`;

          ctx.beginPath();
          ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Ajouter des détails à l'île selon son type
        if (islandType === 2) {
          // Végétation - ajouter une teinte plus foncée au centre
          const darkGreen = `hsla(${islandHue - 10}, ${islandSat + 10}%, ${islandLight - 20}%, 0.5)`;

          ctx.fillStyle = darkGreen;
          ctx.beginPath();
          ctx.arc(x, y, size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  /**
   * Ajoute des courants océaniques
   */
  addOceanCurrents(ctx, width, height, r, g, b) {
    // Nombre de courants
    const currentCount = 3 + Math.floor(Math.random() * 3);

    for (let i = 0; i < currentCount; i++) {
      // Point de départ
      const startX = Math.random() * width;
      const startY = Math.random() * height;

      // Couleur du courant (légèrement différente de l'eau)
      const currentRed = Math.min(255, r + Math.floor(Math.random() * 30 - 15));
      const currentGreen = Math.min(255, g + Math.floor(Math.random() * 30 - 15));
      const currentBlue = Math.min(255, b + Math.floor(Math.random() * 40 - 20));

      // Direction initiale
      let angle = Math.random() * Math.PI * 2;
      let x = startX;
      let y = startY;

      // Longueur variable
      const length = 50 + Math.random() * 100;

      // Largeur du courant
      let width = 3 + Math.random() * 4;

      // Tracer le courant
      for (let segment = 0; segment < length; segment++) {
        // Légère variation d'angle
        angle += (Math.random() * 0.4 - 0.2);

        // Nouveau point
        const newX = x + Math.cos(angle) * 1;
        const newY = y + Math.sin(angle) * 1;

        // Vérifier les limites
        if (newX < 0 || newX >= width || newY < 0 || newY >= height) {
          break;
        }

        // Dessiner le segment avec transparence
        ctx.strokeStyle = `rgba(${currentRed}, ${currentGreen}, ${currentBlue}, 0.4)`;
        ctx.lineWidth = width * (1 - segment / length * 0.5);

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(newX, newY);
        ctx.stroke();

        x = newX;
        y = newY;
        width *= 0.995;
      }
    }
  }

  /**
   * Génère une bump map détaillée pour les vagues et le relief
   */
  generateDetailedWaterBumpMap(ctx, width, height) {
    // Fond gris moyen (neutre pour la bump map)
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, width, height);

    // Générer des vagues détaillées
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width * 16;
        const ny = y / height * 8;

        // Plusieurs couches de bruit pour simuler les vagues
        let noise1 = this.noise2D(nx, ny) * 0.5;
        let noise2 = this.noise2D(nx * 2, ny * 2) * 0.25;
        let noise3 = this.noise2D(nx * 4, ny * 4) * 0.125;
        let combinedNoise = (noise1 + noise2 + noise3) / 0.875;

        // Normaliser entre 0 et 1
        combinedNoise = (combinedNoise + 1) * 0.5;

        // Vagues plus prononcées aux latitudes moyennes
        const latitudeFactor = 1 - Math.abs(y - height/2) / (height/2);
        combinedNoise *= (0.7 + latitudeFactor * 0.3);

        // Convertir en valeur de gris pour la bump map
        const bumpValue = Math.floor(combinedNoise * 80) + 128; // Autour du gris moyen
        ctx.fillStyle = `rgb(${bumpValue}, ${bumpValue}, ${bumpValue})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter du relief pour les îles si nécessaire
    if (this.hasIslands) {
      this.addDetailedIslandsBumpMap(ctx, width, height);
    }
  }

  /**
   * Ajoute du relief détaillé pour les îles dans la bump map
   */
  addDetailedIslandsBumpMap(ctx, width, height) {
    // Déterminer le nombre d'îles selon la couverture d'eau
    const islandCount = Math.floor((1 - this.waterCoverage) * 15);

    // Générer des archipels d'îles (mêmes positions que dans la texture)
    const archipelagoCount = Math.floor(islandCount / 3) + 1;

    for (let a = 0; a < archipelagoCount; a++) {
      // Centre de l'archipel
      const centerX = Math.random() * width;
      const centerY = height * 0.2 + Math.random() * (height * 0.6);

      // Nombre d'îles dans cet archipel
      const islandsInArchipelago = Math.floor(islandCount / archipelagoCount) +
                                  (a < islandCount % archipelagoCount ? 1 : 0);

      for (let i = 0; i < islandsInArchipelago; i++) {
        // Position autour du centre de l'archipel
        const distance = 5 + Math.random() * 30;
        const angle = Math.random() * Math.PI * 2;

        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;

        // Vérifier les limites
        if (x < 0 || x >= width || y < 0 || y >= height) continue;

        // Taille variable
        const size = 3 + Math.random() * 12;

        // Forme irrégulière avec plusieurs cercles
        const circleCount = 2 + Math.floor(Math.random() * 3);

        // Type d'île aléatoire (affecte la hauteur)
        const islandType = Math.floor(Math.random() * 3); // 0=plat, 1=colline, 2=montagne

        // Valeur maximum pour le bump (hauteur)
        let maxBump;
        switch (islandType) {
          case 0: maxBump = 200; break; // Faible relief
          case 1: maxBump = 220; break; // Relief moyen
          case 2: maxBump = 250; break; // Relief important
        }

        // Dessiner l'île avec relief variable
        for (let j = 0; j < circleCount; j++) {
          const offsetX = Math.random() * size * 0.8 - size * 0.4;
          const offsetY = Math.random() * size * 0.8 - size * 0.4;
          const radius = size * (0.5 + Math.random() * 0.5);

          // Gradient pour le relief (plus haut au centre)
          const gradient = ctx.createRadialGradient(
            x + offsetX, y + offsetY, 0,
            x + offsetX, y + offsetY, radius
          );

          gradient.addColorStop(0, `rgb(${maxBump}, ${maxBump}, ${maxBump})`);
          gradient.addColorStop(0.8, `rgb(160, 160, 160)`);
          gradient.addColorStop(1, `rgb(128, 128, 128)`);

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Pour les îles montagneuses, ajouter des pics
        if (islandType === 2) {
          const peakCount = 1 + Math.floor(Math.random() * 3);

          for (let p = 0; p < peakCount; p++) {
            const peakX = x + (Math.random() * size * 0.6 - size * 0.3);
            const peakY = y + (Math.random() * size * 0.6 - size * 0.3);
            const peakRadius = size * 0.2 * (0.7 + Math.random() * 0.6);

            // Pic très élevé
            ctx.fillStyle = `rgb(250, 250, 250)`;
            ctx.beginPath();
            ctx.arc(peakX, peakY, peakRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }

  /**
   * Génère une specular map pour les réflexions de l'eau
   */
  generateWaterSpecularMap(ctx, width, height) {
    // Fond noir (aucune réflexion spéculaire par défaut)
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    // Ajouter des réflexions spéculaires à la surface de l'eau
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Réflectivité plus élevée sur l'eau, plus faible sur les îles
        // On utilise les mêmes patterns de bruit que pour les textures

        // Coordonnées normalisées
        const nx = x / width * 8;
        const ny = y / height * 4;

        // Bruit pour différencier l'eau des îles
        const noise = this.noise2D(nx, ny);

        // Pour les îles (si nous avons des données de position des îles)
        // On leur donne une faible réflectivité
        if (this.hasIslands && noise > 0.7) {
          ctx.fillStyle = `rgb(20, 20, 20)`;
          ctx.fillRect(x, y, 1, 1);
        }
        // Pour l'eau, réflectivité variable selon les vagues
        else {
          // Plus de réflectivité sur les crêtes des vagues
          const wavesNoise1 = this.noise2D(nx * 2, ny * 2);
          const wavesNoise2 = this.noise2D(nx * 4, ny * 4) * 0.5;
          const wavesNoise = (wavesNoise1 + wavesNoise2) / 1.5;

          // Normaliser entre 0 et 1
          const normalizedNoise = (wavesNoise + 1) * 0.5;

          // Plus le bruit est élevé, plus grande est la réflectivité
          const specValue = Math.floor(normalizedNoise * 200);

          // La réflectivité diminue vers les pôles (angles rasants avec la lumière)
          const latitudeFactor = 1 - Math.abs(y - height/2) / (height/2);
          const finalSpecValue = Math.floor(specValue * latitudeFactor);

          ctx.fillStyle = `rgb(${finalSpecValue}, ${finalSpecValue}, ${finalSpecValue})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  /**
   * Génère une texture pour les nuages
   */
  generateCloudsTexture(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);

    // Générer les nuages avec bruit de Perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const nx = x / width * 4;
        const ny = y / height * 2;

        // Plusieurs couches de bruit
        let val = this.noise2D(nx, ny) * 0.5;
        val += this.noise2D(nx * 2, ny * 2) * 0.25;
        val += this.noise2D(nx * 4, ny * 4) * 0.125;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Seuil pour déterminer où il y a des nuages
        const threshold = 0.55;
        if (val > threshold) {
          // Intensité variable
          const alpha = (val - threshold) / (1 - threshold);

          // Plus dense aux tropiques, moins aux pôles (modèle météo simplifié)
          const yNormalized = y / height;
          const latitudeFactor = 1 - 2 * Math.abs(yNormalized - 0.5);
          const densityFactor = 0.3 + latitudeFactor * 0.7;

          if (alpha * densityFactor > 0.1) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * densityFactor})`;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // Ajouter quelques zones de tempêtes/cyclones
    const stormCount = Math.floor(Math.random() * 3);

    for (let i = 0; i < stormCount; i++) {
      // Les tempêtes se produisent généralement aux latitudes moyennes
      const x = Math.random() * width;
      const y = height * 0.25 + Math.random() * (height * 0.5);
      const radius = 20 + Math.random() * 40;

      // Créer une structure en spirale
      for (let angle = 0; angle < Math.PI * 10; angle += 0.1) {
        const distance = angle / (Math.PI * 2) * radius;
        if (distance > radius) continue;

        const cx = x + Math.cos(angle) * distance;
        const cy = y + Math.sin(angle) * distance;

        // Vérifier les limites
        if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;

        // Largeur variable de la spirale
        const thickness = 3 * (1 - distance / radius);

        // Opacité variable
        const opacity = 0.7 * (1 - distance / radius);

        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.beginPath();
        ctx.arc(cx, cy, thickness, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * Génère une carte de reflets pour la surface de l'eau
   */
  generateWaterHighlightMap(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);

    // Ajouter de larges zones de reflets
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radiusX = 30 + Math.random() * 100;
      const radiusY = 20 + Math.random() * 50;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(radiusX, radiusY));
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
      gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.1)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = gradient;
      ctx.save();
      ctx.translate(x, y);

      // Rotation aléatoire pour l'ovale
      const rotation = Math.random() * Math.PI;
      ctx.rotate(rotation);

      ctx.beginPath();
      ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Ajouter des petits points d'éclat intenses
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = 1 + Math.random() * 3;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Retourne une couleur d'eau aléatoire parmi les options disponibles
   */
  getRandomWaterColor() {
    const config = PlanetsConfig.typeSpecific.OCEANIC.colors;
    
    if (!config) {
      console.warn('⚠️ Configuration oceanic non trouvée, utilisation de fallback');
      return '#0088cc';
    }
    
    const colors = [config.deepOcean, config.shallowWater, config.islands].filter(Boolean);
    if (colors.length === 0) {
      return '#0088cc';
    }
    
    const colorIndex = this.hashString(this.id || 'ocean' || 'default') % colors.length;
    return colors[colorIndex] || '#0088cc';
  }
  
  getRandomWaterColorOLD() {
    // Palette de couleurs d'eau océanique
    const oceanColors = [
      0x0077be, // Bleu océan
      0x0096c7, // Bleu céruléen
      0x48a3a0, // Turquoise
      0x318ce7, // Bleu clair
      0x0a2463  // Bleu foncé
    ];

    // Utiliser l'ID pour obtenir une couleur constante pour cette planète
    const idHash = this.hashString(this.id || 'default');
    return oceanColors[idHash % oceanColors.length];
  }

  /**
   * Fonction de hachage simple pour l'ID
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

    // Animation du highlight de réflexion si présent
    if (this.highlight && this.highlightRotationSpeed) {
      this.highlight.rotation.y -= this.highlightRotationSpeed * delta;
    }
  }
}
