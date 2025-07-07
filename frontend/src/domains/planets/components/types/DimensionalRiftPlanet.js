// filepath: /volume1/Dev/projects/portfolio/frontend/src/components/three/planets/types/DimensionalRiftPlanet.js
import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les failles dimensionnelles
 * Un type de "planète" exotique qui représente un trou de ver ou une faille entre dimensions
 */
export default class DimensionalRiftPlanet extends Planet {
  /**
   * Crée une faille dimensionnelle
   * @param {THREE.Vector3} position - Position de la faille
   * @param {Number} size - Taille de la faille
   */
  constructor(position, size) {
    super('dimensionalRift', position, size);

    // Propriétés spécifiques à la faille dimensionnelle
    this.isRift = true;
    this.rotationSpeed = PlanetsConfig.rotationDefaults.dimensional_rift;
    this.pulseSpeed = 0.5 + Math.random() * 0.5;
    this.pulseAmplitude = 0.1 + Math.random() * 0.1;
    this.energyFlowSpeed = 0.2 + Math.random() * 0.3;

    // Couleur de base aléatoire dans la gamme de violets/bleus
    this.baseHue = 220 + Math.random() * 60; // 220-280 (bleu-violet)

    // Création du placeholder initial
    this.createPlaceholder();

    // Planifier le développement progressif
    this.scheduleDevelopment();
  }

  /**
   * Crée le placeholder initial pour la faille dimensionnelle
   * @override
   */
  createPlaceholder() {
    // Groupe pour contenir tous les éléments
    this.mesh = new THREE.Group();
    this.mesh.position.copy(this.position);

    // Disque central simple
    this.createSimpleDisk();

    // Halo d'énergie simple
    this.createSimpleEnergyHalo();

    // Lumière ambiante pour illuminer la scène
    this.addAmbientLight();
  }

  /**
   * Crée un disque central simple pour le placeholder
   */
  createSimpleDisk() {
    // Créer un disque plat
    const geometry = new THREE.CircleGeometry(this.size, 32);

    // Matériau de base émissif
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(`hsl(${this.baseHue}, 70%, 50%)`),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });

    this.disk = new THREE.Mesh(geometry, material);

    // Orienter le disque pour qu'il soit face à la caméra au début
    this.disk.rotation.x = Math.PI / 2;

    this.mesh.add(this.disk);
  }

  /**
   * Crée un halo d'énergie simple pour le placeholder
   */
  createSimpleEnergyHalo() {
    // Créer un anneau légèrement plus grand que le disque
    const geometry = new THREE.RingGeometry(this.size, this.size * 1.5, 32);

    // Matériau émissif pour l'effet de lueur
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(`hsl(${this.baseHue}, 90%, 70%)`),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    this.halo = new THREE.Mesh(geometry, material);

    // Orienter le halo comme le disque
    this.halo.rotation.x = Math.PI / 2;

    this.mesh.add(this.halo);
  }

  /**
   * Ajoute une lumière ambiante à la faille
   */
  addAmbientLight() {
    // Convertir la teinte HSL en couleur RGB pour la lumière
    const color = new THREE.Color(`hsl(${this.baseHue}, 100%, 60%)`);

    // Créer une lumière ponctuelle
    this.light = new THREE.PointLight(color, 1.5, this.size * 10);
    this.mesh.add(this.light);
  }

  /**
   * Planifie le développement progressif de la faille
   * @override
   */
  scheduleDevelopment() {
    // Utiliser la file d'attente pour améliorer progressivement
    const taskQueue = this.getTaskQueue();

    // Amélioration niveau 1: Effets visuels de base
    taskQueue.addTask(() => {
      if (!this.mesh) return false; // Faille déjà détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `rift-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Effets avancés et particules
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Faille déjà détruite

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `rift-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore la faille à une qualité moyenne (première étape)
   */
  upgradeToMediumQuality() {
    // Améliorer le disque central
    this.upgradeDiskToMedium();

    // Améliorer le halo d'énergie
    this.upgradeHaloToMedium();

    // Ajouter un anneau d'énergie interne
    this.addEnergyRing();

    // Améliorer l'éclairage
    this.upgradeLight();
  }

  /**
   * Améliore le disque central à une qualité moyenne
   */
  upgradeDiskToMedium() {
    if (!this.disk) return;

    // Supprimer l'ancien disque
    this.mesh.remove(this.disk);
    if (this.disk.geometry) this.disk.geometry.dispose();
    if (this.disk.material) this.disk.material.dispose();

    // Créer un nouveau disque avec plus de segments
    const geometry = new THREE.CircleGeometry(this.size, 64);

    // Créer une texture pour le disque (sur Canvas)
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 512;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture du vortex
    this.generateVortexTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Matériau amélioré avec texture et émission
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: new THREE.Color(`hsl(${this.baseHue}, 70%, 50%)`),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });

    this.disk = new THREE.Mesh(geometry, material);
    this.disk.rotation.x = Math.PI / 2;

    // Ajouter une rotation de texture pour l'animation
    this.disk.userData.texAnimSpeed = 0.001;

    this.mesh.add(this.disk);
  }

  /**
   * Améliore le halo d'énergie à une qualité moyenne
   */
  upgradeHaloToMedium() {
    if (!this.halo) return;

    // Supprimer l'ancien halo
    this.mesh.remove(this.halo);
    if (this.halo.geometry) this.halo.geometry.dispose();
    if (this.halo.material) this.halo.material.dispose();

    // Créer un nouveau halo avec plus de segments
    const geometry = new THREE.RingGeometry(this.size * 1.1, this.size * 1.7, 64);

    // Créer une texture pour le halo (sur Canvas)
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 512;
    textureCanvas.height = 64;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture du halo
    this.generateHaloTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Répéter la texture sur l'anneau
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 1);

    // Matériau amélioré avec texture et émission
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: new THREE.Color(`hsl(${this.baseHue}, 90%, 70%)`),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });

    this.halo = new THREE.Mesh(geometry, material);
    this.halo.rotation.x = Math.PI / 2;

    // Ajouter une rotation de texture pour l'animation
    this.halo.userData.texAnimSpeed = 0.002;

    this.mesh.add(this.halo);
  }

  /**
   * Ajoute un anneau d'énergie au centre
   */
  addEnergyRing() {
    // Anneau intérieur plus fin
    const geometry = new THREE.RingGeometry(this.size * 0.8, this.size * 0.9, 48);

    // Matériau lumineux pour l'anneau d'énergie
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(`hsl(${this.baseHue + 30}, 100%, 80%)`),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });

    this.energyRing = new THREE.Mesh(geometry, material);
    this.energyRing.rotation.x = Math.PI / 2;

    this.mesh.add(this.energyRing);
  }

  /**
   * Améliore l'éclairage de la faille
   */
  upgradeLight() {
    // Supprimer l'ancienne lumière
    if (this.light) {
      this.mesh.remove(this.light);
    }

    // Convertir la teinte HSL en couleur RGB pour la lumière
    const color = new THREE.Color(`hsl(${this.baseHue}, 100%, 60%)`);

    // Créer une lumière ponctuelle plus intense
    this.light = new THREE.PointLight(color, 2, this.size * 15);

    // Ajouter une légère variation d'intensité
    this.light.userData.intensityVariation = 0.3;
    this.light.userData.intensitySpeed = 1.0;
    this.light.userData.baseIntensity = 2;

    this.mesh.add(this.light);
  }

  /**
   * Améliore la faille à une qualité élevée (dernière étape)
   */
  upgradeToHighQuality() {
    // Améliorer le disque central
    this.upgradeDiskToHigh();

    // Améliorer le halo
    this.upgradeHaloToHigh();

    // Ajouter un système de particules
    this.addParticleSystem();

    // Ajouter des jets d'énergie
    this.addEnergyJets();

    // Ajouter des distorsions
    this.addDistortionWaves();
  }

  /**
   * Améliore le disque central à une qualité élevée
   */
  upgradeDiskToHigh() {
    if (!this.disk) return;

    // Supprimer l'ancien disque
    this.mesh.remove(this.disk);
    if (this.disk.geometry) this.disk.geometry.dispose();
    if (this.disk.material) this.disk.material.dispose();

    // Créer un nouveau disque avec plus de segments
    const geometry = new THREE.CircleGeometry(this.size, 96);

    // Créer une texture détaillée pour le disque
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 1024;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture du vortex détaillée
    this.generateDetailedVortexTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Matériau avancé avec texture et émission
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: new THREE.Color(`hsl(${this.baseHue}, 80%, 60%)`),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending
    });

    this.disk = new THREE.Mesh(geometry, material);
    this.disk.rotation.x = Math.PI / 2;

    // Ajouter une rotation de texture pour l'animation
    this.disk.userData.texAnimSpeed = 0.0015;

    this.mesh.add(this.disk);
  }

  /**
   * Améliore le halo à une qualité élevée
   */
  upgradeHaloToHigh() {
    if (!this.halo) return;

    // Supprimer l'ancien halo
    this.mesh.remove(this.halo);
    if (this.halo.geometry) this.halo.geometry.dispose();
    if (this.halo.material) this.halo.material.dispose();

    // Créer un nouveau halo avec plus de segments
    const geometry = new THREE.RingGeometry(this.size * 1.1, this.size * 2, 96, 3);

    // Créer une texture détaillée pour le halo
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 128;
    const texCtx = textureCanvas.getContext('2d');

    // Générer la texture du halo détaillée
    this.generateDetailedHaloTexture(texCtx, textureCanvas.width, textureCanvas.height);
    const texture = new THREE.CanvasTexture(textureCanvas);

    // Répéter la texture sur l'anneau
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(12, 1);

    // Matériau avancé avec texture et émission
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: new THREE.Color(`hsl(${this.baseHue}, 90%, 70%)`),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    this.halo = new THREE.Mesh(geometry, material);
    this.halo.rotation.x = Math.PI / 2;

    // Ajouter une rotation de texture pour l'animation
    this.halo.userData.texAnimSpeed = 0.003;

    this.mesh.add(this.halo);
  }

  /**
   * Ajoute un système de particules autour de la faille
   */
  addParticleSystem() {
    const particleCount = 500;
    const geometry = new THREE.BufferGeometry();

    // Positions des particules
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // Couleur principale et secondaire pour les particules
    const color1 = new THREE.Color(`hsl(${this.baseHue}, 100%, 70%)`);
    const color2 = new THREE.Color(`hsl(${this.baseHue + 30}, 100%, 80%)`);

    // Générer des particules en forme de tore autour du rift
    for (let i = 0; i < particleCount; i++) {
      // Position en coordonnées toriques
      const angle1 = Math.random() * Math.PI * 2;
      const angle2 = Math.random() * Math.PI * 2;
      const radiusMajor = this.size * (1.2 + Math.random() * 1.0); // Distance au centre
      const radiusMinor = this.size * 0.3 * Math.random(); // Épaisseur du tore

      // Calculer position dans l'espace 3D
      positions[i * 3] = (radiusMajor + radiusMinor * Math.cos(angle2)) * Math.cos(angle1);
      positions[i * 3 + 1] = radiusMinor * Math.sin(angle2);
      positions[i * 3 + 2] = (radiusMajor + radiusMinor * Math.cos(angle2)) * Math.sin(angle1);

      // Couleur interpolée entre les deux couleurs
      const colorMix = Math.random();
      colors[i * 3] = color1.r * (1 - colorMix) + color2.r * colorMix;
      colors[i * 3 + 1] = color1.g * (1 - colorMix) + color2.g * colorMix;
      colors[i * 3 + 2] = color1.b * (1 - colorMix) + color2.b * colorMix;

      // Taille variable des particules
      sizes[i] = Math.random() * 2 + 1;
    }

    // Ajouter les attributs à la géométrie
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Créer un matériau pour les particules
    const material = new THREE.PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    // Créer le système de particules
    this.particles = new THREE.Points(geometry, material);

    // Ajouter les données d'animation
    this.particles.userData.rotationSpeed = 0.1;
    this.particles.userData.flowSpeed = 0.2;
    this.particles.userData.originalPositions = positions.slice();

    this.mesh.add(this.particles);
  }

  /**
   * Ajoute des jets d'énergie sortant du centre
   */
  addEnergyJets() {
    // Groupe pour contenir les jets
    this.energyJets = new THREE.Group();
    this.mesh.add(this.energyJets);

    // Nombre de jets (2-4)
    const jetCount = 2 + Math.floor(Math.random() * 3);

    for (let i = 0; i < jetCount; i++) {
      // Angle aléatoire dans le plan du disque
      const angle = (i / jetCount) * Math.PI * 2;

      // Créer le jet avec des cônes empilés
      const jet = this.createJet();

      // Positionner et orienter le jet
      jet.position.set(
        Math.cos(angle) * this.size * 0.5,
        0,
        Math.sin(angle) * this.size * 0.5
      );

      // Orienter le jet vers l'extérieur
      jet.lookAt(
        Math.cos(angle) * this.size * 2,
        (Math.random() - 0.5) * this.size,
        Math.sin(angle) * this.size * 2
      );

      // Stocker l'angle pour l'animation
      jet.userData.angle = angle;
      jet.userData.pulseSpeed = 0.5 + Math.random() * 0.5;
      jet.userData.length = 1 + Math.random() * 0.5;

      this.energyJets.add(jet);
    }
  }

  /**
   * Crée un jet d'énergie
   * @returns {THREE.Group} Le jet d'énergie
   */
  createJet() {
    const jetGroup = new THREE.Group();
    const segments = 5; // Nombre de segments dans le jet

    // Couleur du jet (variante de la couleur de base)
    const jetColor = new THREE.Color(`hsl(${this.baseHue + 20}, 100%, 75%)`);

    // Créer des segments de cône de plus en plus grands
    for (let i = 0; i < segments; i++) {
      const segmentLength = this.size * 0.5;
      const radiusStart = this.size * 0.05 * (i / segments);
      const radiusEnd = this.size * 0.05 * ((i + 1) / segments);

      const geometry = new THREE.CylinderGeometry(
        radiusEnd, // rayon haut
        radiusStart, // rayon bas
        segmentLength, // hauteur
        12, // segments radiaux
        1, // segments hauteur
        true // ouvert
      );

      // Matériau émissif avec transparence
      const material = new THREE.MeshBasicMaterial({
        color: jetColor,
        transparent: true,
        opacity: 0.7 * (1 - i / segments), // Plus transparent vers la fin
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });

      const segment = new THREE.Mesh(geometry, material);

      // Positionner le segment
      segment.position.y = segmentLength * (i + 0.5);
      segment.rotation.x = Math.PI / 2;

      jetGroup.add(segment);
    }

    return jetGroup;
  }

  /**
   * Ajoute des ondes de distorsion autour de la faille
   */
  addDistortionWaves() {
    // Groupe pour contenir les ondes
    this.distortionWaves = new THREE.Group();
    this.mesh.add(this.distortionWaves);

    // Créer plusieurs anneaux pour les ondes
    const waveCount = 3;

    for (let i = 0; i < waveCount; i++) {
      // Taille croissante pour chaque onde
      const waveSize = this.size * (1.5 + i * 0.5);

      // Créer un anneau très fin
      const geometry = new THREE.RingGeometry(
        waveSize - 0.05 * this.size,
        waveSize + 0.05 * this.size,
        64
      );

      // Matériau subtil pour l'effet de distorsion
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(`hsl(${this.baseHue - 30}, 70%, 70%)`),
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });

      const wave = new THREE.Mesh(geometry, material);
      wave.rotation.x = Math.PI / 2;

      // Données pour l'animation
      wave.userData.pulseSpeed = 0.2 + i * 0.1;
      wave.userData.baseSize = waveSize;
      wave.userData.expandFactor = 0.2;

      this.distortionWaves.add(wave);
    }
  }

  /**
   * Génère une texture simple de vortex pour le disque
   */
  generateVortexTexture(ctx, width, height) {
    // Fond transparent
    ctx.clearRect(0, 0, width, height);

    // Centre du vortex
    const centerX = width / 2;
    const centerY = height / 2;

    // Dessiner les spirales du vortex
    for (let radius = 0; radius < width / 2; radius += 2) {
      // Variation de couleur avec le rayon
      const hue = this.baseHue + (radius / (width / 2)) * 30;
      const normalizedRadius = radius / (width / 2);
      const alpha = Math.max(0, 1 - normalizedRadius * 1.2);

      if (alpha > 0) {
        ctx.strokeStyle = `hsla(${hue}, 80%, 60%, ${alpha})`;
        ctx.lineWidth = 2;

        ctx.beginPath();

        // Dessiner un cercle spiralé
        for (let angle = 0; angle < Math.PI * 8; angle += 0.03) {
          const spiralRadius = (radius * angle) / 10;
          if (spiralRadius > width / 2) break;

          const x = centerX + Math.cos(angle) * spiralRadius;
          const y = centerY + Math.sin(angle) * spiralRadius;

          if (angle === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      }
    }

    // Ajouter un éclat central
    const gradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, width / 4
    );
    gradient.addColorStop(0, `hsla(${this.baseHue + 20}, 100%, 90%, 0.9)`);
    gradient.addColorStop(0.5, `hsla(${this.baseHue + 10}, 90%, 70%, 0.5)`);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Génère une texture simple pour le halo
   */
  generateHaloTexture(ctx, width, height) {
    // Fond transparent
    ctx.clearRect(0, 0, width, height);

    // Créer un dégradé horizontal
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, `hsla(${this.baseHue - 10}, 90%, 60%, 0.1)`);
    gradient.addColorStop(0.5, `hsla(${this.baseHue}, 90%, 70%, 0.9)`);
    gradient.addColorStop(1, `hsla(${this.baseHue + 10}, 90%, 60%, 0.1)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des variations pour un effet d'énergie
    for (let x = 0; x < width; x += 4) {
      // Hauteur variable
      const noiseVal = Math.sin(x * 0.1) * 0.5 + 0.5;
      const h = Math.floor(height * (0.5 + noiseVal * 0.5));

      // Couleur avec variation
      const hue = this.baseHue + Math.sin(x * 0.05) * 20;
      ctx.fillStyle = `hsla(${hue}, 100%, 80%, 0.7)`;

      ctx.fillRect(x, height / 2 - h / 2, 3, h);
    }
  }

  /**
   * Génère une texture détaillée pour le vortex
   */
  generateDetailedVortexTexture(ctx, width, height) {
    // Fond transparent
    ctx.clearRect(0, 0, width, height);

    // Centre du vortex
    const centerX = width / 2;
    const centerY = height / 2;

    // Dessiner un fond de base pour le trou noir (dégradé radial)
    const bgGradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, width / 2
    );
    bgGradient.addColorStop(0, `hsla(${this.baseHue + 40}, 100%, 15%, 1)`);
    bgGradient.addColorStop(0.4, `hsla(${this.baseHue + 20}, 90%, 5%, 0.9)`);
    bgGradient.addColorStop(0.7, `hsla(${this.baseHue}, 80%, 2%, 0.7)`);
    bgGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Dessiner plusieurs couches de spirales avec différentes fréquences
    for (let layer = 0; layer < 3; layer++) {
      const layerRadiusScale = 1 - layer * 0.2; // Réduire le rayon à chaque couche
      const layerAlphaScale = 1 - layer * 0.3; // Réduire l'opacité à chaque couche
      const spiralCount = 5 + layer * 3; // Plus de spirales à chaque couche
      const hueOffset = layer * 15; // Variation de teinte par couche

      // Dessiner les spirales de cette couche
      for (let i = 0; i < spiralCount; i++) {
        const startAngle = (i / spiralCount) * Math.PI * 2;
        const spiralHue = this.baseHue + hueOffset + (i / spiralCount) * 30;

        ctx.strokeStyle = `hsla(${spiralHue}, 90%, 70%, ${0.7 * layerAlphaScale})`;
        ctx.lineWidth = 3;

        ctx.beginPath();

        // Dessiner une spirale logarithmique
        for (let t = 0; t < 15; t += 0.05) {
          const radius = 10 * Math.pow(Math.E, 0.2 * t) * layerRadiusScale;
          if (radius > width / 2) break;

          const angle = startAngle + t;
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;

          if (t === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      }
    }

    // Ajouter un puissant éclat central
    const centerGlow = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, width / 3
    );
    centerGlow.addColorStop(0, `hsla(${this.baseHue + 40}, 100%, 95%, 1)`);
    centerGlow.addColorStop(0.4, `hsla(${this.baseHue + 20}, 100%, 80%, 0.8)`);
    centerGlow.addColorStop(0.7, `hsla(${this.baseHue}, 90%, 60%, 0.4)`);
    centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, width, height);

    // Ajouter des particules d'énergie
    for (let i = 0; i < 100; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * width / 2.5;

      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      const particleSize = 1 + Math.random() * 3;
      const particleHue = this.baseHue + Math.random() * 60 - 20;

      ctx.fillStyle = `hsla(${particleHue}, 100%, 90%, ${1 - distance / (width/2)})`;
      ctx.beginPath();
      ctx.arc(x, y, particleSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Génère une texture détaillée pour le halo
   */
  generateDetailedHaloTexture(ctx, width, height) {
    // Fond transparent
    ctx.clearRect(0, 0, width, height);

    // Créer un dégradé horizontal de base
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, `hsla(${this.baseHue - 20}, 90%, 60%, 0.1)`);
    gradient.addColorStop(0.5, `hsla(${this.baseHue}, 95%, 75%, 0.9)`);
    gradient.addColorStop(1, `hsla(${this.baseHue + 20}, 90%, 60%, 0.1)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Ajouter un pattern de flux d'énergie plus complexe
    const centerY = height / 2;

    // Plusieurs fréquences pour un effet plus organique
    for (let x = 0; x < width; x++) {
      const freq1 = 0.01;
      const freq2 = 0.05;
      const freq3 = 0.2;

      // Combiner plusieurs ondes sinusoïdales
      const wave1 = Math.sin(x * freq1) * height * 0.3;
      const wave2 = Math.sin(x * freq2) * height * 0.15;
      const wave3 = Math.sin(x * freq3) * height * 0.05;

      const waveHeight = wave1 + wave2 + wave3;

      // Hauteur variable
      const h = height * 0.6 + waveHeight;

      // Variation de couleur le long de la vague
      const hue = this.baseHue + Math.sin(x * 0.01) * 20;
      const saturation = 90 + Math.sin(x * 0.03) * 10;
      const lightness = 70 + Math.sin(x * 0.02) * 15;

      ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, 0.8)`;

      // Dessiner une ligne verticale pour cette position x
      ctx.fillRect(x, centerY - h / 2, 1, h);
    }

    // Ajouter des points lumineux
    for (let i = 0; i < width / 4; i++) {
      const x = Math.random() * width;
      const y = centerY + (Math.random() - 0.5) * height * 0.8;

      const particleSize = 1 + Math.random() * 2;
      const particleHue = this.baseHue + Math.random() * 40 - 20;

      ctx.fillStyle = `hsla(${particleHue}, 100%, 90%, 0.9)`;
      ctx.beginPath();
      ctx.arc(x, y, particleSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Met à jour l'animation de la faille dimensionnelle
   * @param {Number} delta - Temps écoulé depuis la dernière mise à jour
   * @override
   */
  update(delta) {
    super.update(delta);

    // Temps global (pour les animations)
    this.time = (this.time || 0) + delta;

    // Animer la rotation du disque
    if (this.disk) {
      this.disk.rotation.z += this.rotationSpeed * delta;

      // Animer la texture si présente
      if (this.disk.material && this.disk.material.map && this.disk.userData.texAnimSpeed) {
        this.disk.material.map.rotation += this.disk.userData.texAnimSpeed * delta;
        this.disk.material.map.needsUpdate = true;
      }
    }

    // Animer le halo
    if (this.halo) {
      // Rotation en sens inverse
      this.halo.rotation.z -= this.rotationSpeed * 0.5 * delta;

      // Animer la texture si présente
      if (this.halo.material && this.halo.material.map && this.halo.userData.texAnimSpeed) {
        this.halo.material.map.offset.x += this.halo.userData.texAnimSpeed * delta;
        this.halo.material.map.needsUpdate = true;
      }
    }

    // Animer l'anneau d'énergie
    if (this.energyRing) {
      this.energyRing.rotation.z += this.rotationSpeed * 1.5 * delta;

      // Pulsation de l'anneau
      const pulseFactor = Math.sin(this.time * this.pulseSpeed) * this.pulseAmplitude + 1;
      this.energyRing.scale.set(pulseFactor, pulseFactor, 1);
    }

    // Animer la lumière
    if (this.light && this.light.userData.intensityVariation) {
      const intensityPulse = Math.sin(this.time * this.light.userData.intensitySpeed) *
                              this.light.userData.intensityVariation + 1;

      this.light.intensity = this.light.userData.baseIntensity * intensityPulse;
    }

    // Animer les particules
    if (this.particles) {
      // Rotation du système de particules
      this.particles.rotation.y += this.particles.userData.rotationSpeed * delta;

      // Animation des particules individuelles
      if (this.particles.geometry && this.particles.geometry.attributes.position) {
        const positions = this.particles.geometry.attributes.position.array;
        const originalPositions = this.particles.userData.originalPositions;

        for (let i = 0; i < positions.length / 3; i++) {
          // Déplacer les particules de manière cyclique (vers le centre puis retour)
          const particleIndex = i * 3;

          // Facteur cyclique (0-1-0)
          const cycleFactor = Math.abs(Math.sin(this.time * this.energyFlowSpeed + i * 0.1));

          // Position originale
          const origX = originalPositions[particleIndex];
          const origY = originalPositions[particleIndex + 1];
          const origZ = originalPositions[particleIndex + 2];

          // Distance au centre
          const distanceToCenter = Math.sqrt(origX * origX + origY * origY + origZ * origZ);

          // Facteur d'échelle (plus petit quand particule près du centre)
          const scaleFactor = 0.5 + cycleFactor * 0.5;

          // Nouvelle position
          positions[particleIndex] = origX * scaleFactor;
          positions[particleIndex + 1] = origY * scaleFactor;
          positions[particleIndex + 2] = origZ * scaleFactor;
        }

        // Mettre à jour la géométrie
        this.particles.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Animer les jets d'énergie
    if (this.energyJets) {
      for (let i = 0; i < this.energyJets.children.length; i++) {
        const jet = this.energyJets.children[i];

        // Pulsation
        const pulseFactor = Math.sin(this.time * jet.userData.pulseSpeed) * 0.2 + 1;
        jet.scale.set(pulseFactor, jet.userData.length, pulseFactor);

        // Légère rotation
        jet.rotation.z = Math.sin(this.time * 0.5) * 0.1;
      }
    }

    // Animer les ondes de distorsion
    if (this.distortionWaves) {
      for (let i = 0; i < this.distortionWaves.children.length; i++) {
        const wave = this.distortionWaves.children[i];

        // Expansion et contraction
        const sizeFactor = 1 + Math.sin(this.time * wave.userData.pulseSpeed) * wave.userData.expandFactor;

        // Nouvelle taille
        const newSize = wave.userData.baseSize * sizeFactor;

        // Mettre à jour la géométrie si nécessaire
        if (Math.abs(wave.geometry.parameters.outerRadius - newSize) > 0.01) {
          // Supprimer l'ancienne géométrie
          wave.geometry.dispose();

          // Créer une nouvelle géométrie avec la taille mise à jour
          wave.geometry = new THREE.RingGeometry(
            newSize - 0.05 * this.size,
            newSize + 0.05 * this.size,
            64
          );
        }

        // Faire tourner l'onde
        wave.rotation.z += 0.1 * delta * (i % 2 === 0 ? 1 : -1);
      }
    }
  }
}
