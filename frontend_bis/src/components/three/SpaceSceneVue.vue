<template>
  <div
    id="space-container"
    ref="container"
    class="space-container"
    :class="{ 'cursor-pointer': interactive, 'loading': isLoading }"
  >
    <!-- Affichage du chargement -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-content">
        <div class="spinner"></div>
        <div class="loading-text">
          {{ loadingText }}
        </div>
        <div v-if="loadingProgress > 0" class="loading-progress">
          {{ Math.round(loadingProgress * 100) }}%
        </div>
      </div>
    </div>

    <!-- HUD de navigation -->
    <UniverseHUD
      v-if="!isLoading && showHUD"
      :planets="formattedPlanets"
      :camera-position="cameraPosition"
      :fps="stats.fps"
      :radar-scale="radarScale"
      @navigate-to-planet="navigateToPlanet"
      @show-planet-info="showPlanetInfo"
      @explore-random="exploreRandomPlanet"
      @overview-mode="enableOverviewMode"
      @reset-view="resetCamera"
    />

    <!-- Affichage des infos au survol d'une planète (version simple) -->
    <div v-if="selectedPlanet && !showHUD" class="planet-info" :style="selectedPlanetStyle">
      <h3>{{ selectedPlanet.name }}</h3>
      <p>{{ selectedPlanet.description }}</p>
    </div>

    <!-- Affichage des statistiques (optionnel) -->
    <div v-if="showStats && !showHUD" class="stats-panel">
      <div class="stats-content">
        <div>FPS: {{ stats.fps }}</div>
        <div>Planètes: {{ stats.planetCount }}</div>
        <div v-if="stats.planets">Types:
          <span v-for="(count, type) in stats.planets.types" :key="type">
            {{ type }}: {{ count }}
          </span>
        </div>
      </div>
    </div>

    <!-- Boutons de contrôle (optionnels) -->
    <div v-if="showControls && !showHUD" class="controls-panel">
      <button
        class="control-button"
        title="Ajouter une planète aléatoire"
        @click="addRandomPlanet"
      >
        <span>+</span>
      </button>
      <button
        class="control-button"
        title="Zoom arrière"
        @click="resetCamera"
      >
        <span>&#8634;</span>
      </button>
      <button
        class="control-button"
        title="Afficher/Masquer HUD"
        @click="toggleHUD"
      >
        <span>H</span>
      </button>
    </div>

    <!-- Modal d'informations détaillées sur une planète -->
    <div v-if="showPlanetModal" class="planet-modal-overlay" @click.self="closePlanetModal">
      <div class="planet-modal">
        <button class="close-button" @click="closePlanetModal">×</button>
        <h2>{{ currentPlanetInfo.name }}</h2>

        <div class="planet-modal-content">
          <div class="planet-visual">
            <!-- Emplacement pour un aperçu 3D ou une image de la planète -->
            <div class="planet-preview" :style="{ backgroundColor: getPlanetColor(currentPlanetInfo.type) }"></div>
          </div>

          <div class="planet-data">
            <div class="data-row">
              <div class="data-label">Type:</div>
              <div class="data-value">{{ currentPlanetInfo.name }}</div>
            </div>

            <div class="data-row">
              <div class="data-label">Taille:</div>
              <div class="data-value">{{ formatSize(currentPlanetInfo.size) }}</div>
            </div>

            <div class="data-row">
              <div class="data-label">Position:</div>
              <div class="data-value">
                X: {{ Math.round(currentPlanetInfo.position.x) }},
                Y: {{ Math.round(currentPlanetInfo.position.y) }},
                Z: {{ Math.round(currentPlanetInfo.position.z) }}
              </div>
            </div>

            <div class="data-row">
              <div class="data-label">Distance:</div>
              <div class="data-value">{{ formatDistance(currentPlanetInfo.distance) }}</div>
            </div>

            <div class="data-description">
              {{ currentPlanetInfo.description }}
            </div>

            <div class="planet-actions">
              <button class="action-nav-button" @click="navigateToPlanet(currentPlanetInfo.id)">
                Navigator vers la planète
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as THREE from 'three';
import { createSpaceScene } from './SpaceScene';
import { UniverseConfig } from '@/config/universe.config';
import UniverseHUD from './UniverseHUD.vue';

export default {
  name: 'SpaceSceneVue',

  components: {
    UniverseHUD
  },

  props: {
    // Activer les interactions utilisateur
    interactive: {
      type: Boolean,
      default: true
    },

    // Nombre initial de planètes
    initialPlanets: {
      type: Number,
      default: 5
    },

    // Nombre maximal de planètes
    maxPlanets: {
      type: Number,
      default: 50
    },

    // Afficher les statistiques
    showStats: {
      type: Boolean,
      default: false
    },

    // Afficher les contrôles
    showControls: {
      type: Boolean,
      default: false
    },

    // Activer la nébuleuse
    enableNebula: {
      type: Boolean,
      default: true
    },

    // Afficher le HUD par défaut
    defaultShowHUD: {
      type: Boolean,
      default: true
    }
  },

  data() {
    return {
      spaceScene: null,
      isLoading: true,
      loadingText: 'Initialisation de l\'univers...',
      loadingProgress: 0,
      selectedPlanet: null,
      selectedPlanetStyle: {},
      raycaster: null,
      mouse: null,
      hoveredPlanet: null,
      stats: {
        fps: 0,
        planetCount: 0,
        planets: null
      },
      statsInterval: null,
      showHUD: true,
      formattedPlanets: [],
      cameraPosition: { x: 0, y: 0, z: 0 },
      showPlanetModal: false,
      currentPlanetInfo: null,
      radarScale: 5000
    };
  },

  mounted() {
    // Initialiser l'état du HUD
    this.showHUD = this.defaultShowHUD;

    // Initialiser la scène 3D
    this.initScene();

    // Ajouter les écouteurs d'événements
    if (this.interactive) {
      window.addEventListener('mousemove', this.onMouseMove);
      window.addEventListener('click', this.onMouseClick);
      window.addEventListener('keydown', this.handleKeyDown);
    }

    // Mettre à jour les statistiques périodiquement
    if (this.showStats) {
      this.statsInterval = setInterval(this.updateStats, 1000);
    }

    // Mise à jour régulière des données des planètes pour le HUD
    this.planetUpdateInterval = setInterval(this.updatePlanetData, 500);
  },

  beforeUnmount() {
    // Nettoyer les ressources
    this.cleanup();
  },

  methods: {
    /**
     * Initialise la scène 3D
     */
    async initScene() {
      try {
        // Obtenir le conteneur
        const container = this.$refs.container;

        // Créer la scène
        this.spaceScene = createSpaceScene(container, {
          planets: {
            initialCount: this.initialPlanets,
            maxCount: this.maxPlanets
          },
          stars: {
            enabled: true
          },
          nebula: {
            enabled: this.enableNebula
          },
          controls: {
            enabled: this.interactive
          }
        });

        // Ajouter les écouteurs d'événements
        this.spaceScene.addEventListener('planetsLoaded', this.onPlanetsLoaded);
        this.spaceScene.addEventListener('planetAdded', this.onPlanetAdded);
        this.spaceScene.addEventListener('planetRemoved', this.onPlanetRemoved);
        this.spaceScene.addEventListener('focusCompleted', this.onFocusCompleted);

        // Initialiser le raycaster pour les interactions
        if (this.interactive) {
          this.raycaster = new THREE.Raycaster();
          this.mouse = new THREE.Vector2();
        }

        // Initialiser la scène
        await this.spaceScene.initialize();

        // Mettre à jour les statistiques
        this.updateStats();

        // Initialiser les données des planètes
        this.updatePlanetData();

      } catch (error) {
        console.error('Erreur lors de l\'initialisation de la scène:', error);
        this.loadingText = 'Erreur lors de l\'initialisation. Veuillez rafraîchir la page.';
      }
    },

    /**
     * Nettoie les ressources avant la destruction du composant
     */
    cleanup() {
      // Supprimer les écouteurs d'événements
      if (this.interactive) {
        window.removeEventListener('mousemove', this.onMouseMove);
        window.removeEventListener('click', this.onMouseClick);
        window.removeEventListener('keydown', this.handleKeyDown);
      }

      // Arrêter la mise à jour des statistiques
      if (this.statsInterval) {
        clearInterval(this.statsInterval);
      }

      // Arrêter la mise à jour des données des planètes
      if (this.planetUpdateInterval) {
        clearInterval(this.planetUpdateInterval);
      }

      // Nettoyer la scène
      if (this.spaceScene) {
        this.spaceScene.dispose();
        this.spaceScene = null;
      }
    },

    /**
     * Met à jour les données des planètes pour le HUD
     */
    updatePlanetData() {
      if (!this.spaceScene || !this.spaceScene.isInitialized) return;

      // Mettre à jour la position de la caméra
      if (this.spaceScene.camera) {
        this.cameraPosition = {
          x: this.spaceScene.camera.position.x,
          y: this.spaceScene.camera.position.y,
          z: this.spaceScene.camera.position.z
        };
      }

      // Formater les données des planètes pour le HUD
      this.formattedPlanets = [];

      for (const planetId of this.spaceScene.planets) {
        const planetGroup = this.spaceScene.planetGenerator.manager.getPlanet(planetId);
        if (!planetGroup) continue;

        // Récupérer le type de planète
        const planetType = planetGroup.userData.planetType || 'unknown';

        // Trouver le rayon et la position
        let planetRadius = 100; // Valeur par défaut
        planetGroup.traverse(child => {
          if (child.isMesh && child.name === 'PlanetBody' && child.geometry) {
            planetRadius = child.geometry.parameters?.radius || 100;
          }
        });

        // Calculer la distance à la caméra
        const cameraPosition = new THREE.Vector3(
          this.cameraPosition.x,
          this.cameraPosition.y,
          this.cameraPosition.z
        );
        const distance = planetGroup.position.distanceTo(cameraPosition);

        // Ajouter la planète formatée
        this.formattedPlanets.push({
          id: planetId,
          type: planetType,
          size: planetRadius / 100, // Normaliser la taille
          position: {
            x: planetGroup.position.x,
            y: planetGroup.position.y,
            z: planetGroup.position.z
          },
          distance: distance,
        });
      }

      // Trier par distance
      this.formattedPlanets.sort((a, b) => a.distance - b.distance);
    },

    /**
     * Gère le déplacement de la souris pour les interactions
     * @param {MouseEvent} event - Événement de souris
     */
    onMouseMove(event) {
      if (!this.interactive || !this.spaceScene || !this.spaceScene.isInitialized || this.showHUD) return;

      // Calculer la position de la souris normalisée
      const rect = this.$refs.container.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      // Détecter les planètes sous la souris
      this.raycaster.setFromCamera(this.mouse, this.spaceScene.camera);

      // Obtenir tous les objets planètes
      const planets = [];
      this.spaceScene.scene.traverse(object => {
        if (object.isMesh && object.name === 'PlanetBody') {
          planets.push(object);
        }
      });

      // Vérifier l'intersection
      const intersects = this.raycaster.intersectObjects(planets);

      if (intersects.length > 0) {
        // Trouver la planète parente
        const planetMesh = intersects[0].object;
        let planetGroup = planetMesh;

        // Remonter jusqu'au groupe parent
        while (planetGroup.parent && !planetGroup.userData.isPlanet) {
          planetGroup = planetGroup.parent;
        }

        // Si c'est une nouvelle planète, mettre à jour l'affichage
        if (!this.hoveredPlanet || this.hoveredPlanet.uuid !== planetGroup.uuid) {
          this.hoveredPlanet = planetGroup;

          // Récupérer les informations de la planète
          const planetType = planetGroup.userData.planetType || 'unknown';
          const typeName = this.getPlanetTypeName(planetType);

          // Mettre à jour les informations affichées
          this.selectedPlanet = {
            name: typeName,
            description: this.getPlanetTypeDescription(planetType)
          };

          // Positionner l'info-bulle
          this.updatePlanetInfoPosition(event);

          // Changer le curseur
          this.$refs.container.style.cursor = 'pointer';
        }
      } else {
        // Aucune planète sous la souris
        this.hoveredPlanet = null;
        this.selectedPlanet = null;
        this.$refs.container.style.cursor = 'default';
      }
    },

    /**
     * Met à jour la position de l'info-bulle
     * @param {MouseEvent} event - Événement de souris
     */
    updatePlanetInfoPosition(event) {
      const margin = 20;
      this.selectedPlanetStyle = {
        left: `${event.clientX + margin}px`,
        top: `${event.clientY + margin}px`
      };
    },

    /**
     * Gère le clic sur une planète
     * @param {MouseEvent} event - Événement de souris
     */
    onMouseClick(event) {
      if (!this.interactive || this.showHUD || !this.hoveredPlanet) return;

      // Récupérer l'identifiant de la planète
      let planetId = null;

      // Parcourir les planètes pour trouver l'ID correspondant
      for (const id of this.spaceScene.planets) {
        const planet = this.spaceScene.planetGenerator.manager.getPlanet(id);
        if (planet && planet.uuid === this.hoveredPlanet.uuid) {
          planetId = id;
          break;
        }
      }

      if (planetId) {
        // Focus sur la planète
        this.navigateToPlanet(planetId);
      }
    },

    /**
     * Gère les raccourcis clavier
     * @param {KeyboardEvent} event - Événement clavier
     */
    handleKeyDown(event) {
      // H pour activer/désactiver le HUD
      if (event.key === 'h' || event.key === 'H') {
        this.toggleHUD();
      }

      // Échap pour fermer le modal de planète
      if (event.key === 'Escape' && this.showPlanetModal) {
        this.closePlanetModal();
      }
    },

    /**
     * Active/désactive l'affichage du HUD
     */
    toggleHUD() {
      this.showHUD = !this.showHUD;
    },

    /**
     * Navigue vers une planète spécifique
     * @param {string} planetId - ID de la planète
     */
    navigateToPlanet(planetId) {
      if (!this.spaceScene) return;

      // Focus sur la planète
      this.spaceScene.focusOnPlanet(planetId, 5, 1000);

      // Émettre un événement
      this.$emit('planet-selected', {
        id: planetId,
        planet: this.formattedPlanets.find(p => p.id === planetId)
      });
    },

    /**
     * Affiche les informations détaillées d'une planète
     * @param {string} planetId - ID de la planète
     */
    showPlanetInfo(planetId) {
      const planet = this.formattedPlanets.find(p => p.id === planetId);
      if (!planet) return;

      this.currentPlanetInfo = {
        ...planet,
        name: this.getPlanetTypeName(planet.type),
        description: this.getPlanetTypeDescription(planet.type)
      };

      this.showPlanetModal = true;
    },

    /**
     * Ferme le modal d'informations sur la planète
     */
    closePlanetModal() {
      this.showPlanetModal = false;
      this.currentPlanetInfo = null;
    },

    /**
     * Explore une planète aléatoire
     */
    exploreRandomPlanet() {
      if (this.formattedPlanets.length === 0) return;

      const randomIndex = Math.floor(Math.random() * this.formattedPlanets.length);
      const randomPlanet = this.formattedPlanets[randomIndex];

      this.navigateToPlanet(randomPlanet.id);
    },

    /**
     * Active le mode vue d'ensemble
     */
    enableOverviewMode() {
      if (!this.spaceScene) return;

      // Positionner la caméra pour avoir une vue d'ensemble
      const overviewPosition = UniverseConfig.camera.overviewPosition || [0, 2000, 0];
      const overviewTarget = UniverseConfig.camera.overviewTarget || [0, 0, 0];

      // Animer le déplacement de la caméra
      const camera = this.spaceScene.camera;
      const currentPosition = camera.position.clone();
      const targetPosition = new THREE.Vector3(...overviewPosition);
      const duration = 1500;
      const startTime = performance.now();

      const animateCamera = (time) => {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Fonction d'interpolation (ease in/out)
        const easeProgress = progress < 0.5
          ? 2 * progress * progress
          : -1 + (4 - 2 * progress) * progress;

        // Interpoler la position
        camera.position.lerpVectors(
          currentPosition,
          targetPosition,
          easeProgress
        );

        // Faire regarder la caméra vers le centre
        camera.lookAt(new THREE.Vector3(...overviewTarget));

        if (progress < 1) {
          requestAnimationFrame(animateCamera);
        } else {
          // Mettre à jour les contrôles
          if (this.spaceScene.controls) {
            this.spaceScene.controls.target.set(...overviewTarget);
            this.spaceScene.controls.update();
          }
        }
      };

      requestAnimationFrame(animateCamera);
    },

    /**
     * Ajoute une planète aléatoire
     */
    async addRandomPlanet() {
      if (!this.spaceScene) return;

      try {
        const planetId = await this.spaceScene.addPlanet();
        this.$emit('planet-added', { id: planetId });

        // Mettre à jour les données des planètes
        this.updatePlanetData();
      } catch (error) {
        console.error('Erreur lors de l\'ajout d\'une planète:', error);
      }
    },

    /**
     * Réinitialise la caméra à sa position initiale
     */
    resetCamera() {
      if (!this.spaceScene || !this.spaceScene.camera) return;

      const initialPosition = UniverseConfig.camera.initialPosition || [0, 0, 1000];
      const lookAt = UniverseConfig.camera.lookAt || [0, 0, 0];

      // Animer le retour à la position initiale
      const currentPos = this.spaceScene.camera.position.clone();
      const targetPos = new THREE.Vector3(...initialPosition);
      const duration = 1000;
      const startTime = performance.now();

      const animate = (time) => {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Fonction d'interpolation
        const easeProgress = progress < 0.5
          ? 2 * progress * progress
          : -1 + (4 - 2 * progress) * progress;

        // Interpoler la position
        this.spaceScene.camera.position.lerpVectors(
          currentPos,
          targetPos,
          easeProgress
        );

        // Regarder vers le centre
        this.spaceScene.camera.lookAt(...lookAt);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          // Mettre à jour les contrôles
          if (this.spaceScene.controls) {
            this.spaceScene.controls.target.set(...lookAt);
            this.spaceScene.controls.update();
          }
        }
      };

      requestAnimationFrame(animate);
    },

    /**
     * Met à jour les statistiques
     */
    updateStats() {
      if (!this.spaceScene) return;

      this.stats = this.spaceScene.getStats();
    },

    /**
     * Appelé lorsque les planètes sont chargées
     * @param {Object} data - Données de l'événement
     */
    onPlanetsLoaded(data) {
      console.log(`${data.count} planètes générées`);
      this.isLoading = false;
      this.$emit('planets-loaded', data);

      // Mettre à jour les données des planètes
      this.updatePlanetData();
    },

    /**
     * Appelé lorsqu'une planète est ajoutée
     * @param {Object} data - Données de l'événement
     */
    onPlanetAdded(data) {
      this.$emit('planet-added', data);

      // Mettre à jour les données des planètes
      this.updatePlanetData();
    },

    /**
     * Appelé lorsqu'une planète est supprimée
     * @param {Object} data - Données de l'événement
     */
    onPlanetRemoved(data) {
      this.$emit('planet-removed', data);

      // Mettre à jour les données des planètes
      this.updatePlanetData();
    },

    /**
     * Appelé lorsque le focus sur une planète est terminé
     * @param {Object} data - Données de l'événement
     */
    onFocusCompleted(data) {
      this.$emit('focus-completed', data);
    },

    /**
     * Formate une distance pour l'affichage
     * @param {number} distance - Distance en unités
     * @returns {string} - Distance formatée
     */
    formatDistance(distance) {
      if (distance < 1000) {
        return `${Math.round(distance)} m`;
      } else {
        return `${(distance / 1000).toFixed(1)} km`;
      }
    },

    /**
     * Formate une taille pour l'affichage
     * @param {number} size - Taille en unités
     * @returns {string} - Taille formatée
     */
    formatSize(size) {
      const sizeInKm = size * 100; // Supposons que l'unité de taille interne est 1 = 100km
      if (sizeInKm < 1000) {
        return `${Math.round(sizeInKm)} km`;
      } else {
        return `${(sizeInKm / 1000).toFixed(1)} Mm`;
      }
    },

    /**
     * Obtient la couleur associée à un type de planète
     * @param {string} type - Type de planète
     * @returns {string} - Code couleur
     */
    getPlanetColor(type) {
      const colors = {
        earthLike: '#4CAF50',
        gasGiant: '#FF9800',
        iceWorld: '#03A9F4',
        ringed: '#9C27B0',
        oceanic: '#2196F3',
        toxicWorld: '#8BC34A',
        crystalline: '#E91E63',
        unknown: '#9E9E9E'
      };

      return colors[type] || colors.unknown;
    },

    /**
     * Obtient le nom d'un type de planète
     * @param {string} type - Type de planète
     * @returns {string} - Nom formaté
     */
    getPlanetTypeName(type) {
      const typeConfig = UniverseConfig.typeSpecific?.[type];

      if (typeConfig && typeConfig.name) {
        return typeConfig.name;
      }

      // Noms par défaut
      const defaultNames = {
        earthLike: 'Planète Terrestre',
        gasGiant: 'Géante Gazeuse',
        iceWorld: 'Monde Glacé',
        ringed: 'Planète à Anneaux',
        oceanic: 'Monde Océanique',
        toxicWorld: 'Monde Toxique',
        crystalline: 'Monde Cristallin',
        unknown: 'Planète Inconnue'
      };

      return defaultNames[type] || `Planète ${type}`;
    },

    /**
     * Obtient la description d'un type de planète
     * @param {string} type - Type de planète
     * @returns {string} - Description
     */
    getPlanetTypeDescription(type) {
      const typeConfig = UniverseConfig.typeSpecific?.[type];

      if (typeConfig && typeConfig.description) {
        return typeConfig.description;
      }

      // Descriptions par défaut
      const defaultDescriptions = {
        earthLike: 'Une planète avec de l\'eau, des continents et une atmosphère stable. Peut abriter des écosystèmes complexes.',
        gasGiant: 'Une immense planète gazeuse avec des orages violents et des courants atmosphériques complexes.',
        iceWorld: 'Une planète gelée recouverte de glace et de neige. La surface est sujette à des cryovolcans.',
        ringed: 'Une planète entourée d\'anneaux spectaculaires composés de poussière et de débris divers.',
        oceanic: 'Une planète presque entièrement recouverte d\'eau. Des courants océaniques puissants parcourent sa surface.',
        toxicWorld: 'Une planète à l\'atmosphère corrosive et aux lacs d\'acide. La surface est hostile à la plupart des formes de vie.',
        crystalline: 'Une planète aux formations cristallines scintillantes qui émettent une lumière mystérieuse et des radiations inconnues.',
        unknown: 'Une planète dont la composition et les caractéristiques sont inconnues.'
      };

      return defaultDescriptions[type] || `Une planète de type ${type} avec des caractéristiques inconnues.`;
    }
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700&display=swap');

.space-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #000;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 10;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #fff;
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 18px;
  margin-bottom: 8px;
}

.loading-progress {
  font-size: 16px;
  color: #8cf;
}

.planet-info {
  position: absolute;
  padding: 12px 16px;
  background-color: rgba(0, 0, 0, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: #fff;
  max-width: 300px;
  pointer-events: none;
  z-index: 5;
  backdrop-filter: blur(5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: opacity 0.2s;
}

.planet-info h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #8cf;
}

.planet-info p {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
}

.stats-panel {
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 8px 12px;
  background-color: rgba(0, 0, 0, 0.6);
  border-radius: 4px;
  color: #fff;
  font-size: 12px;
  z-index: 5;
  font-family: monospace;
}

.controls-panel {
  position: absolute;
  bottom: 16px;
  right: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 5;
}

.control-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(30, 30, 50, 0.8);
  border: 1px solid rgba(100, 150, 255, 0.4);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.2s;
  outline: none;
}

.control-button:hover {
  background-color: rgba(40, 80, 150, 0.8);
  transform: scale(1.1);
}

.control-button:active {
  transform: scale(0.95);
}

/* Modal d'informations détaillées sur la planète */
.planet-modal-overlay {
  position: fixed;
  top: a;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.planet-modal {
  width: 80%;
  max-width: 800px;
  background-color: rgba(20, 30, 50, 0.9);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(100, 150, 255, 0.5);
  box-shadow: 0 5px 25px rgba(0, 0, 0, 0.5);
  position: relative;
  max-height: 80vh;
  overflow-y: auto;
  color: #c0e0f0;
  font-family: 'Orbitron', sans-serif;
}

.close-button {
  position: absolute;
  top: 15px;
  right: 20px;
  background: none;
  border: none;
  color: #c0e0f0;
  font-size: 24px;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.close-button:hover {
  opacity: 1;
}

.planet-modal h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #a0d0ff;
  font-size: 24px;
  border-bottom: 1px solid rgba(100, 150, 255, 0.3);
  padding-bottom: 10px;
}

.planet-modal-content {
  display: flex;
  gap: 20px;
}

.planet-visual {
  flex: 0 0 200px;
}

.planet-preview {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  box-shadow: 0 0 30px rgba(255, 255, 255, 0.2);
}

.planet-data {
  flex: 1;
}

.data-row {
  display: flex;
  margin-bottom: 10px;
}

.data-label {
  width: 100px;
  opacity: 0.7;
  font-weight: bold;
  font-size: 14px;
}

.data-value {
  flex: 1;
  font-size: 14px;
}

.data-description {
  margin-top: 20px;
  line-height: 1.6;
  font-size: 14px;
  opacity: 0.9;
}

.planet-actions {
  margin-top: 30px;
  display: flex;
  justify-content: flex-end;
}

.action-nav-button {
  background-color: rgba(50, 100, 200, 0.7);
  color: white;
  border: 1px solid rgba(100, 150, 255, 0.5);
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Orbitron', sans-serif;
  font-size: 14px;
}

.action-nav-button:hover {
  background-color: rgba(70, 120, 220, 0.9);
  transform: scale(1.05);
}
</style>
