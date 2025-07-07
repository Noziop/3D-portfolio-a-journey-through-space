<template>
  <div class="universe-hud" :class="{ 'minimized': isMinimized }">
    <!-- En-tête du HUD -->
    <div class="hud-header">
      <div class="title">Navigation Spatiale</div>
      <div class="controls">
        <button class="minimize-button" @click="toggleMinimize" title="Réduire/Agrandir le HUD">
          <i :class="isMinimized ? 'fas fa-expand' : 'fas fa-compress'"></i>
        </button>
        <button class="close-button" @click="$emit('close-hud')" title="Fermer le HUD">
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>

    <!-- Corps du HUD, visible uniquement si non minimisé -->
    <div v-if="!isMinimized" class="hud-body">
      <!-- Informations système -->
      <div class="system-info">
        <div class="info-row">
          <div class="info-label">Position:</div>
          <div class="info-value">
            X: {{ Math.round(cameraPosition.x) }},
            Y: {{ Math.round(cameraPosition.y) }},
            Z: {{ Math.round(cameraPosition.z) }}
          </div>
        </div>
        <div class="info-row">
          <div class="info-label">FPS:</div>
          <div class="info-value">{{ fps }}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Planètes:</div>
          <div class="info-value">{{ planets.length }}</div>
        </div>
      </div>

      <!-- Radar spatial -->
      <div class="radar-container">
        <div class="radar">
          <div class="radar-grid"></div>
          <div class="radar-rings"></div>
          <div class="radar-center"></div>

          <!-- Point pour chaque planète -->
          <div
            v-for="planet in planets"
            :key="planet.id"
            class="planet-point"
            :class="[`type-${planet.type}`, { 'visited': planet.visited }]"
            :style="calculatePlanetPosition(planet)"
            @mouseenter="hoveredPlanet = planet"
            @mouseleave="hoveredPlanet = null"
            @click="$emit('show-planet-info', planet.id)"
          ></div>

          <!-- Info-bulle pour la planète survolée -->
          <div
            v-if="hoveredPlanet"
            class="planet-tooltip"
            :style="calculateTooltipPosition(hoveredPlanet)"
          >
            <div class="planet-name">{{ getPlanetName(hoveredPlanet.type) }}</div>
            <div class="planet-distance">{{ formatDistance(hoveredPlanet.distance) }}</div>
          </div>
        </div>

        <!-- Contrôles du radar -->
        <div class="radar-controls">
          <input
            type="range"
            min="1000"
            max="10000"
            step="500"
            :value="radarScale"
            @input="updateRadarScale"
          />
          <div class="scale-label">Échelle: {{ radarScale/1000 }}k unités</div>
        </div>
      </div>

      <!-- Liste des planètes proches -->
      <div class="planets-list">
        <div class="list-header">Planètes à proximité</div>
        <div class="list-body">
          <div
            v-for="planet in sortedPlanets.slice(0, 5)"
            :key="planet.id"
            class="planet-item"
            :class="{ 'visited': planet.visited }"
            @click="$emit('navigate-to-planet', planet.id)"
          >
            <div class="planet-marker" :class="`type-${planet.type}`"></div>
            <div class="planet-info">
              <div class="planet-name">{{ getPlanetName(planet.type) }}</div>
              <div class="planet-distance">{{ formatDistance(planet.distance) }}</div>
            </div>
            <button class="navigate-button" title="Naviguer vers cette planète">
              <i class="fas fa-location-arrow"></i>
            </button>
          </div>

          <div v-if="sortedPlanets.length === 0" class="no-planets">
            Aucune planète détectée à proximité
          </div>
        </div>
      </div>

      <!-- Boutons d'action -->
      <div class="action-buttons">
        <button @click="$emit('reset-view')" title="Réinitialiser la vue">
          <i class="fas fa-home"></i> Vue initiale
        </button>
        <button @click="$emit('overview-mode')" title="Vue d'ensemble de l'univers">
          <i class="fas fa-globe"></i> Vue globale
        </button>
        <button @click="$emit('explore-random')" title="Explorer une planète aléatoire">
          <i class="fas fa-random"></i> Exploration
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'UniverseHUD',

  props: {
    // Liste des planètes dans l'univers
    planets: {
      type: Array,
      default: () => []
    },

    // Position actuelle de la caméra
    cameraPosition: {
      type: Object,
      default: () => ({ x: 0, y: 0, z: 0 })
    },

    // Taux de rafraîchissement (FPS)
    fps: {
      type: Number,
      default: 60
    },

    // Échelle du radar (rayon en unités)
    radarScale: {
      type: Number,
      default: 5000
    }
  },

  data() {
    return {
      isMinimized: false,
      hoveredPlanet: null
    };
  },

  computed: {
    // Planètes triées par distance
    sortedPlanets() {
      return [...this.planets].sort((a, b) => a.distance - b.distance);
    }
  },

  methods: {
    // Basculer l'état minimisé/maximisé du HUD
    toggleMinimize() {
      this.isMinimized = !this.isMinimized;
    },

    // Calculer la position d'une planète sur le radar
    calculatePlanetPosition(planet) {
      // Normaliser les coordonnées par rapport à l'échelle du radar
      const relX = (planet.position.x - this.cameraPosition.x) / this.radarScale;
      const relZ = (planet.position.z - this.cameraPosition.z) / this.radarScale;

      // Convertir en pourcentages pour le positionnement CSS
      // Le radar est une vue de dessus (x, z) où le centre est la position de la caméra
      const posX = 50 + relZ * 50; // Z correspond à l'axe vertical sur le radar
      const posY = 50 - relX * 50; // X est inversé pour correspondre à la vue de dessus

      // Calculer la taille du point en fonction de la taille de la planète
      const size = 6 + Math.min(planet.size / 50, 6);

      // Tronquer les positions pour garder les planètes dans les limites du radar
      const clampedX = Math.max(5, Math.min(95, posX));
      const clampedY = Math.max(5, Math.min(95, posY));

      // Déterminer si la planète est hors des limites du radar
      const isOutOfBounds = posX !== clampedX || posY !== clampedY;

      return {
        left: `${clampedX}%`,
        top: `${clampedY}%`,
        width: `${size}px`,
        height: `${size}px`,
        opacity: isOutOfBounds ? '0.5' : '1',
        transform: `translate(-50%, -50%) ${isOutOfBounds ? 'scale(0.8)' : ''}`
      };
    },

    // Calculer la position de l'info-bulle pour une planète
    calculateTooltipPosition(planet) {
      const planetPos = this.calculatePlanetPosition(planet);

      // Extraire les pourcentages des styles CSS
      const left = parseFloat(planetPos.left);
      const top = parseFloat(planetPos.top);

      // Positionner l'info-bulle à droite du point si possible,
      // sinon à gauche
      const tooltipLeft = left > 70 ? left - 15 : left + 15;

      return {
        left: `${tooltipLeft}%`,
        top: `${top}%`,
        transform: left > 70 ? 'translate(-100%, -50%)' : 'translate(0, -50%)'
      };
    },

    // Mettre à jour l'échelle du radar
    updateRadarScale(event) {
      const newScale = Number(event.target.value);
      this.$emit('update:radarScale', newScale);
    },

    // Obtenir le nom formaté d'un type de planète
    getPlanetName(type) {
      const names = {
        earthLike: 'Terrestre',
        gasGiant: 'Géante gazeuse',
        iceWorld: 'Monde glacé',
        ringed: 'P. à anneaux',
        oceanic: 'M. océanique',
        toxicWorld: 'M. toxique',
        crystalline: 'M. cristallin',
        unknown: 'Inconnue'
      };

      return names[type] || `Type ${type}`;
    },

    // Formater une distance pour l'affichage
    formatDistance(distance) {
      if (distance < 1000) {
        return `${Math.round(distance)} m`;
      } else {
        return `${(distance / 1000).toFixed(1)} km`;
      }
    }
  }
};
</script>

<style scoped>
.universe-hud {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 320px;
  background-color: rgba(10, 20, 40, 0.8);
  border: 1px solid rgba(100, 150, 255, 0.4);
  border-radius: 8px;
  color: #a0d8ff;
  font-family: 'Orbitron', sans-serif;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  transition: all 0.3s ease;
  overflow: hidden;
}

.universe-hud.minimized {
  width: 200px;
  height: auto;
}

.hud-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: rgba(20, 40, 80, 0.6);
  border-bottom: 1px solid rgba(100, 150, 255, 0.3);
}

.hud-header .title {
  font-size: 16px;
  font-weight: 500;
}

.hud-header .controls {
  display: flex;
  gap: 8px;
}

.hud-header button {
  background: none;
  border: none;
  color: #a0d8ff;
  cursor: pointer;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.hud-header button:hover {
  background-color: rgba(100, 150, 255, 0.2);
}

.hud-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Informations système */
.system-info {
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 6px;
  padding: 12px;
  font-family: 'Roboto Mono', monospace;
  font-size: 12px;
}

.info-row {
  display: flex;
  margin-bottom: 4px;
}

.info-label {
  color: rgba(160, 216, 255, 0.7);
  width: 80px;
}

/* Radar spatial */
.radar-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.radar {
  position: relative;
  width: 100%;
  height: 180px;
  background-color: rgba(0, 10, 30, 0.6);
  border: 1px solid rgba(100, 150, 255, 0.3);
  border-radius: 50%;
  margin: 0 auto;
  overflow: hidden;
}

.radar-grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    linear-gradient(rgba(100, 150, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(100, 150, 255, 0.1) 1px, transparent 1px);
  background-size: 25% 25%;
  opacity: 0.5;
}

.radar-rings {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background:
    radial-gradient(circle, transparent 20%, rgba(0, 0, 0, 0) 21%,
                    rgba(100, 150, 255, 0.1) 21.5%, rgba(100, 150, 255, 0.1) 22.5%, transparent 23%),
    radial-gradient(circle, transparent 40%, rgba(0, 0, 0, 0) 41%,
                    rgba(100, 150, 255, 0.1) 41.5%, rgba(100, 150, 255, 0.1) 42.5%, transparent 43%),
    radial-gradient(circle, transparent 60%, rgba(0, 0, 0, 0) 61%,
                    rgba(100, 150, 255, 0.1) 61.5%, rgba(100, 150, 255, 0.1) 62.5%, transparent 63%),
    radial-gradient(circle, transparent 80%, rgba(0, 0, 0, 0) 81%,
                    rgba(100, 150, 255, 0.1) 81.5%, rgba(100, 150, 255, 0.1) 82.5%, transparent 83%);
  opacity: 0.7;
}

.radar-center {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 8px rgba(160, 216, 255, 0.8);
  z-index: 2;
}

.planet-point {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #4CAF50;
  transform: translate(-50%, -50%);
  z-index: 1;
  transition: transform 0.2s ease;
  cursor: pointer;
  box-shadow: 0 0 4px currentColor;
}

.planet-point:hover {
  transform: translate(-50%, -50%) scale(1.5) !important;
  z-index: 3;
}

.planet-point.visited {
  box-shadow: 0 0 6px currentColor;
}

/* Couleurs par type de planète */
.planet-point.type-earthLike { background-color: #4CAF50; }
.planet-point.type-gasGiant { background-color: #FF9800; }
.planet-point.type-iceWorld { background-color: #03A9F4; }
.planet-point.type-ringed { background-color: #9C27B0; }
.planet-point.type-oceanic { background-color: #2196F3; }
.planet-point.type-toxicWorld { background-color: #8BC34A; }
.planet-point.type-crystalline { background-color: #E91E63; }
.planet-point.type-unknown { background-color: #9E9E9E; }

.planet-tooltip {
  position: absolute;
  background-color: rgba(10, 20, 40, 0.9);
  border: 1px solid rgba(100, 150, 255, 0.3);
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 11px;
  white-space: nowrap;
  z-index: 10;
  pointer-events: none;
}

.planet-name {
  font-weight: 500;
}

.planet-distance {
  font-size: 10px;
  opacity: 0.8;
}

.radar-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 11px;
}

.radar-controls input[type="range"] {
  width: 100%;
  -webkit-appearance: none;
  height: 4px;
  background: rgba(100, 150, 255, 0.3);
  border-radius: 2px;
  outline: none;
}

.radar-controls input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  background: #a0d8ff;
  border-radius: 50%;
  cursor: pointer;
}

.scale-label {
  font-size: 10px;
  opacity: 0.8;
}

/* Liste des planètes */
.planets-list {
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 6px;
  overflow: hidden;
}

.list-header {
  padding: 8px 12px;
  background-color: rgba(20, 40, 80, 0.6);
  font-size: 13px;
  font-weight: 500;
}

.list-body {
  padding: 0;
  max-height: 180px;
  overflow-y: auto;
}

.planet-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(100, 150, 255, 0.1);
  cursor: pointer;
  transition: background-color 0.2s;
}

.planet-item:hover {
  background-color: rgba(100, 150, 255, 0.1);
}

.planet-marker {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 10px;
}

/* Même couleurs que pour les points */
.planet-marker.type-earthLike { background-color: #4CAF50; }
.planet-marker.type-gasGiant { background-color: #FF9800; }
.planet-marker.type-iceWorld { background-color: #03A9F4; }
.planet-marker.type-ringed { background-color: #9C27B0; }
.planet-marker.type-oceanic { background-color: #2196F3; }
.planet-marker.type-toxicWorld { background-color: #8BC34A; }
.planet-marker.type-crystalline { background-color: #E91E63; }
.planet-marker.type-unknown { background-color: #9E9E9E; }

.planet-info {
  flex: 1;
}

.navigate-button {
  background: none;
  border: none;
  color: rgba(160, 216, 255, 0.7);
  cursor: pointer;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.navigate-button:hover {
  color: white;
  background-color: rgba(100, 150, 255, 0.2);
}

.no-planets {
  padding: 20px;
  text-align: center;
  font-size: 12px;
  color: rgba(160, 216, 255, 0.7);
}

/* Boutons d'action */
.action-buttons {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.action-buttons button {
  flex: 1;
  font-size: 11px;
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.action-buttons button i {
  font-size: 14px;
}

/* Animation */
@keyframes pulse {
  0% { opacity: 0.7; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.1); }
  100% { opacity: 0.7; transform: scale(1); }
}

/* Pour les écrans plus petits */
@media (max-width: 768px) {
  .universe-hud {
    width: 280px;
  }
}
</style>
