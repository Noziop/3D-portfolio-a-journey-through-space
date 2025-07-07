import * as THREE from 'three';
import PlanetConfig from './PlanetConfig';
import Planet from './Planet';
import TaskQueue from './TaskQueue';

// Importation des types spécifiques de planètes
import EarthLikePlanet from './types/EarthLikePlanet';
import GasGiantPlanet from './types/GasGiantPlanet';
import IceWorldPlanet from './types/IceWorldPlanet';
import LavaWorldPlanet from './types/LavaWorldPlanet';
import DesertPlanet from './types/DesertPlanet';
import RingedPlanet from './types/RingedPlanet';
import OceanicPlanet from './types/OceanicPlanet';
import ToxicPlanet from './types/ToxicPlanet';
import CrystallinePlanet from './types/CrystallinePlanet';
import VolcanicPlanet from './types/VolcanicPlanet';
import BinaryPlanet from './types/BinaryPlanet';
import DimensionalRiftPlanet from './types/DimensionalRiftPlanet';
import ArtificialPlanet from './types/ArtificialPlanet';

/**
 * Usine de création des planètes
 * Centralise la logique de création des différents types de planètes
 */
export default class PlanetFactory {
  /**
   * Crée une planète en fonction de son type
   * @param {String} type - Type de planète à créer
   * @param {THREE.Vector3} position - Position de la planète
   * @param {Number} size - Taille de la planète (null pour taille aléatoire selon le type)
   * @returns {Planet} Instance de la planète créée
   */
  static createPlanet(type, position, size = null) {
    // Utiliser une taille adaptée si non spécifiée
    if (size === null) {
      size = PlanetFactory.getRandomSizeForType(type);
    }

    // Utiliser les classes spécifiques en fonction du type
    switch (type) {
      case 'earthLike':
        return new EarthLikePlanet(position, size);

      case 'gasGiant':
        return new GasGiantPlanet(position, size);

      case 'iceWorld':
        return new IceWorldPlanet(position, size);

      case 'lavaWorld':
        return new LavaWorldPlanet(position, size);

      case 'desert':
        return new DesertPlanet(position, size);

      case 'ringed':
        return new RingedPlanet(position, size);

      case 'oceanic':
        return new OceanicPlanet(position, size);

      case 'toxic':
        return new ToxicPlanet(position, size);

      case 'crystalline':
        return new CrystallinePlanet(position, size);

      case 'volcanic':
        return new VolcanicPlanet(position, size);

      case 'binary':
        return new BinaryPlanet(position, size);

      case 'dimensionalRift':
        return new DimensionalRiftPlanet(position, size);

      case 'artificial':
        return new ArtificialPlanet(position, size);

      default:
        console.log(`Type de planète ${type} pas encore implémenté spécifiquement, utilisation de la classe générique`);
        return new Planet(type, position, size);
    }
  }

  /**
   * Crée une planète de façon asynchrone avec placeholder immédiat
   * @param {String} type - Type de planète
   * @param {THREE.Vector3} position - Position
   * @param {Number} size - Taille
   * @returns {Promise<Planet>} Promesse résolue avec la planète
   */
  static createPlanetAsync(type, position, size = null) {
    return new Promise((resolve) => {
      // Créer la planète (le constructeur crée automatiquement un placeholder)
      const planet = this.createPlanet(type, position, size);

      // Résoudre immédiatement avec le placeholder
      resolve(planet);

      // La planète s'améliorera d'elle-même progressivement
      // grâce au mécanisme intégré dans la classe Planet
    });
  }

  /**
   * Génère un ensemble de planètes réparties dans l'univers
   * @param {Number} count - Nombre de planètes à générer
   * @param {Object} options - Options de génération
   * @returns {Promise<Array<Planet>>} Promesse résolue avec un tableau de planètes
   */
  static generatePlanets(count, options = {}) {
    const taskQueue = TaskQueue.getInstance();
    const planets = [];
    const positions = [];

    // Configuration
    const minDistance = options.minDistance || PlanetConfig.UNIVERSE.MIN_DISTANCE;
    const maxDistance = options.maxDistance || PlanetConfig.UNIVERSE.MAX_DISTANCE;
    const minDistanceBetween = options.minDistanceBetween || PlanetConfig.UNIVERSE.MIN_DISTANCE_BETWEEN;

    // Types prioritaires si spécifiés
    const planetTypes = options.priorityTypes || PlanetConfig.PLANET_TYPES;

    // Création des planètes en tâches asynchrones
    return new Promise((resolve) => {
      // Fonction récursive pour créer les planètes une par une
      const createNextPlanet = (index) => {
        if (index >= count) {
          resolve(planets);
          return;
        }

        // Ajouter la tâche à la file d'attente
        taskQueue.addTask(() => {
          // Choisir un type aléatoire
          const type = planetTypes[Math.floor(Math.random() * planetTypes.length)];

          // Trouver une position valide
          let position;
          let isValidPosition = false;
          let attempts = 0;

          while (!isValidPosition && attempts < 10) {
            // Coordonnées sphériques aléatoires
            const phi = Math.random() * Math.PI * 2;
            const theta = Math.acos(2 * Math.random() - 1);
            const distance = minDistance + Math.random() * (maxDistance - minDistance);

            position = new THREE.Vector3(
              distance * Math.sin(theta) * Math.cos(phi),
              distance * Math.sin(theta) * Math.sin(phi),
              distance * Math.cos(theta)
            );

            // Vérifier la distance avec les planètes existantes
            isValidPosition = true;
            for (const pos of positions) {
              if (position.distanceTo(pos) < minDistanceBetween) {
                isValidPosition = false;
                break;
              }
            }

            attempts++;
          }

          if (isValidPosition) {
            // Créer la planète
            const planet = PlanetFactory.createPlanetAsync(type, position);
            planet.then(p => {
              planets.push(p);
              positions.push(position.clone());

              // Continuer avec la prochaine planète
              createNextPlanet(index + 1);
            });
          } else {
            console.warn(`Impossible de trouver une position valide après ${attempts} tentatives`);
            // Passer à la suivante quand même
            createNextPlanet(index + 1);
          }

          return true; // Pour la promesse de la tâche
        }, PlanetConfig.GENERATION.PRIORITY.NORMAL, `create-planet-${index}`);
      };

      // Démarrer la génération
      createNextPlanet(0);
    });
  }

  /**
   * Obtient une taille aléatoire appropriée pour un type de planète
   * @param {String} type - Type de planète
   * @returns {Number} Taille en unités 3D
   */
  static getRandomSizeForType(type) {
    // Utiliser la méthode déjà présente dans PlanetConfig qui contient les bonnes données
    return PlanetConfig.getRandomSizeForType(type);
  }
}
