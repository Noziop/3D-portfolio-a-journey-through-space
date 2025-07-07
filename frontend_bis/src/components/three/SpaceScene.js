import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { UniverseConfig } from '@/config/universe.config';
import { createStarField, updateStarField, resizeStarField, destroyStarField } from './starfield/StarField';
import { createPlanetGenerator } from './planets/generator/PlanetGenerator';
import { createSpaceship } from './Spaceship';
import SpatialRadar from './hud/SpatialRadar';

/**
 * Classe responsable de gérer l'ensemble de la scène spatiale
 * Intègre le champ d'étoiles et le générateur de planètes
 */
export class SpaceScene {
  /**
   * Constructeur de la scène spatiale
   * @param {HTMLElement} container - Élément HTML qui contiendra le rendu
   * @param {Object} options - Options supplémentaires
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      ...options,
      planets: {
        initialCount: 5,
        maxCount: 50,
        ...options.planets
      },
      stars: {
        enabled: true,
        ...options.stars
      },
      nebula: {
        enabled: UniverseConfig.nebula?.enabled || false,
        ...options.nebula
      },
      controls: {
        enabled: true,
        ...options.controls
      },
      spaceship: {
        enabled: options.spaceship?.enabled !== undefined ? options.spaceship.enabled : true,
        ...options.spaceship
      },
      hud: {
        enabled: options.hud?.enabled !== undefined ? options.hud.enabled : true,
        radar: {
          enabled: options.hud?.radar?.enabled !== undefined ? options.hud.radar.enabled : true,
          size: options.hud?.radar?.size || 5,
          globeOpacity: options.hud?.radar?.globeOpacity || 0.15,
          planetColor: options.hud?.radar?.planetColor || 0xff2a8a,
          ...options.hud?.radar
        },
        ...options.hud
      }
    };

    // Propriétés internes
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.clock = new THREE.Clock();
    this.physicsWorld = null;

    // Objets de la scène
    this.stars = null;
    this.planetGenerator = null;
    this.nebula = null;
    this.spaceship = null;
    this.spatialRadar = null;

    // État
    this.isInitialized = false;
    this.isAnimating = false;
    this.planets = [];

    // Gestionnaire d'événements
    this.eventListeners = {};

    // Bind des méthodes
    this.animate = this.animate.bind(this);
    this.handleResize = this.handleResize.bind(this);
  }

  /**
   * Initialise la scène 3D et ses composants
   * @returns {Promise} - Promesse résolue lorsque l'initialisation est terminée
   */
  async initialize() {
    if (this.isInitialized) return;

    console.time('Space scene initialization');

    // Créer la scène Three.js
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000000, 0.00001);

    // Configurer la caméra
    const { fov, near, far, initialPosition, lookAt } = UniverseConfig.camera;
    this.camera = new THREE.PerspectiveCamera(
      fov || 60,
      this.container.clientWidth / this.container.clientHeight,
      near || 0.1,
      far || 15000
    );

    if (initialPosition) {
      this.camera.position.set(...initialPosition);
    } else {
      this.camera.position.set(0, 0, 1000);
    }

    if (lookAt) {
      this.camera.lookAt(new THREE.Vector3(...lookAt));
    } else {
      this.camera.lookAt(0, 0, 0);
    }

    // Configurer le renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: UniverseConfig.rendering?.antialias || true,
      alpha: true,
      powerPreference: 'high-performance'
    });

    this.renderer.setPixelRatio(UniverseConfig.rendering?.pixelRatio || window.devicePixelRatio);
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.shadowMap.enabled = UniverseConfig.rendering?.shadows || false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = UniverseConfig.rendering?.exposure || 1.0;
    this.container.appendChild(this.renderer.domElement);

    // Initialiser le monde physique pour le vaisseau
    if (this.options.spaceship.enabled) {
      this.initPhysicsWorld();
    }

    // Configurer les contrôles de caméra si demandés
    if (this.options.controls.enabled) {
      await this.setupControls();
    }

    // Créer le champ d'étoiles si activé
    if (this.options.stars.enabled) {
      this.stars = createStarField(this.scene);
    }

    // Créer la nébuleuse si activée
    if (this.options.nebula.enabled) {
      await this.createNebula();
    }

    // Initialiser le générateur de planètes
    this.planetGenerator = createPlanetGenerator(this.scene, this.camera);

    // Générer les planètes initiales
    if (this.options.planets.initialCount > 0) {
      try {
        const planetIds = await this.planetGenerator.initialize({
          count: this.options.planets.maxCount,
          initialCount: this.options.planets.initialCount,
          detailLevel: 'medium',
          simplifiedGeometry: true,
          priorityTypes: ['earthLike', 'iceWorld', 'gasGiant'] // Types prioritaires pour les premières planètes
        });

        this.planets = planetIds;
        this.dispatchEvent('planetsLoaded', { count: planetIds.length });
      } catch (error) {
        console.error('Erreur lors de la génération des planètes:', error);
      }
    }

    // Créer le vaisseau spatial si activé
    if (this.options.spaceship.enabled) {
      this.createSpaceship();
    }

    // Initialiser les éléments de HUD si activés
    if (this.options.hud.enabled) {
      this.initializeHUD();
    }

    // Ajouter les écouteurs d'événements
    window.addEventListener('resize', this.handleResize);

    // Démarrer l'animation
    this.isInitialized = true;
    this.startAnimation();

    console.timeEnd('Space scene initialization');

    return this;
  }

  /**
   * Initialise le monde physique avec Cannon.js
   */
  initPhysicsWorld() {
    this.physicsWorld = new CANNON.World({
      gravity: new CANNON.Vec3(0, 0, 0) // Pas de gravité dans l'espace
    });

    // Configurer la détection de collision
    this.physicsWorld.defaultContactMaterial.contactEquationStiffness = 1e6;
    this.physicsWorld.defaultContactMaterial.contactEquationRelaxation = 3;

    // Réduire la précision pour améliorer les performances
    this.physicsWorld.solver.iterations = 5;
    this.physicsWorld.solver.tolerance = 0.1;
  }

  /**
   * Crée le vaisseau spatial
   */
  createSpaceship() {
    if (!this.physicsWorld) {
      console.error("Le monde physique n'est pas initialisé");
      return;
    }

    this.spaceship = createSpaceship(this.scene, this.physicsWorld);

    // Définir la position initiale de la caméra par rapport au vaisseau
    this.spaceship.onReady(() => {
      if (this.options.spaceship.followWithCamera) {
        // Positionner la caméra derrière le vaisseau
        const shipPosition = this.spaceship.getPosition();
        const shipQuaternion = this.spaceship.getQuaternion();

        // Calculer un vecteur derrière le vaisseau
        const offset = new THREE.Vector3(0, 5, 15); // Derrière et légèrement au-dessus
        offset.applyQuaternion(shipQuaternion);

        // Positionner la caméra
        this.camera.position.copy(shipPosition).add(offset);
        this.camera.lookAt(shipPosition);

        // Si on utilise des contrôles orbitaux, mettre à jour leur cible
        if (this.controls) {
          this.controls.target.copy(shipPosition);
          this.controls.update();
        }
      }

      // Notification que le vaisseau est prêt
      this.dispatchEvent('shipReady', { ship: this.spaceship });
    });
  }

  /**
   * Initialise les éléments d'interface (HUD)
   */
  initializeHUD() {
    // Créer le radar spatial si activé
    if (this.options.hud.radar.enabled) {
      this.createSpatialRadar();
    }

    // Autres éléments de HUD peuvent être ajoutés ici
  }

  /**
   * Crée le radar spatial qui montre les planètes et le vaisseau
   */
  createSpatialRadar() {
    if (!this.scene || !this.camera) return;

    const radarOptions = {
      size: this.options.hud.radar.size,
      globeOpacity: this.options.hud.radar.globeOpacity,
      planetColor: this.options.hud.radar.planetColor,
      followCamera: this.options.hud.radar.followCamera || false,
      compassMode: true,
      position: new THREE.Vector3(
        this.options.hud.radar.position?.x || 0,
        this.options.hud.radar.position?.y || 0,
        this.options.hud.radar.position?.z || 0
      )
    };

    this.spatialRadar = new SpatialRadar(this.scene, this.camera, radarOptions);

    // Si on a des planètes déjà chargées, les ajouter au radar
    if (this.planetGenerator && this.planets.length > 0) {
      const planetObjects = this.planets.map(id => {
        const planetGroup = this.planetGenerator.manager.getPlanet(id);
        if (planetGroup) {
          return {
            id: id,
            position: planetGroup.position.clone()
          };
        }
        return null;
      }).filter(Boolean);

      this.spatialRadar.updateAllMarkers(planetObjects);
    }

    // Écouter les événements de création/suppression de planètes
    this.addEventListener('planetAdded', ({ id }) => {
      const planetGroup = this.planetGenerator.manager.getPlanet(id);
      if (planetGroup && this.spatialRadar) {
        this.spatialRadar.addPlanetMarker({
          id: id,
          position: planetGroup.position.clone()
        });
      }
    });

    this.addEventListener('planetRemoved', ({ id }) => {
      if (this.spatialRadar) {
        this.spatialRadar.removePlanetMarker(id);
      }
    });
  }

  /**
   * Configure les contrôles de caméra
   * @returns {Promise} - Promesse résolue lorsque les contrôles sont configurés
   */
  async setupControls() {
    try {
      // Import dynamique pour éviter de charger le module si non nécessaire
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.rotateSpeed = 0.8;
      this.controls.panSpeed = 0.8;
      this.controls.zoomSpeed = 1.0;
      this.controls.minDistance = 100;
      this.controls.maxDistance = 10000;

      // Configurer les limites de la caméra pour éviter de sortir de l'univers
      this.controls.maxPolarAngle = Math.PI * 0.9;

      return this.controls;
    } catch (error) {
      console.error('Erreur lors de la configuration des contrôles:', error);
      return null;
    }
  }

  /**
   * Crée une nébuleuse pour ajouter de la profondeur et de l'ambiance
   * @returns {Promise} - Promesse résolue lorsque la nébuleuse est créée
   */
  async createNebula() {
    try {
      const nebulaSize = UniverseConfig.nebula?.size || 5000;
      const density = UniverseConfig.nebula?.density || 0.3;

      // Créer un système de particules pour représenter la nébuleuse
      const particleCount = 20000;
      const nebulaGeometry = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const sizes = new Float32Array(particleCount);

      // Récupérer les couleurs de la configuration
      const colorPalette = UniverseConfig.nebula?.colors || [
        { color: '#3b1e8f', weight: 0.3 },  // Violet foncé
        { color: '#71329e', weight: 0.3 },  // Violet
        { color: '#2e3594', weight: 0.2 },  // Bleu foncé
        { color: '#1a5fb4', weight: 0.2 }   // Bleu
      ];

      // Convertir les couleurs en THREE.Color
      const paletteColors = colorPalette.map(item => {
        return {
          color: new THREE.Color(item.color),
          weight: item.weight
        };
      });

      // Générer les particules
      for (let i = 0; i < particleCount; i++) {
        // Distribution en forme de nuage
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        // Distribution gaussienne (plus dense au centre)
        let r = Math.pow(Math.random(), 0.5) * nebulaSize;

        // Ajouter de la variation à la distribution
        r *= 0.6 + Math.random() * 0.4;

        // Calculer les coordonnées
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);

        // Appliquer un offset aléatoire pour créer des filaments et poches
        const offset = 100 + Math.random() * 150;
        const offsetDir = new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          Math.random() - 0.5
        ).normalize();

        positions[i * 3] = x + offsetDir.x * offset;
        positions[i * 3 + 1] = y + offsetDir.y * offset;
        positions[i * 3 + 2] = z + offsetDir.z * offset;

        // Attribuer une couleur selon la palette
        const colorRandom = Math.random();
        let cumulativeWeight = 0;
        let chosenColor;

        for (const colorInfo of paletteColors) {
          cumulativeWeight += colorInfo.weight;
          if (colorRandom <= cumulativeWeight) {
            chosenColor = colorInfo.color;
            break;
          }
        }

        // Utiliser la dernière couleur si aucune correspondance
        if (!chosenColor) {
          chosenColor = paletteColors[paletteColors.length - 1].color;
        }

        // Ajouter une légère variation à la couleur
        const colorVariation = 0.1;
        colors[i * 3] = chosenColor.r * (1 - colorVariation + Math.random() * colorVariation * 2);
        colors[i * 3 + 1] = chosenColor.g * (1 - colorVariation + Math.random() * colorVariation * 2);
        colors[i * 3 + 2] = chosenColor.b * (1 - colorVariation + Math.random() * colorVariation * 2);

        // Taille variable
        sizes[i] = 80 + Math.random() * 120;
      }

      // Construire la géométrie
      nebulaGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      nebulaGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      nebulaGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

      // Créer une texture pour les particules de la nébuleuse
      const textureCanvas = document.createElement('canvas');
      textureCanvas.width = textureCanvas.height = 64;
      const ctx = textureCanvas.getContext('2d');

      // Dessiner un gradient radial doux
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
      gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.2)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);

      const nebulaTexture = new THREE.CanvasTexture(textureCanvas);

      // Matériau pour la nébuleuse
      const nebulaMaterial = new THREE.PointsMaterial({
        size: 300,
        map: nebulaTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        opacity: density
      });

      // Créer l'objet
      this.nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
      this.nebula.name = 'nebula';
      this.scene.add(this.nebula);

      return this.nebula;
    } catch (error) {
      console.error('Erreur lors de la création de la nébuleuse:', error);
      return null;
    }
  }

  /**
   * Démarre l'animation de la scène
   */
  startAnimation() {
    if (this.isAnimating) return;

    this.isAnimating = true;
    this.clock.start();
    this.animate();
  }

  /**
   * Arrête l'animation de la scène
   */
  stopAnimation() {
    this.isAnimating = false;
    this.clock.stop();
  }

  /**
   * Boucle d'animation
   */
  animate() {
    if (!this.isAnimating) return;

    // Demander la prochaine frame
    requestAnimationFrame(this.animate);

    // Calculer le delta temps
    const delta = this.clock.getDelta();

    // Mettre à jour la physique
    if (this.physicsWorld) {
      this.physicsWorld.step(1/60, delta, 3);
    }

    // Mettre à jour le vaisseau
    if (this.spaceship) {
      this.spaceship.update(delta);

      // Si on veut que la caméra suive le vaisseau
      if (this.options.spaceship.followWithCamera && this.spaceship.isReady) {
        const shipPosition = this.spaceship.getPosition();
        const shipQuaternion = this.spaceship.getQuaternion();

        // Calculer la position de la caméra par rapport au vaisseau
        const offset = new THREE.Vector3(0, 5, 15); // Derrière et légèrement au-dessus
        offset.applyQuaternion(shipQuaternion);

        // Mettre à jour la position de la caméra
        this.camera.position.copy(shipPosition).add(offset);
        this.camera.lookAt(shipPosition);

        // Mettre à jour les contrôles si présents
        if (this.controls) {
          this.controls.target.copy(shipPosition);
          this.controls.update();
        }
      }
    }

    // Mettre à jour le radar spatial
    if (this.spatialRadar && this.spaceship && this.spaceship.isReady) {
      const shipPosition = this.spaceship.getPosition();
      const shipDirection = this.spaceship.getDirection();

      this.spatialRadar.update(shipPosition, shipDirection);
    }

    // Mettre à jour les contrôles
    if (this.controls) {
      this.controls.update();
    }

    // Mettre à jour le champ d'étoiles
    if (this.stars) {
      updateStarField(this.stars, delta);
    }

    // Animer la nébuleuse si présente
    if (this.nebula) {
      this.nebula.rotation.x += 0.00003 * delta;
      this.nebula.rotation.y += 0.00002 * delta;
    }

    // Mettre à jour les planètes
    if (this.planetGenerator) {
      this.planetGenerator.update(delta);
    }

    // Effectuer le rendu
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Gère le redimensionnement de la fenêtre
   */
  handleResize() {
    if (!this.isInitialized) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    // Mettre à jour la caméra
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    // Mettre à jour le renderer
    this.renderer.setSize(width, height);

    // Mettre à jour les étoiles
    resizeStarField(this.camera, this.renderer);
  }

  /**
   * Ajoute une planète à la scène
   * @param {string} type - Type de planète (optionnel, aléatoire si non spécifié)
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<string>} - Identifiant de la planète créée
   */
  async addPlanet(type = null, options = {}) {
    if (!this.planetGenerator) return null;

    const planetId = await this.planetGenerator.generatePlanet(type, options);
    if (planetId) {
      this.planets.push(planetId);
      this.dispatchEvent('planetAdded', { id: planetId, type });
    }

    return planetId;
  }

  /**
   * Supprime une planète de la scène
   * @param {string} planetId - Identifiant de la planète
   * @returns {boolean} - Succès de l'opération
   */
  removePlanet(planetId) {
    if (!this.planetGenerator || !planetId) return false;

    const success = this.planetGenerator.manager.removePlanet(planetId);
    if (success) {
      this.planets = this.planets.filter(id => id !== planetId);
      this.dispatchEvent('planetRemoved', { id: planetId });
    }

    return success;
  }

  /**
   * Supprime toutes les planètes de la scène
   */
  removeAllPlanets() {
    if (!this.planetGenerator) return;

    this.planetGenerator.manager.removeAllPlanets();
    this.planets = [];
    this.dispatchEvent('planetsCleared');
  }

  /**
   * Déplace la caméra vers une planète
   * @param {string} planetId - Identifiant de la planète
   * @param {number} distance - Distance à laquelle placer la caméra (multiple du rayon)
   * @param {number} duration - Durée de l'animation en millisecondes
   */
  async focusOnPlanet(planetId, distance = 5, duration = 1000) {
    if (!this.planetGenerator || !planetId) return;

    const planetGroup = this.planetGenerator.manager.getPlanet(planetId);
    if (!planetGroup) return;

    // Trouver le rayon de la planète
    let planetRadius = 100; // Valeur par défaut
    planetGroup.traverse(child => {
      if (child.isMesh && child.name === 'PlanetBody' && child.geometry) {
        planetRadius = child.geometry.parameters?.radius || 100;
      }
    });

    // Position cible
    const targetPosition = planetGroup.position.clone();

    // Calculer une position pour la caméra
    const cameraDirection = new THREE.Vector3(0, 0, 1)
      .applyQuaternion(this.camera.quaternion)
      .normalize();

    const cameraTargetPosition = targetPosition.clone()
      .add(cameraDirection.multiplyScalar(planetRadius * distance));

    // Désactiver les contrôles pendant l'animation
    if (this.controls) {
      this.controls.enabled = false;
    }

    // Animer le déplacement
    const startPosition = this.camera.position.clone();
    const startTime = performance.now();

    const animateCamera = (time) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Fonction d'interpolation (ease in/out)
      const easeProgress = progress < 0.5
        ? 2 * progress * progress
        : -1 + (4 - 2 * progress) * progress;

      // Interpoler la position
      this.camera.position.lerpVectors(startPosition, cameraTargetPosition, easeProgress);

      // Faire regarder la caméra vers la planète
      this.camera.lookAt(targetPosition);

      if (progress < 1) {
        requestAnimationFrame(animateCamera);
      } else {
        // Réactiver les contrôles
        if (this.controls) {
          this.controls.target.copy(targetPosition);
          this.controls.enabled = true;
        }

        this.dispatchEvent('focusCompleted', { id: planetId });
      }
    };

    requestAnimationFrame(animateCamera);
  }

  /**
   * Obtient des statistiques sur la scène
   * @returns {Object} - Statistiques
   */
  getStats() {
    const stats = {
      initialized: this.isInitialized,
      animating: this.isAnimating,
      planetCount: this.planets.length,
      fps: 0,
      hasShip: this.spaceship && this.spaceship.isReady
    };

    // Calculer les FPS
    if (this.isAnimating && this.clock.running) {
      stats.fps = Math.round(1 / this.clock.getDelta());
      this.clock.getDelta(); // Réinitialiser le delta
    }

    // Ajouter les statistiques du générateur de planètes
    if (this.planetGenerator) {
      stats.planets = this.planetGenerator.getGenerationStats();
    }

    return stats;
  }

  /**
   * Ajoute un écouteur d'événements
   * @param {string} eventName - Nom de l'événement
   * @param {Function} callback - Fonction à appeler
   */
  addEventListener(eventName, callback) {
    if (!this.eventListeners[eventName]) {
      this.eventListeners[eventName] = [];
    }
    this.eventListeners[eventName].push(callback);
  }

  /**
   * Retire un écouteur d'événements
   * @param {string} eventName - Nom de l'événement
   * @param {Function} callback - Fonction à retirer
   */
  removeEventListener(eventName, callback) {
    if (!this.eventListeners[eventName]) return;

    this.eventListeners[eventName] = this.eventListeners[eventName]
      .filter(cb => cb !== callback);
  }

  /**
   * Déclenche un événement
   * @param {string} eventName - Nom de l'événement
   * @param {Object} data - Données associées à l'événement
   * @private
   */
  dispatchEvent(eventName, data = {}) {
    if (!this.eventListeners[eventName]) return;

    for (const callback of this.eventListeners[eventName]) {
      callback(data);
    }
  }

  /**
   * Contrôle le vaisseau
   * @param {string} action - Action à effectuer (thrust, rotate, pitch, roll)
   * @param {string|number} value - Valeur ou direction
   */
  controlShip(action, value) {
    if (!this.spaceship || !this.spaceship.isReady) return;

    switch (action) {
      case 'thrust':
        this.spaceship.applyThrust(Number(value) || 50);
        break;
      case 'rotate':
        this.spaceship.rotate(value);
        break;
      case 'pitch':
        this.spaceship.pitch(value);
        break;
      case 'roll':
        this.spaceship.roll(value);
        break;
      default:
        console.warn(`Action non reconnue: ${action}`);
    }
  }

  /**
   * Nettoie les ressources avant la destruction
   */
  dispose() {
    // Arrêter l'animation
    this.stopAnimation();

    // Supprimer les écouteurs d'événements
    window.removeEventListener('resize', this.handleResize);

    // Nettoyer le radar
    if (this.spatialRadar) {
      this.spatialRadar.dispose();
      this.spatialRadar = null;
    }

    // Nettoyer le vaisseau
    if (this.spaceship && this.spaceship.mesh) {
      this.scene.remove(this.spaceship.mesh);
      this.spaceship = null;
    }

    // Nettoyer le monde physique
    if (this.physicsWorld) {
      // Cannon.js n'a pas de méthode dispose(), mais on peut supprimer tous les corps
      while (this.physicsWorld.bodies.length > 0) {
        this.physicsWorld.removeBody(this.physicsWorld.bodies[0]);
      }
      this.physicsWorld = null;
    }

    // Nettoyer les planètes
    if (this.planetGenerator) {
      this.planetGenerator.dispose();
    }

    // Nettoyer les étoiles
    if (this.stars) {
      destroyStarField(this.stars, this.scene);
    }

    // Nettoyer la nébuleuse
    if (this.nebula) {
      this.scene.remove(this.nebula);
      if (this.nebula.geometry) this.nebula.geometry.dispose();
      if (this.nebula.material) {
        if (this.nebula.material.map) this.nebula.material.map.dispose();
        this.nebula.material.dispose();
      }
    }

    // Nettoyer les contrôles
    if (this.controls) {
      this.controls.dispose();
    }

    // Nettoyer le renderer
    if (this.renderer) {
      this.renderer.dispose();
      this.container.removeChild(this.renderer.domElement);
    }

    // Vider les tableaux
    this.planets = [];
    this.eventListeners = {};

    // Réinitialiser l'état
    this.isInitialized = false;
  }
}

/**
 * Crée une scène spatiale complète
 * @param {HTMLElement} container - Conteneur HTML pour le rendu
 * @param {Object} options - Options de configuration
 * @returns {SpaceScene} - La scène créée
 */
export const createSpaceScene = (container, options = {}) => {
  return new SpaceScene(container, options);
};
