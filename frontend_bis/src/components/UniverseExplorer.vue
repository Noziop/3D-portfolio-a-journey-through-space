<template>
  <div class="universe-explorer">
    <!-- Scène 3D -->
    <SpaceSceneVue
      ref="spaceScene"
      @camera-position-changed="updateCameraPosition"
      @planets-updated="updatePlanets"
      @fps-updated="fps = $event"
    />

    <!-- HUD de navigation, affiché si le flag showHUD est true -->
    <UniverseHUD
      v-if="showHUD"
      :planets="visiblePlanets"
      :camera-position="cameraPosition"
      :fps="fps"
      :radar-scale="radarScale"
      @update:radar-scale="radarScale = $event"
      @reset-view="resetView"
      @overview-mode="activateOverviewMode"
      @explore-random="exploreRandomPlanet"
      @navigate-to-planet="navigateToPlanet"
      @show-planet-info="showPlanetInfo"
      @close-hud="showHUD = false"
    />

    <!-- Modal pour les informations de planète -->
    <div v-if="showPlanetModal" class="planet-modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ selectedPlanet ? getPlanetName(selectedPlanet.type) : 'Planète' }}</h2>
          <button class="close-button" @click="showPlanetModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body" v-if="selectedPlanet">
          <div class="planet-preview">
            <!-- Ici, on pourrait afficher une petite vue 3D de la planète -->
            <div class="planet-icon" :class="`type-${selectedPlanet.type}`"></div>
          </div>
          <div class="planet-details">
            <div class="detail-row">
              <div class="detail-label">Type:</div>
              <div class="detail-value">{{ getPlanetName(selectedPlanet.type) }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">Taille:</div>
              <div class="detail-value">{{ selectedPlanet.size.toFixed(0) }} km</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">Distance:</div>
              <div class="detail-value">{{ formatDistance(selectedPlanet.distance) }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">Position:</div>
              <div class="detail-value">
                X: {{ Math.round(selectedPlanet.position.x) }},
                Y: {{ Math.round(selectedPlanet.position.y) }},
                Z: {{ Math.round(selectedPlanet.position.z) }}
              </div>
            </div>
          </div>
          <div class="planet-description">
            {{ getPlanetDescription(selectedPlanet.type) }}
          </div>
        </div>
        <div class="modal-footer">
          <button @click="navigateToPlanet(selectedPlanet.id)">
            <i class="fas fa-location-arrow"></i> Naviguer
          </button>
          <button @click="showPlanetModal = false">
            <i class="fas fa-times"></i> Fermer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import SpaceSceneVue from './three/SpaceSceneVue.vue';
import UniverseHUD from './three/UniverseHUD.vue';
import { UniverseConfig } from '../config/universe.config.js';

export default {
  name: 'UniverseExplorer',

  components: {
    SpaceSceneVue,
    UniverseHUD
  },

  setup() {
    // Références et état
    const spaceScene = ref(null);
    const showHUD = ref(true);
    const showPlanetModal = ref(false);
    const selectedPlanet = ref(null);
    const fps = ref(60);
    const radarScale = ref(5000);

    // Position de la caméra et liste des planètes
    const cameraPosition = reactive({ x: 0, y: 0, z: 0 });
    const planets = ref([]);
    const visiblePlanets = ref([]);

    // Gestionnaire d'événements clavier
    const handleKeyDown = (event) => {
      // Appuyer sur H pour afficher/masquer le HUD
      if (event.key.toLowerCase() === 'h') {
        showHUD.value = !showHUD.value;
      }

      // Appuyer sur Échap pour fermer le modal ou replier le HUD
      if (event.key === 'Escape') {
        if (showPlanetModal.value) {
          showPlanetModal.value = false;
        } else {
          showHUD.value = false;
        }
      }
    };

    // Mise à jour de la position de la caméra (appelée par SpaceSceneVue)
    const updateCameraPosition = (position) => {
      cameraPosition.x = position.x;
      cameraPosition.y = position.y;
      cameraPosition.z = position.z;

      // Mettre à jour les distances des planètes par rapport à la caméra
      if (planets.value.length > 0) {
        planets.value.forEach(planet => {
          planet.distance = Math.sqrt(
            Math.pow(planet.position.x - cameraPosition.x, 2) +
            Math.pow(planet.position.y - cameraPosition.y, 2) +
            Math.pow(planet.position.z - cameraPosition.z, 2)
          );
        });

        // Filtrer les planètes visibles (dans le rayon du radar)
        visiblePlanets.value = planets.value.filter(
          planet => planet.distance <= radarScale.value
        );
      }
    };

    // Mise à jour de la liste des planètes (appelée par SpaceSceneVue)
    const updatePlanets = (planetList) => {
      planets.value = planetList;

      // Calculer la distance initiale
      updateCameraPosition(cameraPosition);
    };

    // Réinitialiser la vue
    const resetView = () => {
      if (spaceScene.value) {
        spaceScene.value.resetCamera();
      }
    };

    // Activer le mode vue d'ensemble
    const activateOverviewMode = () => {
      if (spaceScene.value) {
        spaceScene.value.setOverviewMode();
      }
    };

    // Explorer une planète aléatoire
    const exploreRandomPlanet = () => {
      if (planets.value.length > 0 && spaceScene.value) {
        const randomIndex = Math.floor(Math.random() * planets.value.length);
        const randomPlanet = planets.value[randomIndex];
        navigateToPlanet(randomPlanet.id);
      }
    };

    // Naviguer vers une planète
    const navigateToPlanet = (planetId) => {
      if (spaceScene.value) {
        const planet = planets.value.find(p => p.id === planetId);
        if (planet) {
          // Fermer le modal si ouvert
          showPlanetModal.value = false;

          // Naviguer vers la planète
          spaceScene.value.navigateToPlanet(planet);

          // Marquer la planète comme visitée
          planet.visited = true;
        }
      }
    };

    // Afficher les infos d'une planète
    const showPlanetInfo = (planetId) => {
      const planet = planets.value.find(p => p.id === planetId);
      if (planet) {
        selectedPlanet.value = planet;
        showPlanetModal.value = true;
      }
    };

    // Obtenir le nom formaté d'un type de planète
    const getPlanetName = (type) => {
      if (UniverseConfig.typeSpecific[type]) {
        return UniverseConfig.typeSpecific[type].name;
      }
      return `Type ${type}`;
    };

    // Obtenir la description d'un type de planète
    const getPlanetDescription = (type) => {
      if (UniverseConfig.typeSpecific[type]) {
        return UniverseConfig.typeSpecific[type].description;
      }
      return 'Aucune information disponible sur ce type de planète.';
    };

    // Formater une distance pour l'affichage
    const formatDistance = (distance) => {
      if (distance < 1000) {
        return `${Math.round(distance)} m`;
      } else {
        return `${(distance / 1000).toFixed(1)} km`;
      }
    };

    // Configuration au montage du composant
    onMounted(() => {
      // Ajouter les écouteurs d'événements
      window.addEventListener('keydown', handleKeyDown);
    });

    // Nettoyage au démontage du composant
    onUnmounted(() => {
      // Supprimer les écouteurs d'événements
      window.removeEventListener('keydown', handleKeyDown);
    });

    return {
      spaceScene,
      showHUD,
      showPlanetModal,
      selectedPlanet,
      cameraPosition,
      planets,
      visiblePlanets,
      fps,
      radarScale,
      updateCameraPosition,
      updatePlanets,
      resetView,
      activateOverviewMode,
      exploreRandomPlanet,
      navigateToPlanet,
      showPlanetInfo,
      getPlanetName,
      getPlanetDescription,
      formatDistance
    };
  }
};
</script>

<style scoped>
.universe-explorer {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

/* Style pour le modal d'information de planète */
.planet-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.modal-content {
  width: 500px;
  max-width: 90%;
  background-color: rgba(10, 20, 40, 0.9);
  border: 1px solid rgba(100, 150, 255, 0.4);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 0 30px rgba(0, 50, 100, 0.5);
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: rgba(20, 40, 80, 0.6);
  border-bottom: 1px solid rgba(100, 150, 255, 0.3);
}

.modal-header h2 {
  margin: 0;
  color: #e0f0ff;
  font-size: 20px;
}

.modal-header .close-button {
  background: none;
  border: none;
  color: rgba(160, 216, 255, 0.7);
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.modal-header .close-button:hover {
  color: white;
  background-color: rgba(100, 150, 255, 0.2);
}

.modal-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.planet-preview {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.planet-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  box-shadow: 0 0 20px currentColor, inset 0 0 30px rgba(255, 255, 255, 0.2);
}

/* Couleurs par type de planète (comme dans UniverseHUD) */
.planet-icon.type-earthLike { background-color: #4CAF50; }
.planet-icon.type-gasGiant { background-color: #FF9800; }
.planet-icon.type-iceWorld { background-color: #03A9F4; }
.planet-icon.type-ringed { background-color: #9C27B0; position: relative; }
.planet-icon.type-oceanic { background-color: #2196F3; }
.planet-icon.type-toxicWorld { background-color: #8BC34A; }
.planet-icon.type-crystalline { background-color: #E91E63; }
.planet-icon.type-unknown { background-color: #9E9E9E; }

/* Anneaux pour les planètes à anneaux */
.planet-icon.type-ringed::after {
  content: '';
  position: absolute;
  width: 140%;
  height: 25px;
  background: linear-gradient(transparent, rgba(255, 255, 255, 0.3), transparent);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(30deg);
  border-radius: 50%;
  z-index: -1;
}

.planet-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 6px;
  padding: 12px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 4px;
}

.detail-label {
  color: rgba(160, 216, 255, 0.7);
  width: 80px;
  flex-shrink: 0;
}

.planet-description {
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 6px;
  padding: 12px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-family: var(--font-body);
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  padding: 16px;
  background-color: rgba(10, 20, 40, 0.6);
  border-top: 1px solid rgba(100, 150, 255, 0.3);
}

.modal-footer button {
  background: linear-gradient(135deg, rgba(40, 60, 100, 0.8), rgba(20, 30, 50, 0.8));
  border: 1px solid rgba(100, 150, 255, 0.3);
  color: #e0f0ff;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.modal-footer button:hover {
  background: linear-gradient(135deg, rgba(50, 80, 120, 0.8), rgba(30, 40, 60, 0.8));
  border-color: rgba(100, 150, 255, 0.5);
}

/* Pour les écrans plus petits */
@media (max-width: 768px) {
  .modal-content {
    width: 95%;
  }

  .planet-details {
    font-size: 12px;
  }
}
</style>
