import { UniverseConfig } from '@/config';
import { BoundarySystem } from '../components/three/BoundarySystem';
import { PlanetGenerator } from '../components/three/PlanetGeneratorRefactored'; // Utiliser le nouveau générateur
import { RingSystem } from '../components/three/RingSystem';
import { PhysicsWorld } from '../services/PhysicsService';
import { resourceManager } from '../services/ResourceManager';
import { RadarHUD } from '../components/three/RadarHUD';
import * as THREE from 'three';

export class UniverseController {
  constructor(scene, camera, physicsWorld) {
    this.scene = scene;
    this.camera = camera;
    this.physicsWorld = physicsWorld;
    this.uiController = null;
    this.boundarySystem = null;
    this.planetGenerator = null;
    this.ringSystem = null;
    this.radarHUD = null;
    this.startPosition = new THREE.Vector3(0, 0, 0);
    this.planetsGenerationInProgress = false;
    this.renderer = null;
    this.spaceship = null;

    // Liste des ressources pré-chargées
    this.preloadedResources = {
      textures: [],
      models: []
    };
  }

  setRenderer(renderer) {
    this.renderer = renderer;
  }

  setSpaceship(spaceship) {
    this.spaceship = spaceship;
  }

  async initialize(uiController) {
    this.uiController = uiController;

    // Créer des méthodes sécurisées pour la gestion UI
    const safeUI = {
      showLoadingScreen: () => this.uiController?.showLoadingScreen?.(),
      hideLoadingScreen: () => this.uiController?.hideLoadingScreen?.(),
      updateLoadingProgress: (progress) => this.uiController?.updateLoadingProgress?.(progress),
      updateLoadingStatus: (status) => this.uiController?.updateLoadingStatus?.(status),
      showMessage: (msg) => this.uiController?.showMessage?.(msg),
      hideMessage: () => this.uiController?.hideMessage?.()
    };

    // Utiliser safeUI au lieu d'accéder directement à this.uiController
    safeUI.showLoadingScreen();

    // Indiquer le début du chargement
    safeUI.updateLoadingStatus(this.getRandomMessage('intro'));
    await this.sleep(200);
    safeUI.updateLoadingProgress(5);

    // Préchargement des ressources nécessaires
    safeUI.updateLoadingStatus(this.getRandomMessage('loading'));
    await this.preloadEssentialResources();
    safeUI.updateLoadingProgress(10);

    // Configurer la physique selon les paramètres globaux
    safeUI.updateLoadingStatus(this.getRandomMessage('physics'));
    this.configurePhysics();
    await this.sleep(100);
    safeUI.updateLoadingProgress(15);

    // Création des limites de l'univers
    safeUI.updateLoadingStatus(this.getRandomMessage('boundaries'));
    await this.initBoundaries();
    safeUI.updateLoadingProgress(30);

    // Génération des étoiles
    safeUI.updateLoadingStatus(this.getRandomMessage('stars'));
    await this.sleep(100);
    safeUI.updateLoadingProgress(45);

    // Création des planètes
    safeUI.updateLoadingStatus(this.getRandomMessage('planets'));
    await this.initPlanets();
    safeUI.updateLoadingProgress(75);

    // Configuration des anneaux et portails
    safeUI.updateLoadingStatus(this.getRandomMessage('portals'));
    await this.initRings();
    safeUI.updateLoadingProgress(85);

    // Création du HUD
    safeUI.updateLoadingStatus("Initialisation du radar spatial...");
    await this.initRadarHUD();
    safeUI.updateLoadingProgress(90);

    // Finalisation
    safeUI.updateLoadingStatus(this.getRandomMessage('final'));
    await this.sleep(100);
    safeUI.updateLoadingProgress(100);

    // Message final avant de commencer
    safeUI.updateLoadingStatus(this.getRandomMessage('ready'));
    await this.sleep(200);

    // Masquer l'écran de chargement
    setTimeout(() => {
      safeUI.hideLoadingScreen();

      // Lancer la génération des planètes restantes en arrière-plan
      this.generateRemainingPlanetsInBackground();

      // Lancer le chargement des ressources non essentielles en arrière-plan
      this.loadNonEssentialResourcesInBackground();
    }, 200);

    return this;
  }

  // Nouveau: Préchargement des ressources essentielles
  async preloadEssentialResources() {
    // Collecter les ressources à précharger
    const essentialResources = {
      textures: [
        // Textures prioritaires (modèle du vaisseau, planètes initiales, etc.)
        {
          url: '/src/assets/textures/planets/earth_diffuse.jpg',
          options: { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping },
          priority: 'high'
        },
        // Ajoutez d'autres textures essentielles selon vos besoins
      ],
      models: [
        // Modèle du vaisseau (priorité élevée)
        {
          url: UniverseConfig.spaceship.model.path,
          priority: 'high'
        }
        // Ajoutez d'autres modèles essentiels selon vos besoins
      ]
    };

    // Abonnement aux événements de progression
    resourceManager.onProgress(progress => {
      if (this.uiController?.updateLoadingProgress) {
        // Convertir la progression du chargement des ressources en progression globale (5-15%)
        const weightedProgress = 5 + (progress.percentage / 100) * 5;
        this.uiController.updateLoadingProgress(weightedProgress);
      }
    });

    // Déclencher le préchargement
    return resourceManager.preload(essentialResources);
  }

  // Nouveau: Chargement des ressources non essentielles en arrière-plan
  loadNonEssentialResourcesInBackground() {
    // Ressources qui peuvent être chargées après l'initialisation
    const backgroundResources = {
      textures: [
        // Pas besoin de charger une texture d'étoiles car nous utilisons StarField.js
        // {
        //   url: '/src/assets/textures/stars_background.jpg',
        //   options: { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }
        // },
        // Ajoutez d'autres textures non essentielles
      ],
      models: [
        // Modèles supplémentaires
        // Liste à compléter selon vos besoins
      ]
    };

    // Ne précharger que si nous avons des ressources à charger
    if ((backgroundResources.textures && backgroundResources.textures.length > 0) ||
        (backgroundResources.models && backgroundResources.models.length > 0)) {
      // Lancer le chargement en arrière-plan
      setTimeout(() => {
        resourceManager.preload(backgroundResources);
      }, 3000); // Délai pour laisser le jeu démarrer en douceur
    }
  }

  // Initialisation du radar HUD
  async initRadarHUD() {
    if (!this.camera || !this.scene) return;

    const hudOptions = {
      size: 120, // Taille en pixels
      position: { x: 20, y: 20 }, // Position depuis le coin bas gauche
      opacity: 0.7,
      range: 1500, // Portée du radar en unités 3D
      planetColor: 0xff2a8a // Rose vif
    };

    this.radarHUD = new RadarHUD(this.scene, this.camera, hudOptions);

    // Si des planètes sont déjà générées, les ajouter au radar
    if (this.planetGenerator && this.planetGenerator.planets) {
      this.planetGenerator.planets.forEach(planet => {
        if (planet && planet.position) {
          // Assignation d'un ID unique si pas disponible
          const planetId = planet.uuid || `planet-${Math.random().toString(36).substr(2, 9)}`;
          this.radarHUD.addPlanet(planetId, planet.position);
        }
      });
    }

    return true;
  }

  // Méthode d'aide pour les délais
  async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Messages pour chaque étape du chargement
  getRandomMessage(stage) {
    const messages = {
      intro: [
        "Création du Big Bang...",
        "Génération des particules primordiales...",
        "Initialisation de l'espace-temps...",
        "Calibration des constantes universelles..."
      ],
      loading: [
        "Chargement des ressources essentielles...",
        "Préparation du matériel de navigation...",
        "Importation des cartographies spatiales...",
        "Configuration des systèmes embarqués..."
      ],
      physics: [
        "Installation des lois de la physique...",
        "Calibration de la constante gravitationnelle...",
        "Synchronisation des forces fondamentales...",
        "Équilibrage de la force électromagnétique..."
      ],
      boundaries: [
        "Établissement des frontières cosmiques...",
        "Définition des limites de l'univers observable...",
        "Création des barrières dimensionnelles...",
        "Stabilisation des bords de l'univers..."
      ],
      stars: [
        "Formation des étoiles et nébuleuses...",
        "Allumage des réactions thermonucléaires stellaires...",
        "Dispersion des constellations dans la voûte céleste...",
        "Création des pouponnières d'étoiles..."
      ],
      planets: [
        "Création des planètes et systèmes planétaires...",
        "Modélisation des atmosphères et écosystèmes...",
        "Organisation des orbites planétaires...",
        "Placement des lunes et satellites naturels..."
      ],
      portals: [
        "Ouverture des passages interstellaires...",
        "Stabilisation des trous de ver...",
        "Configuration des anneaux de transport spatial...",
        "Création des points de saut hyperspatial..."
      ],
      final: [
        "Finalisation de l'univers...",
        "Vérification de la cohérence cosmique...",
        "Derniers ajustements avant le grand voyage...",
        "Harmonisation des lois physiques universelles..."
      ],
      ready: [
        "Prêt à explorer l'infini...",
        "L'univers vous attend, Commandant...",
        "Vaisseau spatial en attente de vos ordres...",
        "Les étoiles sont à portée de main..."
      ]
    };

    const stageMessages = messages[stage] || messages.intro;
    const randomIndex = Math.floor(Math.random() * stageMessages.length);
    return stageMessages[randomIndex];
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

    // Autres configurations possibles
    if (physicsConfig.debugMode) {
      this.physicsWorld.toggleDebugMode(this.scene);
    }
  }

  async initBoundaries() {
    return new Promise(resolve => {
      this.boundarySystem = new BoundarySystem(this.scene);
      setTimeout(resolve, 100); // Délai artificiel pour voir la progression
    });
  }

  async initPlanets() {
    console.time('Initial planets generation');
    return new Promise(resolve => {
      this.planetGenerator = new PlanetGenerator(this.scene);

      // Générer uniquement les planètes initiales
      const initialCount = UniverseConfig.planets.initialCount || 3;

      // Options pour les planètes simplifiées
      const options = {
        simplifiedGeometry: UniverseConfig.planets.simplifiedGeometry,
        count: initialCount,
        priorityTypes: UniverseConfig.planets.priorityTypes,
        // Nouvelle option pour utiliser le gestionnaire de ressources
        resourceManager: resourceManager
      };

      // Générer les planètes initiales avec la nouvelle méthode
      this.planetGenerator.generateInitialPlanets(
        initialCount,
        UniverseConfig.universeSize,
        options
      );

      // Ajouter la physique aux planètes si physicsWorld est disponible
      if (this.physicsWorld && this.physicsWorld.addPlanetsPhysics) {
        this.physicsWorld.addPlanetsPhysics(this.planetGenerator, this.scene);
      }

      console.timeEnd('Initial planets generation');
      setTimeout(resolve, 30); // Délai plus court car on génère moins de planètes
    });
  }

  // Nouvelle méthode pour générer les planètes restantes en arrière-plan
  generateRemainingPlanetsInBackground() {
    // Éviter la double génération
    if (this.planetsGenerationInProgress) {
      console.log("Génération de planètes déjà en cours, ignoré");
      return;
    }

    // CORRECTION: Le paramètre a été déplacé dans loading.backgroundGeneration
    if (!UniverseConfig.planets.loading.backgroundGeneration) {
      console.log("Génération en arrière-plan désactivée dans la configuration");
      return;
    }

    this.planetsGenerationInProgress = true;

    // Déterminer combien de planètes restent à générer
    const totalCount = UniverseConfig.planets.loading.count;
    const initialCount = UniverseConfig.planets.loading.initialCount;
    const remaining = totalCount - initialCount;

    if (remaining <= 0) {
      console.log("Aucune planète supplémentaire à générer");
      return; // Toutes les planètes sont déjà générées
    }

    console.log(`Démarrage de la génération en arrière-plan pour ${remaining} planètes supplémentaires`);

    // Délai avant de commencer pour laisser l'interface devenir interactive
    setTimeout(() => {
      this.generatePlanetsSequentially(remaining);
    }, UniverseConfig.performance.backgroundLoadDelay || 5000);
  }

  // Méthode auxiliaire pour générer les planètes une par une
  generatePlanetsSequentially(count) {
    let generated = 0;
    let isGenerating = false;

    // Déléguer entièrement la génération au PlanetGenerator qui a une méthode spécialisée
    if (this.planetGenerator && typeof this.planetGenerator.scheduleBackgroundGeneration === 'function') {
      // Utiliser la méthode native du PlanetGenerator qui est optimisée pour cela
      console.log(`Délégation de la génération de ${count} planètes au PlanetGenerator.scheduleBackgroundGeneration`);

      // Calculer l'index de départ (nombre de planètes déjà générées)
      const startIndex = this.planetGenerator.planets.length;
      const totalCount = startIndex + count;

      // Options pour la génération en arrière-plan
      const options = {
        delay: UniverseConfig.performance.planetGenerationDelay || 3000,
        initialDelay: UniverseConfig.performance.backgroundLoadDelay || 5000,
        simplifiedGeometry: UniverseConfig.planets.simplifiedGeometry
      };

      // Utiliser la méthode spécialisée du PlanetGenerator
      this.planetGenerator.scheduleBackgroundGeneration(startIndex, totalCount, options);
      return;
    }

    // Code existant (fallback) au cas où scheduleBackgroundGeneration n'existe pas
    // Fonction pour générer une seule planète avec des délais très longs
    const generateNext = async () => {
      if (generated >= count || isGenerating) {
        if (generated >= count) {
          console.log('Génération des planètes en arrière-plan terminée');
        }
        return;
      }

      isGenerating = true;
      console.log(`Génération de la planète en arrière-plan ${generated+1}/${count}`);

      try {
        // Mesurer la performance
        const startTime = performance.now();

        // Générer une planète ultra-légère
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

          // Attendre un délai TRÈS long avant la prochaine génération
          // pour éviter toute congestion de l'interface utilisateur
          const delay = UniverseConfig.performance.planetGenerationDelay || 3000;
          setTimeout(generateNext, delay);
        }, 500);
      } catch (error) {
        console.error("Erreur lors de la génération d'une planète:", error);
        generated++;
        isGenerating = false;

        // Même en cas d'erreur, attendre avant la prochaine tentative
        setTimeout(generateNext, 3000);
      }
    };

    // Démarrer la génération avec un délai initial
    setTimeout(generateNext, 5000);
  }

  async initRings() {
    return new Promise(resolve => {
      this.ringSystem = new RingSystem(this.scene);

      // Créer les anneaux définis dans la config
      UniverseConfig.rings.forEach(ringConfig => {
        const position = new THREE.Vector3(
          ringConfig.position.x,
          ringConfig.position.y,
          ringConfig.position.z
        );

        const ring = this.ringSystem.addRing(position, {
          color: ringConfig.color,
          // Ajouter d'autres options si nécessaire
        });

        if (ringConfig.text) {
          this.ringSystem.addTextToRing(
            ring,
            ringConfig.text.top,
            ringConfig.text.bottom
          );
        }
      });

      setTimeout(resolve, 200);
    });
  }

  update(delta) {
    // Mettre à jour les systèmes
    if (this.boundarySystem) {
      this.boundarySystem.update();
    }

    if (this.ringSystem) {
      this.ringSystem.animate();
    }

    if (this.planetGenerator) {
      this.planetGenerator.animate(delta);
    }

    // Mise à jour du radar HUD
    if (this.radarHUD && this.renderer && this.spaceship) {
      // Récupérer la position et la rotation du vaisseau
      const shipPosition = this.spaceship.getPosition ? this.spaceship.getPosition() : null;
      const shipRotation = this.spaceship.getQuaternion ? this.spaceship.getQuaternion() : null;

      // Mettre à jour le radar avec la position et la rotation du vaisseau
      this.radarHUD.update(shipPosition, shipRotation);

      // Rendre le radar après la scène principale
      this.radarHUD.render(this.renderer);
    }
  }

  // Méthode pour ajouter une planète au radar
  addPlanetToRadar(planet) {
    if (this.radarHUD && planet && planet.position) {
      const planetId = planet.uuid || `planet-${Math.random().toString(36).substr(2, 9)}`;
      this.radarHUD.addPlanet(planetId, planet.position);
    }
  }

  // Méthode pour supprimer une planète du radar
  removePlanetFromRadar(planetId) {
    if (this.radarHUD && planetId) {
      this.radarHUD.removePlanet(planetId);
    }
  }

  checkBoundaries(position) {
    if (this.boundarySystem && this.uiController) {
      const status = this.boundarySystem.checkBoundary(position, this.uiController);

      if (status === 'reset') {
        return true; // Indique qu'un reset est nécessaire
      }
    }
    return false;
  }

  resetPlayerPosition(spaceship) {
    if (spaceship) {
      // Réinitialiser la position et la vitesse du vaisseau
      const body = spaceship.getBody();
      if (body) {
        body.position.copy(this.startPosition);
        body.velocity.set(0, 0, 0);
        body.angularVelocity.set(0, 0, 0);
      }

      // Notification à l'utilisateur
      if (this.uiController) {
        this.uiController.showMessage("Téléportation au point de départ");
        setTimeout(() => this.uiController.hideMessage(), 3000);
      }
    }
  }

  dispose() {
    // Nettoyer tous les systèmes lors de la destruction
    if (this.boundarySystem) {
      this.boundarySystem.dispose();
    }

    if (this.ringSystem) {
      this.ringSystem.clearAll();
    }

    if (this.planetGenerator) {
      // Supposons qu'une méthode clearAll existe
      if (typeof this.planetGenerator.clearAll === 'function') {
        this.planetGenerator.clearAll();
      }
    }

    // Nettoyer le radar HUD
    if (this.radarHUD) {
      this.radarHUD.dispose();
    }

    // Nettoyer le gestionnaire de ressources
    resourceManager.dispose();
  }
}
