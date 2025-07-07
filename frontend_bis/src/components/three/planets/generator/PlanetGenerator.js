import * as THREE from 'three';
import { planetFactory } from '../factory/PlanetFactory';
import { createPlanetManager } from '../manager/PlanetManager';
import { createLODManager } from '../lod/PlanetLODManager';
import { PlanetsConfig } from '@/config/planets.config';

/**
 * Générateur procédural de planètes
 * Responsabilité unique : Coordonner la génération procédurale de planètes
 * et servir de façade pour le système de planètes
 */
export class PlanetGenerator {
  /**
   * Constructeur du générateur de planètes
   * @param {THREE.Scene} scene - La scène Three.js
   * @param {THREE.Camera} camera - La caméra pour le LOD
   */
  constructor(scene, camera = null) {
    this.scene = scene;
    this.camera = camera;
    this.config = PlanetsConfig;

    // Instancier les sous-systèmes
    this.manager = createPlanetManager(scene);
    this.lodManager = camera ? createLODManager(camera) : null;

    // Compteur pour les opérations de génération
    this.generationCount = 0;

    // Statut
    this.status = {
      isGenerating: false,
      planetsGenerated: 0,
      totalPlanetsToGenerate: 0,
      startTime: 0,
      endTime: 0
    };
  }

  /**
   * Initialise le générateur et crée les planètes initiales
   * @param {Object} options - Options d'initialisation
   * @returns {Promise} - Promesse résolue lorsque la génération initiale est terminée
   */
  initialize(options = {}) {
    console.log('Initialisation du générateur de planètes avec options:', options);

    this.status.isGenerating = true;
    this.status.startTime = performance.now();

    // Calculer le nombre total à générer
    const totalCount = options.count || this.config.loading?.count || 10;
    const initialCount = options.initialCount || Math.min(3, totalCount);

    this.status.totalPlanetsToGenerate = totalCount;
    this.status.planetsGenerated = 0;

    // Offrir une promesse qui sera résolue lorsque la génération sera terminée
    return new Promise(async (resolve) => {
      // Générer les planètes initiales
      await this.generateInitialPlanets(initialCount, options);

      // Si demandé, générer des planètes supplémentaires en arrière-plan
      if (totalCount > initialCount && this.config.loading?.backgroundGeneration !== false) {
        this.scheduleBackgroundGeneration(initialCount, totalCount, options);
      } else {
        this.status.isGenerating = false;
        this.status.endTime = performance.now();
        console.log(`Génération terminée en ${((this.status.endTime - this.status.startTime) / 1000).toFixed(2)}s`);
      }

      // Résoudre immédiatement avec les planètes initiales
      resolve(Array.from(this.manager.planets.keys()));
    });
  }

  /**
   * Génère les planètes initiales dans l'univers
   * @param {number} count - Nombre de planètes à générer
   * @param {Object} options - Options de génération
   * @returns {Promise} - Promesse résolue lorsque toutes les planètes sont générées
   */
  async generateInitialPlanets(count, options = {}) {
    console.log(`Génération de ${count} planètes initiales avec options:`, options);

    // Types prioritaires pour les premières planètes
    const priorityTypes = options.priorityTypes || this.config.loading?.priorityTypes || [];

    const positions = [];
    const minDistance = this.config.placement?.minDistance || 2000;
    const maxDistance = this.config.placement?.maxDistance || 4700;
    const minDistanceBetween = this.config.placement?.minDistanceBetween || 2000;

    for (let i = 0; i < count; i++) {
      // Déterminer le type de planète
      const planetType = i < priorityTypes.length ? priorityTypes[i] : this.getRandomWeightedType();

      // Déterminer si on doit utiliser une géométrie simplifiée
      const simplified = options.simplifiedGeometry ||
                        (this.config.geometry?.simplifiedGeometry &&
                         this.config.geometry.simplifiedGeometry.initial);

      // Générer une position aléatoire et valide
      const position = this.findValidPosition(positions, minDistance, maxDistance, minDistanceBetween);

      if (!position) {
        console.warn(`Impossible de trouver une position valide pour la planète ${i}`);
        continue;
      }

      // Créer et ajouter la planète
      const planetId = await this.manager.createAndAddPlanet(planetType, null, {
        position,
        segments: simplified ? this.config.geometry?.simplifiedGeometry?.segments : undefined,
        detailLevel: simplified ? "low" : "high",
        rotationSpeed: this.getRandomRotationSpeed(planetType)
      });

      if (planetId && this.lodManager) {
        const planetGroup = this.manager.getPlanet(planetId);
        this.lodManager.registerPlanet(planetId, planetGroup, {
          onDetailChange: (group, detail, segments) => {
            // Mettre à jour le niveau de détail des composants
            group.traverse(child => {
              if (child.isMesh && child.geometry && child.geometry.type === 'SphereGeometry') {
                const radius = child.geometry.parameters.radius;
                const newGeometry = new THREE.SphereGeometry(radius, segments, segments);
                child.geometry.dispose();
                child.geometry = newGeometry;
              }
            });
          }
        });
      }

      this.status.planetsGenerated++;
    }

    console.log(`Généré ${this.status.planetsGenerated}/${count} planètes initiales`);
  }

  /**
   * Planifie la génération des planètes restantes en arrière-plan
   * @param {number} startIndex - Indice de départ (nombre de planètes déjà générées)
   * @param {number} totalCount - Nombre total de planètes à générer
   * @param {Object} options - Options de génération
   */
  scheduleBackgroundGeneration(startIndex, totalCount, options) {
    if (startIndex >= totalCount) return;

    console.log(`Planification de la génération en arrière-plan: ${startIndex}/${totalCount}`);

    // Générer les planètes par lots pour ne pas bloquer l'interface
    const batchSize = 2;
    let currentIndex = startIndex;

    const generateBatch = async () => {
      if (currentIndex >= totalCount) {
        this.status.isGenerating = false;
        this.status.endTime = performance.now();
        console.log(`Génération en arrière-plan terminée en ${((this.status.endTime - this.status.startTime) / 1000).toFixed(2)}s`);
        return;
      }

      const batchEndIndex = Math.min(currentIndex + batchSize, totalCount);
      const positions = Array.from(this.manager.planets.values()).map(p => p.group.position);

      for (let i = currentIndex; i < batchEndIndex; i++) {
        // Générer une planète de type aléatoire
        const planetType = this.getRandomWeightedType();

        const position = this.findValidPosition(
          positions,
          this.config.placement?.minDistance || 2000,
          this.config.placement?.maxDistance || 4700,
          this.config.placement?.minDistanceBetween || 2000
        );

        if (position) {
          const planetId = await this.manager.createAndAddPlanet(planetType, null, {
            position,
            segments: this.config.geometry?.lod?.thresholds?.[2]?.segments || 16,
            detailLevel: "low",
            rotationSpeed: this.getRandomRotationSpeed(planetType)
          });

          if (planetId && this.lodManager) {
            const planetGroup = this.manager.getPlanet(planetId);
            this.lodManager.registerPlanet(planetId, planetGroup, {
              onDetailChange: (group, detail, segments) => {
                group.traverse(child => {
                  if (child.isMesh && child.geometry && child.geometry.type === 'SphereGeometry') {
                    const radius = child.geometry.parameters.radius;
                    const newGeometry = new THREE.SphereGeometry(radius, segments, segments);
                    child.geometry.dispose();
                    child.geometry = newGeometry;
                  }
                });
              }
            });
          }

          this.status.planetsGenerated++;
        }
      }

      currentIndex = batchEndIndex;

      // Programmer le prochain lot avec un délai
      setTimeout(generateBatch, 500);
    };

    // Démarrer la génération après un court délai
    setTimeout(generateBatch, 1000);
  }

  /**
   * Trouve une position valide qui ne chevauche pas les positions existantes
   * @param {Array<THREE.Vector3>} existingPositions - Positions à éviter
   * @param {number} minDistance - Distance minimale du centre
   * @param {number} maxDistance - Distance maximale du centre
   * @param {number} minDistanceBetween - Distance minimale entre positions
   * @returns {THREE.Vector3|null} - Position valide ou null si aucune trouvée
   */
  findValidPosition(existingPositions, minDistance, maxDistance, minDistanceBetween) {
    let position;
    let isValidPosition = false;
    let attempts = 0;

    while (!isValidPosition && attempts < 50) {
      position = this.generateRandomPosition(minDistance, maxDistance);

      // Vérifier la distance avec les positions existantes
      isValidPosition = true;

      for (const existingPos of existingPositions) {
        if (position.distanceTo(existingPos) < minDistanceBetween) {
          isValidPosition = false;
          break;
        }
      }

      attempts++;
    }

    if (!isValidPosition) {
      return null;
    }

    // Ajouter la position à la liste
    existingPositions.push(position);

    return position;
  }

  /**
   * Génère une planète unique à la demande
   * @param {string} type - Type de planète (si non spécifié, sera choisi aléatoirement)
   * @param {Object} options - Options spécifiques
   * @returns {Promise<string>} - Identifiant de la planète générée
   */
  async generatePlanet(type, options = {}) {
    if (!type) {
      type = this.getRandomWeightedType();
    }

    // Calculer la taille en fonction du type
    const size = options.size || planetFactory.getSizeForType(type);

    // Position spécifique ou aléatoire
    let position = options.position;

    if (!position) {
      const positions = Array.from(this.manager.planets.values()).map(p => p.group.position);
      position = this.findValidPosition(
        positions,
        this.config.placement?.minDistance || 2000,
        this.config.placement?.maxDistance || 4700,
        this.config.placement?.minDistanceBetween || 2000
      );

      if (!position) {
        position = this.generateRandomPosition();
      }
    }

    const planetId = await this.manager.createAndAddPlanet(type, size, {
      position,
      ...options,
      rotationSpeed: options.rotationSpeed || this.getRandomRotationSpeed(type)
    });

    if (planetId && this.lodManager) {
      const planetGroup = this.manager.getPlanet(planetId);
      this.lodManager.registerPlanet(planetId, planetGroup);
    }

    return planetId;
  }

  /**
   * Génère une position aléatoire dans l'univers
   * @param {number} minDistance - Distance minimale du centre
   * @param {number} maxDistance - Distance maximale du centre
   * @returns {THREE.Vector3} - Position aléatoire
   */
  generateRandomPosition(minDistance = null, maxDistance = null) {
    // Valeurs par défaut si non spécifiées
    minDistance = minDistance || this.config.placement?.minDistance || 2000;
    maxDistance = maxDistance || this.config.placement?.maxDistance || 4700;

    // Générer une position aléatoire dans une sphère
    const phi = Math.random() * Math.PI * 2;
    const theta = Math.acos(2 * Math.random() - 1);
    const distance = minDistance + Math.random() * (maxDistance - minDistance);

    return new THREE.Vector3(
      distance * Math.sin(theta) * Math.cos(phi),
      distance * Math.sin(theta) * Math.sin(phi),
      distance * Math.cos(theta)
    );
  }

  /**
   * Génère une vitesse de rotation aléatoire pour un type de planète
   * @param {string} type - Type de planète
   * @returns {number} - Vitesse de rotation
   */
  getRandomRotationSpeed(type) {
    const speed = planetFactory.getRotationSpeed(type);

    // Inverser aléatoirement la rotation
    return Math.random() > 0.7 ? -speed : speed;
  }

  /**
   * Sélectionne un type de planète aléatoire en fonction de la rareté
   * @returns {string} - Type de planète
   */
  getRandomWeightedType() {
    // Extraire les types et leurs pondérations
    const types = [];
    const weights = [];

    Object.keys(this.config.typeSpecific || {}).forEach(type => {
      const typeConfig = this.config.typeSpecific[type];
      types.push(type);
      weights.push(typeConfig.rarity || 1);
    });

    if (types.length === 0) {
      return 'earthLike'; // Type par défaut
    }

    // Calculer la somme de tous les poids
    const totalWeight = weights.reduce((acc, weight) => acc + weight, 0);

    // Générer un nombre aléatoire
    let random = Math.random() * totalWeight;

    // Déterminer le type correspondant
    for (let i = 0; i < types.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return types[i];
      }
    }

    // Valeur par défaut
    return types[0];
  }

  /**
   * Anime toutes les planètes et met à jour le LOD
   * @param {number} delta - Delta temps pour l'animation
   */
  update(delta) {
    // Animation des planètes
    this.manager.update();

    // Mise à jour du LOD si activé
    if (this.lodManager) {
      this.lodManager.update();
    }
  }

  /**
   * Nettoie les ressources avant de détruire le générateur
   */
  dispose() {
    if (this.lodManager) {
      this.lodManager.dispose();
    }
    this.manager.removeAllPlanets();
  }

  /**
   * Retourne les statistiques actuelles de génération
   * @returns {Object} - Statistiques de génération
   */
  getGenerationStats() {
    return {
      ...this.status,
      planetsCount: this.manager.planets.size,
      types: this.countPlanetsByType()
    };
  }

  /**
   * Compte le nombre de planètes par type
   * @returns {Object} - Décompte des planètes par type
   */
  countPlanetsByType() {
    const counts = {};

    for (const [id, planet] of this.manager.planets.entries()) {
      const type = planet.options.type;
      if (!counts[type]) {
        counts[type] = 0;
      }
      counts[type]++;
    }

    return counts;
  }
}

// Fonction de création d'un générateur de planètes
export function createPlanetGenerator(scene, camera = null) {
  return new PlanetGenerator(scene, camera);
}
