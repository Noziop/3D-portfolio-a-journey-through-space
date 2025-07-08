import * as THREE from 'three';
import Planet from '../Planet';
import { PlanetsConfig } from '@planets/models/planets.config';

/**
 * Classe spécifique pour les planètes cristallines
 * Planètes exotiques formées de cristaux brillants et de formations géométriques
 */
export default class CrystallinePlanet extends Planet {
  /**
   * Crée une planète cristalline
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète
   */
  constructor(position, size) {
    super('crystalline', position, size);

    // Propriétés spécifiques aux planètes cristallines
    this.hasAtmosphere = true;
    this.hasClouds = false;
    this.rotationSpeed = PlanetsConfig.typeSpecific.crystalline.rotationSpeed.min;
    this.emissiveIntensity = 0.3; // Luminescence des cristaux
    this.crystalColors = this.generateCrystalColors();

    // Créer le placeholder initial
    this.createPlaceholder();

    // Planifier le développement progressif
    this.scheduleDevelopment();
  }

  /**
   * Génère une palette de couleurs pour les cristaux de cette planète
   * @returns {Object} Couleurs principales et secondaires des cristaux
   */
  generateCrystalColors() {
    // Utiliser l'ID de la planète pour générer des couleurs cohérentes
    const idHash = this.hashString(this.id || 'default');

    // Base aléatoire pour la teinte principale
    const baseHue = (idHash % 360);

    // Palette de couleurs harmonieuses
    return {
      primary: new THREE.Color(`hsl(${baseHue}, 70%, 60%)`),
      secondary: new THREE.Color(`hsl(${(baseHue + 30) % 360}, 80%, 65%)`),
      tertiary: new THREE.Color(`hsl(${(baseHue + 60) % 360}, 75%, 55%)`),
      accent: new THREE.Color(`hsl(${(baseHue + 180) % 360}, 85%, 70%)`),
      glow: new THREE.Color(`hsl(${baseHue}, 90%, 75%)`)
    };
  }

  /**
   * Fonction de hachage simple pour obtenir une valeur numérique d'une chaîne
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
   * Crée le placeholder initial pour la planète
   * @override
   */
  createPlaceholder() {
    // S'assurer que crystalColors est défini
    if (!this.crystalColors) {
      this.crystalColors = this.generateCrystalColors();
    }

    // Géométrie simplifiée pour le placeholder
    const geometry = new THREE.IcosahedronGeometry(this.size, 1);

    // Matériau basique avec luminescence
    const material = new THREE.MeshBasicMaterial({
      color: this.crystalColors.primary,
      wireframe: true
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Ajouter une atmosphère subtile
    this.addSimpleAtmosphere();

    // Ajouter un effet de brillance
    this.addSimpleGlow();
  }

  /**
   * Ajoute une atmosphère simplifiée
   */
  addSimpleAtmosphere() {
    // S'assurer que crystalColors est défini
    if (!this.crystalColors) {
      this.crystalColors = this.generateCrystalColors();
    }

    const atmosphereGeometry = new THREE.SphereGeometry(
      this.size * 1.05,
      16,
      16
    );

    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: this.crystalColors.glow,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide
    });

    this.atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.mesh.add(this.atmosphere);
  }

  /**
   * Ajoute un effet de brillance simple
   */
  addSimpleGlow() {
    // S'assurer que crystalColors est défini
    if (!this.crystalColors) {
      this.crystalColors = this.generateCrystalColors();
    }

    const glowGeometry = new THREE.SphereGeometry(
      this.size * 1.1,
      16,
      16
    );

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: this.crystalColors.glow,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });

    this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.mesh.add(this.glow);
  }

  /**
   * Planifie le développement progressif de la planète
   * @override
   */
  scheduleDevelopment() {
    // Utiliser la file d'attente pour améliorer progressivement
    const taskQueue = this.taskQueue;


    taskQueue.addTask(() => {
      // Amélioration niveau 1: Surface plus détaillée
      if (!this.mesh) return false; // Planète déjà détruite

      this.upgradeToMediumQuality();
      return true;
    }, PlanetsConfig.GENERATION.PRIORITY.HIGH, `crystal-upgrade-1-${this.id}`);

    // Amélioration niveau 2: Textures et effets
    setTimeout(() => {
      taskQueue.addTask(() => {
        if (!this.mesh) return false; // Planète déjà détruite

        this.upgradeToHighQuality();
        return true;
      }, PlanetsConfig.GENERATION.PRIORITY.NORMAL, `crystal-upgrade-2-${this.id}`);
    }, PlanetsConfig.GENERATION.DELAY.MEDIUM);
  }

  /**
   * Améliore la planète à une qualité moyenne
   */
  upgradeToMediumQuality() {
    // Remplacer la géométrie par une version plus détaillée
    const newGeometry = new THREE.IcosahedronGeometry(this.size, 2);

    // Créer un matériau plus sophistiqué
    const material = new THREE.MeshPhongMaterial({
      color: this.crystalColors.primary,
      specular: this.crystalColors.accent,
      shininess: 100,
      emissive: this.crystalColors.glow,
      emissiveIntensity: this.emissiveIntensity * 0.5,
      flatShading: true
    });

    // Remplacer le matériau
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = material;

    // Remplacer la géométrie
    if (this.mesh.geometry) this.mesh.geometry.dispose();
    this.mesh.geometry = newGeometry;

    // Améliorer l'atmosphère
    this.upgradeAtmosphere(0.6);
  }

  /**
   * Améliore la planète à une qualité élevée
   */
  upgradeToHighQuality() {
    // Utiliser une combinaison de plusieurs formes pour créer un aspect cristallin complexe
    this.createCrystallineStructure();

    // Améliorer la brillance
    this.upgradeGlow();

    // Améliorer l'atmosphère
    this.upgradeAtmosphere(1.0);

    // Ajouter des particules lumineuses en orbite
    this.addCrystalParticles();
  }

  /**
   * Crée une structure cristalline complexe
   */
  createCrystallineStructure() {
    // Supprimer la géométrie précédente
    if (this.mesh.geometry) this.mesh.geometry.dispose();

    // Groupe pour contenir tous les éléments cristallins
    const crystalStructure = new THREE.Group();

    // Sphère centrale (noyau)
    const coreGeometry = new THREE.IcosahedronGeometry(this.size * 0.6, 3);
    const coreMaterial = new THREE.MeshPhongMaterial({
      color: this.crystalColors.primary,
      emissive: this.crystalColors.glow,
      emissiveIntensity: this.emissiveIntensity,
      specular: this.crystalColors.accent,
      shininess: 120,
      transparent: true,
      opacity: 0.9
    });

    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    crystalStructure.add(core);

    // Ajouter des cristaux externes
    this.addCrystals(crystalStructure, 12, this.size * 0.5, this.size * 0.9);

    // Remplacer le mesh principal par cette structure
    if (this.mesh.children) {
      // Préserver les enfants (atmosphère, glow, etc.)
      const children = [...this.mesh.children];

      // Pour chaque enfant, l'attacher à la nouvelle structure
      children.forEach(child => {
        this.mesh.remove(child);
        crystalStructure.add(child);
      });
    }

    // Remplacer le contenu du mesh
    this.mesh.geometry = new THREE.BufferGeometry();

    // Ajouter la structure au mesh principal
    this.mesh.add(crystalStructure);

    // Stocker la référence
    this.crystalStructure = crystalStructure;
  }

  /**
   * Ajoute des cristaux autour de la structure principale
   */
  addCrystals(parent, count, minSize, maxSize) {
    const crystalShapes = [
      // Options de géométries pour les cristaux
      () => new THREE.TetrahedronGeometry(1, 0),
      () => new THREE.OctahedronGeometry(1, 0),
      () => new THREE.IcosahedronGeometry(1, 0),
      () => new THREE.ConeGeometry(0.7, 2, 5, 1)
    ];

    for (let i = 0; i < count; i++) {
      // Position aléatoire sur une sphère
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      const radius = this.size * 0.8;

      const position = new THREE.Vector3(
        radius * Math.sin(theta) * Math.cos(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(theta)
      );

      // Taille aléatoire
      const size = minSize + Math.random() * (maxSize - minSize);

      // Forme aléatoire
      const shapeIndex = Math.floor(Math.random() * crystalShapes.length);
      const geometry = crystalShapes[shapeIndex]();
      geometry.scale(size, size, size);

      // Couleur aléatoire parmi la palette
      const colorKeys = Object.keys(this.crystalColors);
      const colorKey = colorKeys[Math.floor(Math.random() * colorKeys.length)];
      const crystalColor = this.crystalColors[colorKey];

      // Matériau
      const material = new THREE.MeshPhongMaterial({
        color: crystalColor,
        emissive: this.crystalColors.glow,
        emissiveIntensity: this.emissiveIntensity * (0.5 + Math.random() * 0.5),
        specular: this.crystalColors.accent,
        shininess: 100,
        transparent: Math.random() > 0.5,
        opacity: 0.7 + Math.random() * 0.3
      });

      // Créer le cristal
      const crystal = new THREE.Mesh(geometry, material);
      crystal.position.copy(position);

      // Orientation aléatoire
      crystal.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );

      // Ajouter au parent
      parent.add(crystal);
    }
  }

  /**
   * Améliore l'atmosphère avec un matériau plus sophistiqué
   */
  upgradeAtmosphere(intensity = 1.0) {
    if (this.atmosphere) {
      // Remplacer l'atmosphère par une version plus sophistiquée
      const atmosphereGeometry = new THREE.SphereGeometry(
        this.size * 1.2,
        32,
        32
      );

      const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: this.crystalColors.glow,
        transparent: true,
        opacity: 0.15 * intensity,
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
   * Améliore l'effet de brillance
   */
  upgradeGlow() {
    if (this.glow) {
      // Remplacer la brillance par une version plus sophistiquée
      const glowGeometry = new THREE.SphereGeometry(
        this.size * 1.4,
        32,
        32
      );

      const glowMaterial = new THREE.MeshBasicMaterial({
        color: this.crystalColors.glow,
        transparent: true,
        opacity: 0.1,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
      });

      // Libérer les anciennes ressources
      this.glow.geometry.dispose();
      this.glow.material.dispose();

      // Mettre à jour la brillance
      this.glow.geometry = glowGeometry;
      this.glow.material = glowMaterial;
    }
  }

  /**
   * Ajoute des particules cristallines en orbite
   */
  addCrystalParticles() {
    // Nombre de particules
    const particleCount = 150;

    // Géométrie pour les particules
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // Palette de couleurs pour les particules
    const colorKeys = Object.keys(this.crystalColors);

    // Remplir les tableaux de données
    for (let i = 0; i < particleCount; i++) {
      // Position aléatoire sur une sphère
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      const radius = this.size * (1.2 + Math.random() * 0.5);

      positions[i * 3] = radius * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
      positions[i * 3 + 2] = radius * Math.cos(theta);

      // Couleur aléatoire parmi la palette
      const colorKey = colorKeys[Math.floor(Math.random() * colorKeys.length)];
      const particleColor = this.crystalColors[colorKey];

      colors[i * 3] = particleColor.r;
      colors[i * 3 + 1] = particleColor.g;
      colors[i * 3 + 2] = particleColor.b;

      // Taille aléatoire
      sizes[i] = 0.1 + Math.random() * 0.5;
    }

    // Configurer la géométrie
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Matériau pour les particules
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.5,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    // Créer le système de particules
    this.particles = new THREE.Points(particleGeometry, particleMaterial);
    this.mesh.add(this.particles);

    // Stocker les données d'animation
    this.particleData = {
      rotationSpeed: 0.0003, // Vitesse de base
      initialPositions: positions.slice(), // Copie des positions initiales
      time: 0 // Compteur pour l'animation
    };
  }

  /**
   * Met à jour l'animation de la planète
   * @param {Number} delta - Temps écoulé depuis la dernière mise à jour
   * @override
   */
  update(delta) {
    super.update(delta);

    // Animation de la structure cristalline
    if (this.crystalStructure) {
      // Rotation lente de la structure interne
      this.crystalStructure.rotation.y += this.rotationSpeed * 0.3 * delta;
      this.crystalStructure.rotation.z += this.rotationSpeed * 0.1 * delta;
    }

    // Animation des particules
    if (this.particles && this.particleData) {
      // Mise à jour du temps
      this.particleData.time += delta;

      // Récupérer les positions
      const positions = this.particles.geometry.attributes.position.array;
      const initialPositions = this.particleData.initialPositions;

      // Animer chaque particule
      for (let i = 0; i < positions.length / 3; i++) {
        const i3 = i * 3;

        // Position initiale
        const x = initialPositions[i3];
        const y = initialPositions[i3 + 1];
        const z = initialPositions[i3 + 2];

        // Calculer la position actuelle avec une oscillation
        const t = this.particleData.time;
        const factor = 0.1 * Math.sin(i * 0.1 + t * 0.5);

        // Appliquer une rotation
        const angle = t * this.particleData.rotationSpeed * (1 + i * 0.001);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        positions[i3] = x * cos - z * sin + factor;
        positions[i3 + 1] = y + factor;
        positions[i3 + 2] = x * sin + z * cos + factor;
      }

      // Marquer les positions comme ayant changé
      this.particles.geometry.attributes.position.needsUpdate = true;
    }
  }

  /**
   * Libère les ressources
   * @override
   */
  dispose() {
    // Nettoyer les ressources spécifiques
    if (this.particles) {
      this.particles.geometry.dispose();
      this.particles.material.dispose();
      if (this.particles.parent) {
        this.particles.parent.remove(this.particles);
      }
      this.particles = null;
    }

    // Appeler la méthode dispose du parent
    super.dispose();
  }
}
