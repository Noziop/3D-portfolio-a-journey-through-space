import * as THREE from 'three';
// LOD est maintenant importé directement depuis THREE au lieu du chemin examples/jsm
// import { LOD } from 'three/examples/jsm/objects/LOD.js';

/**
 * Gestionnaire de niveau de détail (LOD) pour les planètes
 * Permet d'optimiser les performances en fonction de la distance
 */
export class PlanetLODManager {
  /**
   * Constructeur du gestionnaire de LOD
   * @param {THREE.Camera} camera - Caméra pour calculer les distances
   */
  constructor(camera) {
    // Stocker la référence à la caméra
    this.camera = camera;

    // Map des planètes gérées
    this.planets = new Map();

    // Niveaux de détail prédéfinis
    this.detailLevels = {
      high: { segments: 128, distance: 0 },      // Haute résolution, utilisée de près
      medium: { segments: 64, distance: 50 },    // Résolution moyenne, utilisée à distance modérée
      low: { segments: 32, distance: 150 },      // Basse résolution, utilisée à grande distance
      veryLow: { segments: 16, distance: 300 }   // Très basse résolution, utilisée à très grande distance
    };

    // Fonctions de création de géométrie par type
    this.geometryCreators = {
      sphere: this.createSphereGeometry.bind(this),
      // Possibilité d'ajouter d'autres formes à l'avenir
    };
  }

  /**
   * Crée une géométrie sphérique avec un niveau de détail spécifique
   * @param {number} radius - Rayon de la sphère
   * @param {number} segments - Nombre de segments (résolution)
   * @returns {THREE.SphereGeometry} - La géométrie créée
   */
  createSphereGeometry(radius, segments) {
    return new THREE.SphereGeometry(radius, segments, segments);
  }

  /**
   * Crée un objet LOD pour une planète
   * @param {Object} options - Options de configuration
   * @returns {THREE.LOD} - L'objet LOD configuré
   */
  createPlanetLOD(options = {}) {
    const {
      radius = 1,
      material,
      type = 'sphere',
      customLevels = null,
      renderOrder = 0
    } = options;

    // Utiliser les niveaux personnalisés ou par défaut
    const levels = customLevels || this.detailLevels;

    // Créer l'objet LOD
    const planetLOD = new THREE.LOD();

    // Fonction de création de géométrie
    const createGeometry = this.geometryCreators[type] || this.geometryCreators.sphere;

    // Créer les différents niveaux de détail
    Object.entries(levels).forEach(([levelName, levelData]) => {
      const { segments, distance } = levelData;

      // Créer la géométrie avec les paramètres du niveau
      const geometry = createGeometry(radius, segments);

      // Créer le mesh avec la géométrie et le matériau
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = renderOrder;

      // Configurer les propriétés d'ombre
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Ajouter le niveau au LOD
      planetLOD.addLevel(mesh, distance);
    });

    return planetLOD;
  }

  /**
   * Met à jour la configuration de LOD d'une planète existante
   * @param {THREE.LOD} planetLOD - L'objet LOD à mettre à jour
   * @param {Object} options - Options de configuration
   */
  updatePlanetLOD(planetLOD, options = {}) {
    const {
      radius = null,
      material = null,
      customLevels = null
    } = options;

    if (!planetLOD || !planetLOD.isLOD) return;

    // Mettre à jour chaque niveau avec les nouvelles options
    const levels = customLevels || this.detailLevels;

    Object.entries(levels).forEach(([levelName, levelData], index) => {
      const { segments, distance } = levelData;

      // Vérifier si le niveau existe
      if (index < planetLOD.levels.length) {
        const level = planetLOD.levels[index];

        // Mettre à jour la distance
        level.distance = distance;

        // Mettre à jour le matériau si fourni
        if (material && level.object) {
          level.object.material = material;
        }

        // Mettre à jour la géométrie si le rayon est modifié
        if (radius !== null && level.object) {
          const oldGeometry = level.object.geometry;
          const createGeometry = this.geometryCreators.sphere;
          level.object.geometry = createGeometry(radius, segments);

          // Disposer de l'ancienne géométrie
          oldGeometry.dispose();
        }
      }
    });
  }

  /**
   * Calcule le niveau de détail optimal basé sur la distance
   * @param {number} distance - Distance à la caméra
   * @param {number} planetRadius - Rayon de la planète
   * @returns {string} - Nom du niveau de détail optimal
   */
  getOptimalLODLevel(distance, planetRadius) {
    // Ajuster la distance en fonction de la taille de la planète
    const adjustedDistance = distance / planetRadius;

    // Déterminer le niveau de détail approprié
    if (adjustedDistance < 10) {
      return 'high';
    } else if (adjustedDistance < 50) {
      return 'medium';
    } else if (adjustedDistance < 100) {
      return 'low';
    } else {
      return 'veryLow';
    }
  }

  /**
   * Dispose les géométries de tous les niveaux d'un objet LOD
   * @param {THREE.LOD} lodObject - L'objet LOD à nettoyer
   */
  disposeLODGeometries(lodObject) {
    if (!lodObject || !lodObject.isLOD) return;

    lodObject.levels.forEach(level => {
      if (level.object && level.object.geometry) {
        level.object.geometry.dispose();
      }
    });
  }

  /**
   * Enregistre une planète pour la gestion du LOD
   * @param {string} id - Identifiant de la planète
   * @param {THREE.Group} planetGroup - Groupe de la planète
   * @param {Object} options - Options supplémentaires
   */
  registerPlanet(id, planetGroup, options = {}) {
    this.planets.set(id, {
      group: planetGroup,
      currentDetail: 'medium', // Détail initial
      lastChecked: 0,
      options
    });
  }

  /**
   * Met à jour le niveau de détail de toutes les planètes enregistrées
   */
  update() {
    if (!this.camera) return;

    const now = performance.now();

    // Mettre à jour chaque planète
    for (const [id, planetData] of this.planets.entries()) {
      // Ne pas vérifier trop souvent pour les performances
      if (now - planetData.lastChecked < 1000) continue;

      const { group, currentDetail, options } = planetData;

      // Calculer la distance entre la planète et la caméra
      const distance = group.position.distanceTo(this.camera.position);

      // Estimer le rayon de la planète
      let planetRadius = 1; // Valeur par défaut

      // Essayer de trouver le mesh principal pour obtenir le rayon
      group.traverse(child => {
        if (child.isMesh && child.name === 'PlanetBody' && child.geometry && child.geometry.parameters) {
          planetRadius = child.geometry.parameters.radius || 1;
        }
      });

      // Déterminer le niveau de détail optimal
      const optimalDetail = this.getOptimalLODLevel(distance, planetRadius);

      // Si le niveau de détail change, mettre à jour la géométrie
      if (optimalDetail !== currentDetail) {
        const segments = this.detailLevels[optimalDetail].segments;

        // Appeler le callback onDetailChange si défini
        if (options.onDetailChange) {
          options.onDetailChange(group, optimalDetail, segments);
        } else {
          // Mise à jour par défaut
          this.updateGroupGeometry(group, segments);
        }

        // Mettre à jour les données
        planetData.currentDetail = optimalDetail;
      }

      // Mettre à jour le timestamp
      planetData.lastChecked = now;
    }
  }

  /**
   * Met à jour la géométrie d'un groupe
   * @param {THREE.Group} group - Le groupe à mettre à jour
   * @param {number} segments - Nombre de segments pour la nouvelle géométrie
   */
  updateGroupGeometry(group, segments) {
    group.traverse(child => {
      if (child.isMesh && child.geometry && child.geometry.type === 'SphereGeometry') {
        const radius = child.geometry.parameters.radius;
        const newGeometry = new THREE.SphereGeometry(radius, segments, segments);
        child.geometry.dispose();
        child.geometry = newGeometry;
      }
    });
  }

  /**
   * Supprime une planète du gestionnaire
   * @param {string} id - Identifiant de la planète
   * @returns {boolean} - Succès de l'opération
   */
  unregisterPlanet(id) {
    return this.planets.delete(id);
  }

  /**
   * Nettoie les ressources utilisées par le gestionnaire
   */
  dispose() {
    this.planets.clear();
    this.camera = null;
  }
}

// Fonction de création d'un gestionnaire de LOD
export function createLODManager(camera) {
  return new PlanetLODManager(camera);
}
