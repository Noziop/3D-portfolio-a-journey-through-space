// src/services/LoadingService.js
import * as THREE from 'three';
import { createStarField } from '@/components/three';
import { BoundarySystem, PlanetGenerator, RingSystem } from '@/components/three';
import { UniverseConfig } from '@/config';

export class LoadingService {
  constructor(uiController) {
    this.uiController = uiController;
    this.scene = null;
    this.camera = null;
    this.physicsWorld = null;

    // Systèmes d'univers
    this.boundarySystem = null;
    this.planetGenerator = null;
    this.ringSystem = null;

    // Gestion du chargement
    this.isLoading = false;
    this.backgroundQueue = [];
    this.isBackgroundLoading = false;
    this.planetsGenerationInProgress = false;

    // Assets chargés
    this.loadedAssets = {
      stars: null,
      boundaries: null,
      planets: [],
      rings: []
    };
  }

  async initialize() {
    console.log('Initializing loading service');
    if (this.uiController) {
      this.uiController.showLoadingScreen();
    }
    return this;
  }

  setDependencies(scene, camera, physicsWorld) {
    this.scene = scene;
    this.camera = camera;
    this.physicsWorld = physicsWorld;
    return this;
  }

  async loadInitialAssets() {
    if (!this.scene) {
      throw new Error('Scene must be set before loading assets');
    }

    try {
      this.isLoading = true;

      // 1. Introduction et préparation
      this.updateStatus('intro', 0);
      await this.sleep(200);

      // 2. Configuration de la physique
      this.updateStatus('physics', 15);
      this.configurePhysics();
      await this.sleep(100);

      // 3. Création des limites de l'univers
      this.updateStatus('boundaries', 30);
      await this.initBoundaries();

      // 4. Chargement du champ d'étoiles initial
      this.updateStatus('stars', 45);
      await this.initStars();

      // 5. Chargement des planètes initiales
      this.updateStatus('planets', 60);
      await this.initPlanets();

      // 6. Chargement des anneaux/portails
      this.updateStatus('portals', 75);
      await this.initRings();

      // 7. Finalisation
      this.updateStatus('final', 90);
      await this.sleep(100);

      // 8. Prêt !
      this.updateStatus('ready', 100);
      await this.sleep(800);

      // Cacher l'écran de chargement
      if (this.uiController) {
        this.uiController.hideLoadingScreen();
      }

      this.isLoading = false;

      // Démarrer la génération des planètes en arrière-plan après le chargement initial
      this.startBackgroundLoading();

      return this.loadedAssets;
    } catch (error) {
      console.error('Error during initial assets loading:', error);
      throw error;
    }
  }

  startBackgroundLoading() {
    if (this.isBackgroundLoading || this.planetsGenerationInProgress) {
      return;
    }

    this.isBackgroundLoading = true;
    this.planetsGenerationInProgress = true;

    // Calcul du nombre de planètes restantes à générer
    const totalCount = UniverseConfig.planets.count;
    const initialCount = UniverseConfig.planets.initialCount;
    const remaining = totalCount - initialCount;

    if (remaining <= 0) {
      this.isBackgroundLoading = false;
      this.planetsGenerationInProgress = false;
      return;
    }

    console.log(`Démarrage de la génération en arrière-plan pour ${remaining} planètes supplémentaires`);

    // Délai avant de commencer pour laisser l'interface devenir interactive
    setTimeout(() => {
      this.generatePlanetsSequentially(remaining);
    }, UniverseConfig.performance.backgroundLoadDelay || 5000);
  }

  generatePlanetsSequentially(count) {
    let generated = 0;
    let isGenerating = false;

    // Fonction pour générer une seule planète avec délai
    const generateNext = async () => {
      if (generated >= count || isGenerating) {
        if (generated >= count) {
          console.log('Génération des planètes en arrière-plan terminée');
          this.planetsGenerationInProgress = false;
          this.isBackgroundLoading = false;
        }
        return;
      }

      isGenerating = true;
      console.log(`Génération de la planète en arrière-plan ${generated+1}/${count}`);

      try {
        // Mesurer la performance
        const startTime = performance.now();

        // Générer une planète
        const planet = await this.planetGenerator.generateSinglePlanet();

        const endTime = performance.now();
        console.log(`Temps total de génération: ${(endTime - startTime).toFixed(1)}ms`);

        generated++;
        isGenerating = false;

        // Ajouter la physique après un délai supplémentaire
        setTimeout(() => {
          if (this.physicsWorld && this.physicsWorld.addPlanetPhysics && planet) {
            requestAnimationFrame(() => {
              this.physicsWorld.addPlanetPhysics(planet, this.scene);
            });
          }

          // Délai long avant la prochaine génération
          const delay = UniverseConfig.performance.planetGenerationDelay || 3000;
          setTimeout(generateNext, delay);
        }, 500);
      } catch (error) {
        console.error("Erreur lors de la génération d'une planète:", error);
        generated++;
        isGenerating = false;
        setTimeout(generateNext, 3000);
      }
    };

    // Démarrer la génération
    setTimeout(generateNext, 1000);
  }

  update(delta) {
    // Afficher occasionnellement des messages d'ambiance
    if (this.isBackgroundLoading && Math.random() < 0.001) {
      if (this.uiController) {
        this.uiController.showAmbientMessage();
      }
    }
  }

  getStars() {
    return this.loadedAssets.stars;
  }

  getBoundaries() {
    return this.loadedAssets.boundaries;
  }

  getPlanets() {
    return this.loadedAssets.planets;
  }

  getRings() {
    return this.loadedAssets.rings;
  }

  updateStatus(stage, percentage) {
    if (!this.uiController) return;

    this.uiController.updateLoadingProgress(percentage);
    this.uiController.updateLoadingStatus(stage);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async initBoundaries() {
    if (!this.scene) return null;

    this.boundarySystem = new BoundarySystem(this.scene);
    this.loadedAssets.boundaries = this.boundarySystem;

    await this.sleep(100);
    return this.boundarySystem;
  }

  async initStars() {
    if (!this.scene) return null;

    // Utiliser la fonction createStarField du StarField.js
    this.loadedAssets.stars = createStarField(this.scene);

    await this.sleep(100);
    return this.loadedAssets.stars;
  }

  async initPlanets() {
    if (!this.scene) return [];

    console.time('Initial planets generation');

    this.planetGenerator = new PlanetGenerator(this.scene);

    // Générer uniquement les planètes initiales
    const initialCount = UniverseConfig.planets.initialCount || 3;

    // Options pour les planètes simplifiées
    const options = {
      simplifiedGeometry: UniverseConfig.planets.simplifiedGeometry,
      priorityTypes: UniverseConfig.planets.priorityTypes
    };

    // Générer les planètes initiales
    this.loadedAssets.planets = this.planetGenerator.generateInitialPlanets(
      initialCount,
      UniverseConfig.universeSize,
      options
    );

    // Ajouter la physique aux planètes
    if (this.physicsWorld && this.physicsWorld.addPlanetsPhysics) {
      this.physicsWorld.addPlanetsPhysics(this.planetGenerator, this.scene);
    }

    console.timeEnd('Initial planets generation');
    await this.sleep(300);

    return this.loadedAssets.planets;
  }

  async initRings() {
    if (!this.scene) return [];

    this.ringSystem = new RingSystem(this.scene);

    // Créer les anneaux définis dans la config
    UniverseConfig.rings.forEach(ringConfig => {
      const position = new THREE.Vector3(
        ringConfig.position.x,
        ringConfig.position.y,
        ringConfig.position.z
      );

      const ring = this.ringSystem.addRing(position, {
        color: ringConfig.color
      });

      if (ringConfig.text) {
        this.ringSystem.addTextToRing(
          ring,
          ringConfig.text.top,
          ringConfig.text.bottom
        );
      }

      this.loadedAssets.rings.push(ring);
    });

    await this.sleep(200);
    return this.loadedAssets.rings;
  }

  configurePhysics() {
    if (!this.physicsWorld) return;

    // Appliquer les paramètres de la configuration
    const physicsConfig = UniverseConfig.physics;

    this.physicsWorld.setGravitationalConstant(
      physicsConfig.gravitationalConstant
    );

    this.physicsWorld.setMaxGravityDistance(
      physicsConfig.maxGravityDistance
    );

    // Mode debug si activé
    if (physicsConfig.debugMode) {
      this.physicsWorld.toggleDebugMode(this.scene);
    }
  }

  dispose() {
    this.isBackgroundLoading = false;
    this.planetsGenerationInProgress = false;
    this.backgroundQueue = [];

    // Ne pas nettoyer loadedAssets car ils sont utilisés par d'autres services
    // La responsabilité du nettoyage revient à UniverseController

    console.log('LoadingService disposed');
  }
}
