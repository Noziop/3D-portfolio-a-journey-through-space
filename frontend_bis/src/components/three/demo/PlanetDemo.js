import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import {
  initializePlanetSystem,
  createPlanetarySystem,
  planetFactory
} from '../planets';

/**
 * Classe de démonstration du système de génération de planètes
 * Montre comment utiliser l'architecture SRP pour créer et gérer des planètes 3D
 */
export class PlanetDemo {
  constructor(containerId = 'planet-demo') {
    this.containerId = containerId;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.planetManager = null;
    this.lodManager = null;
    this.planets = [];
    this.isAnimating = true;
    this.clock = new THREE.Clock();

    // Initialiser le système de planètes
    initializePlanetSystem();

    // Lier la méthode animate au contexte correct
    this.animate = this.animate.bind(this);
  }

  /**
   * Initialise la scène Three.js
   */
  async initialize() {
    // Récupérer le conteneur
    const container = document.getElementById(this.containerId);
    if (!container) {
      console.error(`Conteneur avec l'ID "${this.containerId}" non trouvé`);
      return false;
    }

    // Dimensions du conteneur
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Créer la scène
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000015);

    // Créer la caméra
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 3, 10);

    // Créer le renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    // Ajouter les contrôles orbitaux
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    // Lumières
    this.setupLights();

    // Initialiser le système planétaire
    const { planetManager, lodManager, planets, animate } = await createPlanetarySystem(
      this.scene,
      this.camera
    );

    this.planetManager = planetManager;
    this.lodManager = lodManager;
    this.planets = planets;
    this.planetAnimate = animate;

    // Ajouter une planète personnalisée
    await this.addCustomPlanet();

    // Commencer l'animation
    this.animate();

    // Gestion du redimensionnement
    window.addEventListener('resize', this.onWindowResize.bind(this));

    return true;
  }

  /**
   * Configure les lumières de la scène
   */
  setupLights() {
    // Lumière ambiante
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    this.scene.add(ambientLight);

    // Lumière directionnelle (soleil)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 3, 5);
    directionalLight.castShadow = true;

    // Configuration des ombres
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;

    this.scene.add(directionalLight);
  }

  /**
   * Ajoute une planète personnalisée à la scène
   */
  async addCustomPlanet() {
    // Créer une planète personnalisée avec la factory
    const customPlanetId = await this.planetManager.createAndAddPlanet('gasGiant', 1.5, {
      position: new THREE.Vector3(-7, 0, -2),
      hasRings: true,
      stormEnabled: false,
      mainColor: new THREE.Color(0x6688cc), // Couleur bleutée
      bandsContrast: 0.5,
      rotationSpeed: 0.0008
    });

    this.planets.push(customPlanetId);

    // Enregistrer pour la gestion du LOD
    const customPlanet = this.planetManager.getPlanet(customPlanetId);
    this.lodManager.registerPlanet(customPlanetId, customPlanet);

    return customPlanetId;
  }

  /**
   * Boucle d'animation
   */
  animate() {
    if (!this.isAnimating) return;

    requestAnimationFrame(this.animate);

    // Mettre à jour les contrôles
    this.controls.update();

    // Mettre à jour les planètes (rotation, animation, LOD)
    if (this.planetAnimate) {
      this.planetAnimate();
    }

    // Rendre la scène
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Redimensionne la scène quand la fenêtre change de taille
   */
  onWindowResize() {
    const container = document.getElementById(this.containerId);
    const width = container.clientWidth;
    const height = container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /**
   * Démarre l'animation
   */
  start() {
    this.isAnimating = true;
    this.clock.start();
    this.animate();
  }

  /**
   * Arrête l'animation
   */
  stop() {
    this.isAnimating = false;
    this.clock.stop();
  }

  /**
   * Libère les ressources utilisées
   */
  dispose() {
    // Arrêter l'animation
    this.stop();

    // Supprimer l'écouteur d'événement de redimensionnement
    window.removeEventListener('resize', this.onWindowResize);

    // Supprimer toutes les planètes
    if (this.planetManager) {
      this.planetManager.removeAllPlanets();
    }

    // Libérer les ressources du renderer
    if (this.renderer) {
      const container = document.getElementById(this.containerId);
      if (container && this.renderer.domElement) {
        container.removeChild(this.renderer.domElement);
      }
      this.renderer.dispose();
    }
  }
}

// Exportation d'une fonction pratique pour créer une démo de planètes
export function createPlanetDemo(containerId) {
  const demo = new PlanetDemo(containerId);
  demo.initialize();
  return demo;
}
