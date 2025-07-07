import * as THREE from 'three';
import { BasePlanet } from '../core/BasePlanet';
import { materialFactory } from '../utils/MaterialFactory';
import { textureLoader } from '../utils/TextureLoader';

/**
 * Classe spécialisée pour la création de planètes similaires à la Terre
 * Responsabilité unique : Créer et configurer des planètes de type terrestre
 */
export class EarthLikePlanet extends BasePlanet {
  constructor(size, options = {}, config = {}) {
    super(size, options, config);

    // Configuration spécifique aux planètes terrestres
    this.hasAtmosphere = config.hasAtmosphere !== undefined ? config.hasAtmosphere : true;
    this.hasClouds = config.hasClouds !== undefined ? config.hasClouds : true;
    this.hasOcean = config.hasOcean !== undefined ? config.hasOcean : true;
    this.landMassRatio = config.landMassRatio || 0.7; // Proportion de terres/océans
    this.atmosphereColor = config.atmosphereColor || 0x88aaff;
    this.cloudDensity = config.cloudDensity || 0.4;

    // Configuration des textures par défaut
    this.texturePaths = {
      diffuse: config.textures?.diffuse || '/assets/textures/planets/earth/diffuse.jpg',
      normal: config.textures?.normal || '/assets/textures/planets/earth/normal.jpg',
      specular: config.textures?.specular || '/assets/textures/planets/earth/specular.jpg',
      clouds: config.textures?.clouds || '/assets/textures/planets/earth/clouds.jpg',
      nightLights: config.textures?.nightLights || '/assets/textures/planets/earth/night_lights.jpg'
    };
  }

  /**
   * Initialise la planète avec tous ses composants
   * @returns {THREE.Group} - Groupe contenant la planète
   */
  async initialize() {
    await this.createPlanetBody();

    if (this.hasAtmosphere) {
      this.createAtmosphere();
    }

    if (this.hasClouds) {
      await this.createClouds();
    }

    return this.group;
  }

  /**
   * Crée le corps principal de la planète
   */
  async createPlanetBody() {
    // Créer la géométrie de base
    const geometry = this.createBaseGeometry();

    // Charger les textures
    const textures = await textureLoader.loadPlanetTextures(this.texturePaths);

    // Créer le matériau
    const materialOptions = {
      color: 0xffffff,
      roughness: 0.4,
      metalness: 0.1,
    };

    const material = await materialFactory.createPlanetMaterial({
      materialType: 'standard',
      materialOptions: materialOptions,
      textures: textures
    });

    // Créer le mesh
    const planetMesh = new THREE.Mesh(geometry, material);
    planetMesh.name = 'PlanetBody';
    planetMesh.castShadow = true;
    planetMesh.receiveShadow = true;

    // Ajouter au groupe
    this.group.add(planetMesh);

    // Si la planète a des océans, ajouter une couche d'eau
    if (this.hasOcean) {
      await this.createOcean();
    }

    // Si la planète a des lumières nocturnes, les ajouter
    if (textures.nightLights) {
      await this.createNightLights(textures.nightLights);
    }
  }

  /**
   * Crée la couche d'océan
   */
  async createOcean() {
    // Créer un océan légèrement plus grand que la planète
    const oceanSize = this.size * 1.01;
    const geometry = new THREE.SphereGeometry(oceanSize, this.segments, this.segments);

    // Créer le matériau de l'océan avec des propriétés physiques
    const oceanMaterial = materialFactory.createPhysicalMaterial({
      color: 0x0077be,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 0.85,
      side: THREE.FrontSide
    });

    const oceanMesh = new THREE.Mesh(geometry, oceanMaterial);
    oceanMesh.name = 'Ocean';

    this.group.add(oceanMesh);
  }

  /**
   * Crée la couche d'atmosphère
   */
  createAtmosphere() {
    // Créer une atmosphère plus grande que la planète
    const atmosphereSize = this.size * 1.05;
    const geometry = new THREE.SphereGeometry(atmosphereSize, this.segments, this.segments);

    // Créer le matériau de l'atmosphère
    const atmosphereMaterial = materialFactory.createAtmosphereMaterial({
      color: this.atmosphereColor,
      opacity: 0.2
    });

    const atmosphereMesh = new THREE.Mesh(geometry, atmosphereMaterial);
    atmosphereMesh.name = 'Atmosphere';

    this.group.add(atmosphereMesh);
  }

  /**
   * Crée la couche de nuages
   */
  async createClouds() {
    // Taille légèrement plus grande que la planète
    const cloudsSize = this.size * 1.02;
    const geometry = new THREE.SphereGeometry(cloudsSize, this.segments, this.segments);

    // Charger la texture des nuages
    const cloudTexture = await textureLoader.load(this.texturePaths.clouds);

    // Créer le matériau des nuages
    const cloudsMaterial = new THREE.MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: this.cloudDensity,
      alphaTest: 0.1
    });

    const cloudsMesh = new THREE.Mesh(geometry, cloudsMaterial);
    cloudsMesh.name = 'Clouds';

    // Les nuages ont une rotation indépendante
    this.group.userData.cloudsRotationSpeed = this.config.cloudsRotationSpeed || 0.0004;
    this.group.userData.cloudsMesh = cloudsMesh;

    this.group.add(cloudsMesh);
  }

  /**
   * Crée l'effet de lumières nocturnes
   * @param {THREE.Texture} nightLightsTexture - Texture des lumières nocturnes
   */
  async createNightLights(nightLightsTexture) {
    const geometry = new THREE.SphereGeometry(this.size * 1.001, this.segments, this.segments);

    const nightLightsMaterial = new THREE.MeshBasicMaterial({
      map: nightLightsTexture,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    const nightLightsMesh = new THREE.Mesh(geometry, nightLightsMaterial);
    nightLightsMesh.name = 'NightLights';

    this.group.add(nightLightsMesh);
  }

  /**
   * Mise à jour du niveau de détail de la planète
   * @param {number} segments - Nouveau nombre de segments
   */
  updateLOD(segments) {
    super.updateLOD(segments);

    // Mettre à jour les géométries de tous les composants
    const updateMeshGeometry = (meshName, scale = 1.0) => {
      const mesh = this.group.children.find(child => child.name === meshName);
      if (mesh) {
        const newGeometry = new THREE.SphereGeometry(this.size * scale, segments, segments);
        mesh.geometry.dispose();
        mesh.geometry = newGeometry;
      }
    };

    // Mettre à jour tous les composants
    updateMeshGeometry('PlanetBody');
    updateMeshGeometry('Ocean', 1.01);
    updateMeshGeometry('Atmosphere', 1.05);
    updateMeshGeometry('Clouds', 1.02);
    updateMeshGeometry('NightLights', 1.001);
  }

  /**
   * Libère les ressources utilisées par la planète
   */
  dispose() {
    super.dispose();

    // Libérer les géométries et matériaux
    this.group.children.forEach(child => {
      if (child.geometry) {
        child.geometry.dispose();
      }
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(mat => mat.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }
}
