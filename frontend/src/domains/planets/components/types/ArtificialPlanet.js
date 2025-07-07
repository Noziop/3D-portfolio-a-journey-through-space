// filepath: /volume1/Dev/projects/portfolio/frontend/src/components/three/planets/types/ArtificialPlanet.js
import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes artificielles de type Coruscant
 * Planètes entièrement urbanisées avec des lumières et structures visibles depuis l'espace
 */
export default class ArtificialPlanet extends Planet {
  /**
   * Crée une planète artificielle
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('artificial', position, size);

    // Définir propriétés spécifiques aux planètes artificielles
    this.hasAtmosphere = true;
    this.hasPollution = true;
    this.hasLights = true;
    this.hasStructures = true;

    // Rotation légèrement plus lente que la Terre (infrastructure plus massive)
    this.rotationSpeed = PlanetsConfig.typeSpecific.earthLike.rotationSpeed.min * 0.7;

    // Initialiser avec un placeholder
    this.createPlaceholder();

    // Planifier l'amélioration de la planète
    this.scheduleDevelopment();
  }

  /**
   * Crée le placeholder initial pour la planète
   * @override
   */
  createPlaceholder() {
    // Placeholder simple en basse résolution
    const geometry = new THREE.SphereGeometry(this.size, 16, 16);

    // Couleur de base gris métallique pour une planète urbanisée
    const material = new THREE.MeshBasicMaterial({
      color: 0x444455
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère simplifiée avec pollution
    this.addSimpleAtmosphere();
  }

  /**
   * Ajoute une atmosphère simplifiée autour de la planète
   */
  addSimpleAtmosphere() {
    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.03,
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0xaa9977, // Teinte jaunâtre pour suggérer la pollution
      transparent: true,
      opacity: 0.25,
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

    // Amélioration niveau 2: Textures et structures
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Planète déjà détruite

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `artificial-upgrade-2-${this.id}`);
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

    // Générer une texture urbaine simple
    this.generateSimpleCityTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshLambertMaterial({
      map: texture,
      emissive: new THREE.Color(0x222222)
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;
  }

  /**
   * Améliore la planète à une qualité élevée (dernière étape)
   */
  upgradeToHighQuality() {
    // Remplacer par une géométrie haute résolution
    const newGeometry = new THREE.SphereGeometry(this.size, 64, 64);

    // Créer une texture détaillée de jour
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer une texture urbaine détaillée
    this.generateDetailedCityTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Créer une texture de nuit (lumières)
    const nightCanvas = document.createElement('canvas');
    nightCanvas.width = 1024;
    nightCanvas.height = 512;
    const nightCtx = nightCanvas.getContext('2d');
    this.generateNightLightsTexture(nightCtx, nightCanvas.width, nightCanvas.height);
    const nightTexture = new THREE.CanvasTexture(nightCanvas);

    // Créer une bump map pour le relief des structures
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 1024;
    bumpCanvas.height = 512;
    const bumpCtx = bumpCanvas.getContext('2d');
    this.generateCityBumpMap(bumpCtx, bumpCanvas.width, bumpCanvas.height);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = new THREE.MeshPhongMaterial({
      map: texture,
      emissiveMap: nightTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.8,
      bumpMap: bumpMap,
      bumpScale: 0.3,
      specular: new THREE.Color(0x555555),
      shininess: 30
    });

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere();

    // Ajouter un anneau orbital
    this.addOrbitalRing();

    // Ajouter des structures importantes en surface
    this.addMajorStructures();
  }

  /**
   * Améliore l'atmosphère avec un matériau plus sophistiqué
   */
  upgradeAtmosphere() {
    if (this.atmosphere) {
      // Remplacer l'atmosphère par une version plus sophistiquée
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.035,
        32,
        32
      );

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: 0xccaa88, // Atmosphère polluée mais avec un effet de diffusion lumineuse
        transparent: true,
        opacity: 0.2,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
      });

      // Libérer les anciennes ressources
      this.atmosphere.geometry.dispose();
      this.atmosphere.material.dispose();

      // Mettre à jour l'atmosphère
      this.atmosphere.geometry = atmosphereGeometry;
      this.atmosphere.material = atmosphereMaterial;
    }
  }

  /**
   * Ajoute un anneau orbital autour de la planète (satellites, stations, trafic)
   */
  addOrbitalRing() {
    // Anneau principal
    const ringGeometry = new THREE.RingGeometry(this.size * 1.3, this.size * 1.32, 64);

    // Texture pour l'anneau orbital
    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 512;
    ringCanvas.height = 64;
    const ringCtx = ringCanvas.getContext('2d');

    // Générer une texture d'anneau orbital
    this.generateOrbitalRingTexture(ringCtx, ringCanvas.width, ringCanvas.height);
    const ringTexture = new THREE.CanvasTexture(ringCanvas);

    // Configurer les UVs pour le mapping correct de la texture
    const pos = ringGeometry.attributes.position;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      ringGeometry.attributes.uv.setXY(
        i,
        (v3.length() - this.size * 1.3) / (this.size * 0.02),
        0.5
      );
    }

    const ringMaterial = new THREE.MeshBasicMaterial({
      map: ringTexture,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });

    this.orbitalRing = new THREE.Mesh(ringGeometry, ringMaterial);
    // Inclinaison de l'anneau
    this.orbitalRing.rotation.x = Math.PI / 2 + 0.1;
    this.mesh.add(this.orbitalRing);

    // Ajout de satellites
    this.addSatellites();
  }

  /**
   * Ajoute des satellites en orbite autour de la planète
   */
  addSatellites() {
    // Nombre de satellites
    const satelliteCount = 6 + Math.floor(Math.random() * 5);

    for (let i = 0; i < satelliteCount; i++) {
      // Position angulaire sur l'anneau
      const angle = Math.random() * Math.PI * 2;
      const radius = this.size * (1.3 + Math.random() * 0.02);

      // Position
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (Math.random() - 0.5) * 0.1 * radius; // Petit décalage vertical

      // Créer le satellite (forme simple)
      const satelliteGeometry = new THREE.BoxGeometry(
        this.size * 0.01,
        this.size * 0.01,
        this.size * 0.02
      );

      const satelliteMaterial = new THREE.MeshPhongMaterial({
        color: 0xcccccc,
        emissive: 0x333333
      });

      const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
      satellite.position.set(x, y, z);

      // Orientation vers la planète
      satellite.lookAt(0, 0, 0);

      // Stockage pour animation
      satellite.userData = {
        orbitRadius: radius,
        orbitSpeed: 0.1 + Math.random() * 0.05,
        initialAngle: angle
      };

      this.mesh.add(satellite);

      // Ajouter petites lumières
      const light = new THREE.PointLight(0x88aaff, 0.2, this.size * 0.2);
      light.position.set(0, 0, 0);
      satellite.add(light);

      // Panneaux solaires pour les plus grands satellites
      if (Math.random() > 0.5) {
        const panelGeometry = new THREE.PlaneGeometry(
          this.size * 0.02,
          this.size * 0.005
        );

        const panelMaterial = new THREE.MeshPhongMaterial({
          color: 0x2255aa,
          emissive: 0x112233,
          shininess: 80,
          side: THREE.DoubleSide
        });

        const panel = new THREE.Mesh(panelGeometry, panelMaterial);
        panel.position.set(this.size * 0.015, 0, 0);
        panel.rotation.y = Math.PI / 2;
        satellite.add(panel);

        // Panneau symétrique de l'autre côté
        const panel2 = panel.clone();
        panel2.position.set(-this.size * 0.015, 0, 0);
        satellite.add(panel2);
      }
    }
  }

  /**
   * Ajoute des structures importantes qui dépassent à la surface de la planète
   */
  addMajorStructures() {
    // Nombre de structures majeures
    const structureCount = 15 + Math.floor(Math.random() * 10);

    for (let i = 0; i < structureCount; i++) {
      // Position aléatoire sur la sphère
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI;

      const x = this.size * Math.sin(theta) * Math.cos(phi);
      const y = this.size * Math.sin(theta) * Math.sin(phi);
      const z = this.size * Math.cos(theta);

      const position = new THREE.Vector3(x, y, z);

      // Type de structure - tours et bâtiments
      const structureHeight = this.size * (0.02 + Math.random() * 0.04);
      const structureWidth = structureHeight * (0.1 + Math.random() * 0.2);

      // Géométrie de la structure
      const structureGeometry = new THREE.CylinderGeometry(
        structureWidth * 0.6,
        structureWidth,
        structureHeight,
        6, // Hexagone pour les tours (style "Coruscant")
        1
      );

      // Matériau
      const structureMaterial = new THREE.MeshPhongMaterial({
        color: 0x888899,
        emissive: 0x222222,
        shininess: 50
      });

      const structure = new THREE.Mesh(structureGeometry, structureMaterial);

      // Positionner et orienter la structure pour qu'elle pointe vers l'extérieur
      structure.position.copy(position);
      structure.lookAt(0, 0, 0);
      structure.rotateX(Math.PI / 2); // Orienter correctement

      // Décaler pour que la base soit sur la surface
      const direction = position.clone().normalize();
      structure.position.copy(direction.multiplyScalar(this.size + structureHeight / 2));

      // Ajouter une lumière au sommet
      const light = new THREE.PointLight(0xffaa00, 0.5, this.size * 0.2);
      light.position.set(0, structureHeight / 2 * 0.8, 0);
      structure.add(light);

      this.mesh.add(structure);
    }
  }

  /**
   * Génère une texture urbaine simple
   */
  generateSimpleCityTexture(ctx, width, height) {
    // Remplir avec gris foncé (base urbaine)
    ctx.fillStyle = '#333344';
    ctx.fillRect(0, 0, width, height);

    // Grille urbaine simplifiée
    ctx.strokeStyle = '#555566';
    ctx.lineWidth = 1;

    // Lignes verticales (longitudes)
    for (let x = 0; x < width; x += width / 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Lignes horizontales (latitudes) - moins nombreuses aux pôles
    for (let y = 0; y < height; y += height / 16) {
      const lineWidth = Math.sin((y / height) * Math.PI) * width;
      const startX = (width - lineWidth) / 2;

      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(startX + lineWidth, y);
      ctx.stroke();
    }

    // Ajouter quelques zones urbaines plus denses
    ctx.fillStyle = '#444455';

    // Zone urbaine 1
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.3);
    ctx.lineTo(width * 0.4, height * 0.2);
    ctx.lineTo(width * 0.5, height * 0.4);
    ctx.lineTo(width * 0.3, height * 0.6);
    ctx.fill();

    // Zone urbaine 2
    ctx.beginPath();
    ctx.moveTo(width * 0.6, height * 0.7);
    ctx.lineTo(width * 0.8, height * 0.6);
    ctx.lineTo(width * 0.9, height * 0.8);
    ctx.lineTo(width * 0.7, height * 0.9);
    ctx.fill();

    // Zone urbaine 3
    ctx.beginPath();
    ctx.ellipse(width * 0.8, height * 0.3, width * 0.1, height * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Génère une texture détaillée pour la ville planétaire
   */
  generateDetailedCityTexture(ctx, width, height) {
    // Remplir avec base urbaine
    ctx.fillStyle = '#333344';
    ctx.fillRect(0, 0, width, height);

    // Générer la grille urbaine détaillée
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées [-0.5, 0.5]
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Ajouter un offset pour varier les résultats
        const noiseX = nx + 123.4;
        const noiseY = ny + 567.8;

        // Utiliser le bruit simplex à plusieurs échelles (octaves)
        let val = this.noise2D(noiseX * 2, noiseY * 2) * 0.5;
        val += this.noise2D(noiseX * 6, noiseY * 6) * 0.25;
        val += this.noise2D(noiseX * 12, noiseY * 12) * 0.125;
        val += this.noise2D(noiseX * 24, noiseY * 24) * 0.0625;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Variation selon latitude pour densité urbaine différente
        const latitude = Math.abs(ny * 2); // 0 à 1 (équateur à pôles)

        // Moins d'urbanisation aux pôles
        const urbanDensity = Math.max(0, 1 - latitude * 1.2);
        val = val * 0.7 + urbanDensity * 0.3;

        // Couleur de base
        let red, green, blue;

        // Zones urbaines selon densité
        if (val > 0.65) {
          // Zones très denses - centres-villes, buildings
          red = 80 + Math.floor(val * 40);
          green = 80 + Math.floor(val * 30);
          blue = 90 + Math.floor(val * 40);
        } else if (val > 0.4) {
          // Zones urbaines moyennes
          red = 60 + Math.floor(val * 40);
          green = 60 + Math.floor(val * 40);
          blue = 70 + Math.floor(val * 40);
        } else {
          // Zones industrielles, moins denses
          red = 50 + Math.floor(val * 30);
          green = 50 + Math.floor(val * 25);
          blue = 55 + Math.floor(val * 25);
        }

        // Variations pour texture
        const noiseDetail = this.noise2D(noiseX * 50, noiseY * 50) * 0.5 + 0.5;
        red += Math.floor((noiseDetail - 0.5) * 15);
        green += Math.floor((noiseDetail - 0.5) * 15);
        blue += Math.floor((noiseDetail - 0.5) * 20);

        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter quelques grandes avenues
    this.addMajorRoads(ctx, width, height);
  }

  /**
   * Ajoute de grandes avenues à la texture de la ville
   */
  addMajorRoads(ctx, width, height) {
    // Style des grandes avenues
    ctx.strokeStyle = '#556677';
    ctx.lineWidth = 3;

    // Avenues horizontales principales
    for (let i = 0; i < 8; i++) {
      const y = height * (0.1 + 0.8 * (i / 8));
      const amplitude = width * 0.05;

      ctx.beginPath();
      ctx.moveTo(0, y);

      // Créer des courbes aléatoires pour les avenues
      for (let x = 0; x < width; x += width / 10) {
        const nextX = x + width / 10;
        const controlY = y + (Math.random() - 0.5) * amplitude;
        ctx.quadraticCurveTo(x + width / 20, controlY, nextX, y);
      }

      ctx.stroke();
    }

    // Avenues verticales principales (moins aux extrémités de la texture)
    for (let i = 0; i < 12; i++) {
      const x = width * (0.05 + 0.9 * (i / 12));

      // Les avenues vont d'un pôle à l'autre
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  }

  /**
   * Génère une texture pour les lumières nocturnes
   */
  generateNightLightsTexture(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);

    // Générer les lumières avec bruit perlin
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5 + 345.6; // Offset différent pour varier
        const ny = y / height - 0.5 + 789.1;

        // Plusieurs octaves de bruit
        let val = this.noise2D(nx * 2, ny * 2) * 0.5;
        val += this.noise2D(nx * 6, ny * 6) * 0.25;
        val += this.noise2D(nx * 12, ny * 12) * 0.125;
        val += this.noise2D(nx * 24, ny * 24) * 0.0625;

        // Normaliser entre 0 et 1
        val = (val + 1) * 0.5;

        // Variation selon latitude - moins de lumières aux pôles
        const latitude = Math.abs(ny * 2);
        const urbanFactor = Math.max(0, 1 - latitude * 1.5);
        val = val * 0.6 + urbanFactor * 0.4;

        // Seuil pour les lumières
        if (val > 0.4) {
          // Intensité de la lumière
          const intensity = (val - 0.4) * 1.6; // 0-1

          // Couleur des lumières
          const r = Math.min(255, 180 + intensity * 70);
          const g = Math.min(255, 140 + intensity * 80);
          const b = Math.min(255, 80 + intensity * 80);

          // Opacité variable selon intensité
          const alpha = intensity * 0.9;

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.fillRect(x, y, 1, 1);
        }

        // Ajouter des points lumineux aléatoires (bâtiments très hauts)
        if (Math.random() < 0.002 && val > 0.5) {
          ctx.fillStyle = `rgba(255, 255, 180, 0.9)`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Ajouter des lignes lumineuses pour les grandes avenues
    this.addLightedRoads(ctx, width, height);
  }

  /**
   * Ajoute des avenues illuminées à la texture de nuit
   */
  addLightedRoads(ctx, width, height) {
    // Avenues horizontales principales
    ctx.strokeStyle = 'rgba(200, 200, 150, 0.7)';
    ctx.lineWidth = 1;

    for (let i = 0; i < 8; i++) {
      const y = height * (0.1 + 0.8 * (i / 8));
      const amplitude = width * 0.05;

      ctx.beginPath();
      ctx.moveTo(0, y);

      // Créer des courbes aléatoires pour les avenues
      for (let x = 0; x < width; x += width / 10) {
        const nextX = x + width / 10;
        const controlY = y + (Math.random() - 0.5) * amplitude;
        ctx.quadraticCurveTo(x + width / 20, controlY, nextX, y);
      }

      ctx.stroke();
    }

    // Avenues verticales principales
    for (let i = 0; i < 12; i++) {
      const x = width * (0.05 + 0.9 * (i / 12));

      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Points brillants aux intersections
    ctx.fillStyle = 'rgba(255, 255, 200, 0.9)';
    for (let i = 0; i < 8; i++) {
      const y = height * (0.1 + 0.8 * (i / 8));

      for (let j = 0; j < 12; j++) {
        const x = width * (0.05 + 0.9 * (j / 12));

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * Génère une bump map pour les structures urbaines
   */
  generateCityBumpMap(ctx, width, height) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Coordonnées normalisées
        const nx = x / width - 0.5;
        const ny = y / height - 0.5;

        // Plusieurs échelles de bruit
        const noiseX = nx + 123.4;
        const noiseY = ny + 567.8;

        // Bruit pour la hauteur du terrain
        let terrain = this.noise2D(noiseX * 2, noiseY * 2) * 0.5;
        terrain += this.noise2D(noiseX * 6, noiseY * 6) * 0.25;
        terrain += this.noise2D(noiseX * 12, noiseY * 12) * 0.125;

        // Normaliser entre 0 et 1
        terrain = (terrain + 1) * 0.5;

        // Bruit à plus petite échelle pour les bâtiments
        let buildings = this.noise2D(noiseX * 20, noiseY * 20) * 0.5;
        buildings += this.noise2D(noiseX * 40, noiseY * 40) * 0.3;
        buildings += this.noise2D(noiseX * 80, noiseY * 80) * 0.2;

        // Normaliser entre 0 et 1
        buildings = (buildings + 1) * 0.5;

        // Variation selon latitude
        const latitude = Math.abs(ny * 2);
        const urbanFactor = Math.max(0, 1 - latitude * 1.5);

        // Combiner pour hauteur finale
        let heightVal = terrain * 0.3 + buildings * 0.7;
        heightVal = heightVal * urbanFactor + terrain * (1 - urbanFactor);

        // Accentuer le relief
        heightVal = Math.pow(heightVal, 1.5);

        // Convertir en niveau de gris
        const gray = Math.floor(heightVal * 255);
        ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Ajouter des grandes structures aux bumpMap
    this.addMajorStructuresToBump(ctx, width, height);
  }

  /**
   * Ajoute des structures principales à la bump map
   */
  addMajorStructuresToBump(ctx, width, height) {
    // Nombre de structures principales
    const structureCount = 30;

    for (let i = 0; i < structureCount; i++) {
      // Position aléatoire, mais éviter les pôles
      const x = Math.random() * width;
      const y = height * (0.15 + Math.random() * 0.7);

      // Taille aléatoire
      const size = 5 + Math.random() * 15;

      // Dessiner la structure comme point très clair (haut)
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, 'white');
      gradient.addColorStop(0.6, 'rgba(200, 200, 200, 0.8)');
      gradient.addColorStop(1, 'rgba(128, 128, 128, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture pour l'anneau orbital
   */
  generateOrbitalRingTexture(ctx, width, height) {
    // Fond transparent
    ctx.clearRect(0, 0, width, height);

    // Couleur de base
    ctx.fillStyle = 'rgba(120, 130, 150, 0.5)';
    ctx.fillRect(0, 0, width, height);

    // Ajouter des segments et variations
    for (let x = 0; x < width; x++) {
      // Variation selon position
      const val = Math.sin(x * 0.1) * 0.5 + 0.5; // 0-1

      // Ajouter des lacunes dans l'anneau
      if (Math.random() > 0.95 ||
         (x % 80 < 10 && Math.random() > 0.7)) {
        // Lacune
        ctx.clearRect(x, 0, 5 + Math.random() * 10, height);
        x += 5 + Math.random() * 10;
        continue;
      }

      // Alternance de segments
      for (let y = 0; y < height; y++) {
        // Plus de densité au centre
        const centerY = Math.abs(y - height / 2) / (height / 2);

        if (centerY < 0.7 && Math.random() > centerY * 1.2) {
          // Couleur des structures orbitales
          const intensity = (1 - centerY) * val;
          const r = 100 + intensity * 50;
          const g = 120 + intensity * 40;
          const b = 150 + intensity * 30;
          const a = 0.7 + intensity * 0.3;

          // Points lumineux pour suggérer le trafic
          if (Math.random() > 0.99) {
            ctx.fillStyle = `rgba(240, 220, 180, ${a})`;
          } else {
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
          }

          // Pour points lumineux plus larges
          const dotSize = Math.random() > 0.97 ? 2 : 1;

          ctx.fillRect(x, y, dotSize, dotSize);
        }
      }
    }
  }

  /**
   * Met à jour l'animation de la planète
   * @param {Number} delta - Temps écoulé depuis la dernière mise à jour
   * @override
   */
  update(delta) {
    super.update(delta);

    // Animation de l'anneau orbital avec satellites
    if (this.orbitalRing) {
      // Rotation lente de l'anneau lui-même
      this.orbitalRing.rotation.z += 0.0001 * delta;

      // Animation des satellites
      this.mesh.children.forEach(child => {
        // Vérifier si c'est un satellite (avec userData.orbitRadius)
        if (child.userData && child.userData.orbitRadius) {
          // Calculer la nouvelle position angulaire
          const angle = child.userData.initialAngle + performance.now() * 0.0001 * child.userData.orbitSpeed;

          // Mettre à jour la position
          child.position.x = Math.cos(angle) * child.userData.orbitRadius;
          child.position.z = Math.sin(angle) * child.userData.orbitRadius;

          // Orienter vers la planète
          child.lookAt(0, 0, 0);
        }
      });
    }

    // Animation des lumières (pulsation légère) - effet de vie urbaine
    if (this.mesh && this.mesh.material && this.mesh.material.emissiveIntensity) {
      const pulseFactor = Math.sin(performance.now() * 0.001) * 0.1 + 0.9; // 0.8-1.0
      this.mesh.material.emissiveIntensity = 0.8 * pulseFactor;
    }
  }
}
