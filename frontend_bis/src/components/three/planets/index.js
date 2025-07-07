/**
 * Point d'entrée du système de génération de planètes
 * Architecture basée sur le principe SRP (Single Responsibility Principle)
 */

// Exporter le générateur principal (façade)
export { PlanetGenerator, createPlanetGenerator } from './generator/PlanetGenerator';

// Exporter les gestionnaires
export { createPlanetManager } from './manager/PlanetManager';
export { createLODManager } from './lod/PlanetLODManager';

// Exporter la factory de planètes
export { planetFactory } from './factory/PlanetFactory';

// Exporter les utilitaires si nécessaire pour une utilisation externe
export { textureLoader } from './utils/TextureLoader';
export { materialFactory } from './utils/MaterialFactory';

// Exporter la classe de base pour les développeurs qui voudraient créer leurs propres types
export { BasePlanet } from './core/BasePlanet';

/**
 * Fonction d'initialisation du système de planètes
 * @param {Object} config - Configuration système optionnelle
 * @returns {Object} - L'API du système de planètes
 */
export function initializePlanetSystem(config = {}) {
  // Des initialisations spécifiques du système peuvent être ajoutées ici
  console.log('Initialisation du système de génération de planètes');

  // Retourner les composants principaux pour une utilisation facile
  return {
    createGenerator: createPlanetGenerator,
    factory: planetFactory,
    utils: {
      textureLoader,
      materialFactory
    }
  };
}

/**
 * Fonction utilitaire pour créer rapidement un système planétaire
 * @param {THREE.Scene} scene - Scène Three.js
 * @param {THREE.Camera} camera - Caméra pour le LOD
 * @param {Object} options - Options de configuration
 * @returns {Object} - API pour interagir avec le système créé
 */
export async function setupPlanetarySystem(scene, camera, options = {}) {
  // Créer le générateur
  const generator = createPlanetGenerator(scene, camera);

  // Initialiser avec les options fournies
  const planetIds = await generator.initialize(options);

  return {
    generator,
    planetIds,
    update: (delta) => generator.update(delta),
    dispose: () => generator.dispose()
  };
}
