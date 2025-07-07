import * as THREE from 'three';
import { PlanetsConfig } from '@planets/models/planets.config';
import PlanetFactory from './PlanetFactory';
import TaskQueue from './TaskQueue';

/**
 * Générateur procédural de planètes
 * Responsabilité unique : Coordonner la génération procédurale de planètes
 * et servir de façade pour le système de planètes
 */
export class PlanetGenerator {
  /**
   * Constructeur du générateur de planètes
   * @param {THREE.Scene} scene - La scène Three.js
   * @param {THREE.Camera} camera - La caméra pour le LOD (optionnel)
   */
  constructor(scene, camera = null) {
    this.scene = scene;
    this.camera = camera;
    this.config = PlanetsConfig;

    // Liste des planètes générées
    this.planets = [];

    // File d'attente pour les opérations asynchrones
    this.taskQueue = TaskQueue.getInstance();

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
   * Génère les planètes initiales dans l'univers
   * @param {number} count - Nombre de planètes à générer
   * @param {number} universeSize - Taille de l'univers
   * @param {Object} options - Options de génération
   * @returns {Promise} - Promesse résolue lorsque toutes les planètes sont générées
   */
  async generateInitialPlanets(count, universeSize, options = {}) {
    console.log(`Génération de ${count} planètes initiales avec options:`, options);

    this.status.isGenerating = true;
    this.status.startTime = performance.now();
    this.status.totalPlanetsToGenerate = count;
    this.status.planetsGenerated = 0;

    const planetPromises = [];

    // Types prioritaires pour les premières planètes
    const priorityTypes = options.priorityTypes || this.config.priorityTypes || [];

    // Positions des planètes déjà générées
    const positions = [];

    // Configuration de l'univers
    const minDistance = options.minDistance || this.config.placement?.minDistance || 2000;
    const maxDistance = options.maxDistance || this.config.placement?.maxDistance || universeSize * 0.9;
    const minDistanceBetween = options.minDistanceBetween || this.config.placement?.minDistanceBetween || 1000;

    for (let i = 0; i < count; i++) {
      // Déterminer le type de planète
      const planetType = i < priorityTypes.length ? priorityTypes[i] : this.getRandomWeightedType();

      // Générer une position aléatoire qui ne chevauche pas les positions existantes
      const position = this.findValidPosition(positions, minDistance, maxDistance, minDistanceBetween);

      if (!position) {
        console.warn(`Impossible de trouver une position valide pour la planète ${i}`);
        continue;
      }

      // Créer la planète avec le factory
      const planetPromise = this.createPlanetWithFactory(planetType, position, null, options);
      planetPromises.push(planetPromise);

      // Ajouter la position à la liste pour les vérifications futures
      positions.push(position.clone());

      this.status.planetsGenerated++;
    }

    // Attendre que toutes les planètes soient créées
    const newPlanets = await Promise.all(planetPromises);

    // Ajouter les planètes à la scène
    newPlanets.forEach(planet => {
      if (planet && planet.object) {
        this.scene.add(planet.object);
        this.planets.push(planet);
      }
    });

    this.status.endTime = performance.now();
    console.log(`Généré ${this.status.planetsGenerated}/${count} planètes initiales en ${((this.status.endTime - this.status.startTime) / 1000).toFixed(2)}s`);

    this.status.isGenerating = false;
    return newPlanets;
  }

  /**
   * Crée une planète en utilisant le PlanetFactory
   * @param {string} type - Type de planète
   * @param {THREE.Vector3} position - Position
   * @param {number} size - Taille (null pour détermination automatique)
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Planet>} - Promesse résolue avec l'objet Planet
   */
  async createPlanetWithFactory(type, position, size = null, options = {}) {
    try {
      const planet = await PlanetFactory.createPlanetAsync(type, position, size);

      // Configuration supplémentaire si nécessaire
      if (options.rotationSpeed !== undefined) {
        planet.setRotationSpeed(options.rotationSpeed);
      }

      if (options.detailLevel === 'low' && planet.setDetailLevel) {
        planet.setDetailLevel('low');
      }

      return planet;
    } catch (error) {
      console.error(`Erreur lors de la création de la planète de type ${type}:`, error);
      return null;
    }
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

    return position;
  }

  /**
   * Génère une position aléatoire dans l'univers
   * @param {number} minDistance - Distance minimale du centre
   * @param {number} maxDistance - Distance maximale du centre
   * @returns {THREE.Vector3} - Position aléatoire
   */
  generateRandomPosition(minDistance, maxDistance) {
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
   * Génère une planète unique à la demande
   * @param {string} type - Type de planète (si non spécifié, sera choisi aléatoirement)
   * @param {Object} options - Options spécifiques
   * @returns {Promise<Object>} - La planète générée
   */
  async generateSinglePlanet(type = null, options = {}) {
    if (!type) {
      type = this.getRandomWeightedType();
    }

    // Position spécifique ou aléatoire
    let position = options.position;

    if (!position) {
      const positions = this.planets.map(p => p.object ? p.object.position : null).filter(Boolean);
      position = this.findValidPosition(
        positions,
        this.config.placement?.minDistance || 2000,
        this.config.placement?.maxDistance || 4700,
        this.config.placement?.minDistanceBetween || 2000
      );

      if (!position) {
        position = this.generateRandomPosition(2000, 4700);
      }
    }

    // Créer la planète avec le factory
    const planet = await this.createPlanetWithFactory(type, position, options.size, options);

    if (planet && planet.object) {
      this.scene.add(planet.object);
      this.planets.push(planet);
    }

    return planet;
  }

  /**
   * Planifie la génération des planètes restantes en arrière-plan
   * @param {number} startIndex - Indice de départ (nombre de planètes déjà générées)
   * @param {number} totalCount - Nombre total de planètes à générer
   * @param {Object} options - Options de génération
   */
  scheduleBackgroundGeneration(startIndex, totalCount, options = {}) {
    if (startIndex >= totalCount) return;

    console.log(`Planification de la génération en arrière-plan: ${startIndex}/${totalCount}`);

    // Générer les planètes par lots pour ne pas bloquer l'interface
    const batchSize = options.batchSize || 1;
    const delay = options.delay || 1000;
    let currentIndex = startIndex;

    const generateBatch = async () => {
      if (currentIndex >= totalCount) {
        console.log(`Génération en arrière-plan terminée: ${totalCount} planètes au total`);
        return;
      }

      const batchEndIndex = Math.min(currentIndex + batchSize, totalCount);

      try {
        for (let i = currentIndex; i < batchEndIndex; i++) {
          // Générer une planète
          await this.generateSinglePlanet(null, {
            detailLevel: "low",
            simplifiedGeometry: options.simplifiedGeometry
          });
        }

        currentIndex = batchEndIndex;

        // Programmer le prochain lot avec un délai
        setTimeout(generateBatch, delay);
      } catch (error) {
        console.error("Erreur lors de la génération d'un lot de planètes:", error);
        // Continuer malgré l'erreur
        setTimeout(generateBatch, delay);
      }
    };

    // Démarrer la génération après un court délai
    setTimeout(generateBatch, options.initialDelay || 1000);
  }

  /**
   * Sélectionne un type de planète aléatoire en fonction de la rareté
   * @returns {string} - Type de planète
   */
  getRandomWeightedType() {
    // Extraire les types et leurs pondérations
    const types = [];
    const weights = [];

    if (this.config.typeSpecific) {
      Object.keys(this.config.typeSpecific).forEach(type => {
        const typeConfig = this.config.typeSpecific[type];
        types.push(type);
        weights.push(typeConfig.rarity || 1);
      });
    }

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
   * Anime toutes les planètes
   * @param {number} delta - Delta temps pour l'animation
   */
  animate(delta) {
    // Animation de toutes les planètes
    for (const planet of this.planets) {
      if (planet && planet.update) {
        planet.update(delta);
      } else if (planet && planet.object) {
        // Animation simple pour les planètes sans méthode update
        if (planet.rotationSpeed) {
          planet.object.rotation.y += planet.rotationSpeed * delta;
        }
      }
    }
  }

  /**
   * Nettoie les ressources
   */
  clearAll() {
    for (const planet of this.planets) {
      if (planet && planet.dispose) {
        planet.dispose();
      } else if (planet && planet.object) {
        this.scene.remove(planet.object);
        this.disposePlanetObject(planet.object);
      }
    }

    this.planets = [];
  }

  /**
   * Libère les ressources d'un objet planète
   * @param {THREE.Object3D} planetObject - Objet 3D représentant la planète
   */
  disposePlanetObject(planetObject) {
    if (!planetObject) return;

    planetObject.traverse(child => {
      if (child.isMesh) {
        if (child.geometry) {
          child.geometry.dispose();
        }

        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(material => {
              this.disposeMaterial(material);
            });
          } else {
            this.disposeMaterial(child.material);
          }
        }
      }
    });
  }

  /**
   * Libère les ressources d'un matériau
   * @param {THREE.Material} material - Matériau à libérer
   */
  disposeMaterial(material) {
    // Disposer les textures
    for (const prop in material) {
      const value = material[prop];
      if (value && typeof value === 'object' && 'isTexture' in value) {
        value.dispose();
      }
    }

    // Disposer le matériau lui-même
    material.dispose();
  }
}

// Fonction de création d'un générateur de planètes
export function createPlanetGenerator(scene, camera = null) {
  return new PlanetGenerator(scene, camera);
}
