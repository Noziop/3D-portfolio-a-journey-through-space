import * as THREE from 'three';
import { BasePlanet } from '../core/BasePlanet';
import { createPlanetTextureGenerator } from '../generator/PlanetTextureGenerator';

/**
 * Planète cristalline avec des formations de cristaux à la surface
 * Caractéristiques: Surface cristalline et réfléchissante, formations géométriques
 */
export class CrystallinePlanet extends BasePlanet {
  /**
   * Constructeur de la planète cristalline
   * @param {number} size - Taille de la planète
   * @param {Object} options - Options de création
   * @param {Object} config - Configuration spécifique
   */
  constructor(size, options = {}, config = {}) {
    // Appel du constructeur parent
    super(size, options, config);

    // Paramètres spécifiques pour les planètes cristallines
    this.crystalOptions = {
      // Nombre de formations cristallines à la surface
      count: options.crystalCount || config.features?.crystalFormations?.count?.min || 4,
      // Taille maximale des cristaux (relative au rayon de la planète)
      maxSize: options.crystalMaxSize || 0.15,
      // Couleur de base des cristaux
      baseColor: options.crystalColor || new THREE.Color(config.colors?.crystal || 0x88ccff),
      // Variation de couleur
      colorVariation: options.crystalColorVariation || 0.2,
      // Probabilité d'émission de lumière
      emissiveProbability: options.crystalEmissive || config.features?.crystalFormations?.emissiveProbability || 0.4,
      // Intensité d'émission
      emissiveIntensity: options.crystalEmissiveIntensity || config.features?.crystalFormations?.emissiveIntensity || 0.5
    };
  }

  /**
   * Crée le matériau principal de la planète
   * @returns {THREE.Material} - Matériau de la planète
   */
  createPlanetMaterial() {
    // Créer un générateur de textures
    const textureGenerator = createPlanetTextureGenerator({
      textureSize: this.options.textureResolution || 1024
    });

    // Palette de couleurs spécifique pour les planètes cristallines
    const crystallinePalette = [
      { color: '#1a1a3a', stop: 0.0 },  // Base sombre
      { color: '#2a2a5a', stop: 0.3 },  // Surface foncée
      { color: '#3a3a7a', stop: 0.5 },  // Surface moyenne
      { color: '#5a5a9a', stop: 0.7 },  // Surface claire
      { color: '#8a8aba', stop: 0.85 }, // Réflexions
      { color: '#aaaadd', stop: 0.95 }  // Points brillants
    ];

    // Facteur aléatoire pour garantir l'unicité
    const randomFactor = this.options.seed || Math.random();

    // Générer les textures avec des paramètres spécifiques
    const textures = textureGenerator.generatePlanetTextures('moon', {
      palette: crystallinePalette,
      randomFactor,
      noise: {
        scale: 5.0,  // Échelle plus grande pour des formations plus nettes
        octaves: 7,  // Plus d'octaves pour plus de détails
        persistence: 0.65,
        lacunarity: 2.2,
        seed: randomFactor * 1000
      },
      reliefFactor: 0.8,  // Relief moins prononcé
      normalStrength: 0.7,
      roughnessVariation: 0.4,
      minRoughness: 0.1, // Surface lisse
      maxRoughness: 0.4  // Parties rugueuses limitées
    });

    // Créer le matériau avec les textures générées
    const material = new THREE.MeshStandardMaterial({
      map: textures.diffuse,
      normalMap: textures.normal,
      roughnessMap: textures.roughness,
      metalness: 0.4,  // Aspect métallique pour les reflets
      roughness: 0.3,  // Surface globalement lisse
      envMapIntensity: 1.2  // Reflets plus intenses
    });

    // Stocker les textures pour le nettoyage
    this.textures = textures;

    return material;
  }

  /**
   * Ajoute des formations cristallines à la surface de la planète
   */
  addCrystalFormations() {
    const crystals = new THREE.Group();
    crystals.name = 'crystals';

    // Obtenir le rayon de la planète
    const radius = this.planetRadius;

    // Créer chaque formation cristalline
    for (let i = 0; i < this.crystalOptions.count; i++) {
      const crystalGroup = this.createCrystalFormation(radius);

      // Positionner aléatoirement sur la sphère
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);

      // Calculer la position sur la sphère
      const x = radius * Math.sin(theta) * Math.cos(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(theta);

      // Créer un vecteur pour la position
      const position = new THREE.Vector3(x, y, z);

      // Orienter la formation vers l'extérieur de la planète
      crystalGroup.position.copy(position);
      crystalGroup.lookAt(position.multiplyScalar(2));

      // Rotation aléatoire autour de l'axe normal
      crystalGroup.rotateOnAxis(new THREE.Vector3(0, 1, 0), Math.random() * Math.PI * 2);

      // Ajouter au groupe de cristaux
      crystals.add(crystalGroup);
    }

    // Ajouter le groupe complet à la planète
    this.group.add(crystals);
  }

  /**
   * Crée une formation cristalline individuelle
   * @param {number} planetRadius - Rayon de la planète
   * @returns {THREE.Group} - Groupe contenant la formation
   */
  createCrystalFormation(planetRadius) {
    const formationGroup = new THREE.Group();

    // Nombre de cristaux dans la formation
    const crystalCount = Math.floor(Math.random() * 5) + 3;

    // Taille maximale pour cette formation
    const maxSize = planetRadius * this.crystalOptions.maxSize * (0.5 + Math.random() * 0.5);

    // Générer une couleur de base avec variation
    const baseColor = this.crystalOptions.baseColor.clone();
    const hue = baseColor.getHSL({}).h;
    const saturation = baseColor.getHSL({}).s;
    const lightness = baseColor.getHSL({}).l;

    // Ajouter une petite variation à la couleur de base
    const variation = this.crystalOptions.colorVariation;
    const newHue = (hue + (Math.random() * variation * 2 - variation)) % 1.0;
    const newSat = Math.max(0, Math.min(1, saturation + (Math.random() * variation * 2 - variation)));
    const newLight = Math.max(0, Math.min(1, lightness + (Math.random() * variation * 2 - variation)));

    // Créer la nouvelle couleur
    const crystalColor = new THREE.Color().setHSL(newHue, newSat, newLight);

    // Déterminer si ce cristal émet de la lumière
    const isEmissive = Math.random() < this.crystalOptions.emissiveProbability;

    // Pour chaque cristal dans la formation
    for (let i = 0; i < crystalCount; i++) {
      // Déterminer la géométrie (hexagonale ou pyramidale)
      let geometry;
      if (Math.random() > 0.5) {
        // Cristal pyramidal
        geometry = new THREE.ConeGeometry(
          maxSize * (0.1 + Math.random() * 0.2), // rayon de base
          maxSize * (0.3 + Math.random() * 0.7), // hauteur
          Math.floor(Math.random() * 3) + 3      // nombre de faces (3 à 5)
        );
      } else {
        // Cristal prismatique
        geometry = new THREE.CylinderGeometry(
          maxSize * (0.05 + Math.random() * 0.1), // rayon haut
          maxSize * (0.1 + Math.random() * 0.2),  // rayon bas
          maxSize * (0.3 + Math.random() * 0.7),  // hauteur
          Math.floor(Math.random() * 3) + 3       // nombre de faces (3 à 5)
        );
      }

      // Créer le matériau avec une légère variation de couleur
      const material = new THREE.MeshStandardMaterial({
        color: crystalColor.clone().offsetHSL(0, 0, (Math.random() * 0.2 - 0.1)),
        metalness: 0.3 + Math.random() * 0.4,
        roughness: 0.1 + Math.random() * 0.3,
        transparent: true,
        opacity: 0.7 + Math.random() * 0.3,
        side: THREE.DoubleSide
      });

      // Ajouter propriétés émissives si nécessaire
      if (isEmissive) {
        material.emissive = crystalColor.clone();
        material.emissiveIntensity = this.crystalOptions.emissiveIntensity * (0.7 + Math.random() * 0.6);
      }

      // Créer le cristal
      const crystal = new THREE.Mesh(geometry, material);

      // Position aléatoire dans la formation
      crystal.position.set(
        (Math.random() - 0.5) * maxSize * 0.6,
        (Math.random() - 0.5) * maxSize * 0.6,
        (Math.random() * 0.2) * maxSize
      );

      // Rotation aléatoire
      crystal.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      // Ajouter à la formation
      formationGroup.add(crystal);
    }

    return formationGroup;
  }

  /**
   * Nettoie les ressources avant la destruction
   */
  dispose() {
    super.dispose();

    // Nettoyer spécifiquement les ressources des cristaux
    if (this.group) {
      const crystals = this.group.getObjectByName('crystals');
      if (crystals) {
        crystals.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach(mat => mat.dispose());
              } else {
                child.material.dispose();
              }
            }
          }
        });
      }
    }
  }

  /**
   * Initialise la planète avec sa géométrie et ses matériaux
   * @returns {THREE.Group} - Groupe contenant la planète
   */
  initialize() {
    // Stocker le rayon de la planète pour un accès facile
    this.planetRadius = this.size;

    // Créer la géométrie de base
    const geometry = this.createBaseGeometry();

    // Créer le matériau principal
    const material = this.createPlanetMaterial();

    // Créer le mesh principal
    this.planetMesh = new THREE.Mesh(geometry, material);
    this.planetMesh.castShadow = true;
    this.planetMesh.receiveShadow = true;
    this.planetMesh.name = 'PlanetBody';

    // Ajouter le mesh au groupe
    this.group.add(this.planetMesh);

    // Définir la position si spécifiée
    if (this.options.position) {
      this.group.position.copy(this.options.position);
    }

    // Ajouter les formations cristallines
    this.addCrystalFormations();

    // Ajouter une atmosphère subtile si configurée
    if (this.config.hasAtmosphere) {
      const atmosphereSize = this.size * (this.config.atmosphereParams?.size || 1.05);
      const atmosphereColor = this.config.atmosphereParams?.color || 0x6688aa;
      const atmosphereOpacity = this.config.atmosphereParams?.opacity || 0.25;

      const atmosphere = this.createAtmosphere(atmosphereSize, atmosphereColor, atmosphereOpacity);
      atmosphere.name = 'Atmosphere';
      this.group.add(atmosphere);
    }

    // Ajouter une légère rotation aléatoire initiale
    this.group.rotation.x = Math.random() * Math.PI;
    this.group.rotation.y = Math.random() * Math.PI;
    this.group.rotation.z = Math.random() * Math.PI;

    // Stocker la vitesse de rotation
    this.rotationSpeed = this.options.rotationSpeed || this.config.rotationSpeed || 0.001;

    // Ajouter un update callback pour la rotation
    const originalUpdateFn = this.group.onBeforeRender || (() => {});
    this.group.onBeforeRender = (renderer, scene, camera, geometry, material, group) => {
      originalUpdateFn(renderer, scene, camera, geometry, material, group);

      // Appliquer la rotation
      this.group.rotation.y += this.rotationSpeed;

      // Faire pivoter lentement les cristaux pour plus d'effet
      const crystals = this.group.getObjectByName('crystals');
      if (crystals) {
        crystals.children.forEach((formation, index) => {
          formation.rotation.y += this.rotationSpeed * 0.2 * (index % 2 === 0 ? 1 : -1);
        });
      }
    };

    return this.group;
  }

  /**
   * Crée une atmosphère simple
   * @param {number} size - Taille de l'atmosphère
   * @param {number} color - Couleur de l'atmosphère
   * @param {number} opacity - Opacité de l'atmosphère
   * @returns {THREE.Mesh} - Mesh de l'atmosphère
   */
  createAtmosphere(size, color, opacity) {
    const geometry = new THREE.SphereGeometry(size, 32, 32);
    const material = new THREE.MeshPhongMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });

    return new THREE.Mesh(geometry, material);
  }
}
