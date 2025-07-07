import * as THREE from 'three';
import { BasePlanet } from '../core/BasePlanet';
import { PlanetsConfig } from '@/config/planets.config';

// Importer tous les types de planètes
import { EarthLikePlanet } from '../types/EarthLikePlanet';
import { GasGiantPlanet } from '../types/GasGiantPlanet';
import { RingedPlanet } from '../types/RingedPlanet';
import { IceWorldPlanet } from '../types/IceWorldPlanet';
import { OceanicPlanet } from '../types/OceanicPlanet';
import { ToxicPlanet } from '../types/ToxicPlanet';
import { DesertPlanet } from '../types/DesertPlanet';
import { LavaWorldPlanet } from '../types/LavaWorldPlanet';
import { CrystallinePlanet } from '../types/CrystallinePlanet';

/**
 * Factory pour la création de planètes
 * Responsabilité unique : Créer des instances de planètes selon leur type
 */
export class PlanetFactory {
  constructor() {
    this.config = PlanetsConfig;
    this.planetTypesMap = {
      'earthLike': EarthLikePlanet,
      'gasGiant': GasGiantPlanet,
      'ringed': RingedPlanet,
      'iceWorld': IceWorldPlanet,
      'oceanic': OceanicPlanet,
      'toxicWorld': ToxicPlanet,
      'desert': DesertPlanet,
      'lavaWorld': LavaWorldPlanet,
      'crystalline': CrystallinePlanet
    };
  }

  /**
   * Enregistre un type de planète
   * @param {string} type - Nom du type de planète
   * @param {class} PlanetClass - Classe de planète
   */
  registerPlanetType(type, PlanetClass) {
    if (!(PlanetClass.prototype instanceof BasePlanet) && !(typeof PlanetClass.create === 'function')) {
      console.warn(`La classe ${PlanetClass.name} ne semble pas hériter de BasePlanet ou ne possède pas de méthode create()`);
    }
    this.planetTypesMap[type] = PlanetClass;
  }

  /**
   * Définit les configurations par défaut pour les types de planètes
   * @param {Object} configs - Configurations par type
   */
  setDefaultConfigs(configs) {
    this.config = { ...this.config, ...configs };
  }

  /**
   * Crée une planète en fonction du type demandé
   * @param {string} type - Type de planète
   * @param {number} size - Taille de la planète (si non spécifiée, sera déterminée par le type)
   * @param {Object} options - Options spécifiques
   * @returns {Promise<THREE.Group>} - Groupe contenant la planète
   */
  async createPlanet(type, size = null, options = {}) {
    console.log(`Création d'une planète de type ${type}`);

    // Vérifier si le type de planète est supporté
    if (!this.planetTypesMap[type]) {
      console.warn(`Type de planète non supporté: ${type}, utilisation du type par défaut`);
      type = 'earthLike';

      // Si aucun type par défaut n'est disponible
      if (!this.planetTypesMap[type]) {
        return this.createGenericPlanet(type, size || 1, options);
      }
    }

    // Obtenir la configuration pour ce type de planète
    const typeConfig = this.config.typeSpecific?.[type] || {};

    // Si la taille n'est pas spécifiée, la déterminer en fonction du type
    if (!size) {
      size = this.getSizeForType(type);
    }

    // Obtenir la classe de planète correspondante
    const PlanetClass = this.planetTypesMap[type];

    try {
      // Créer la planète avec la classe spécifique
      const planetGroup = await PlanetClass.create(size, options, {
        ...this.config.common,
        ...typeConfig,
        ...options
      });

      return planetGroup;
    } catch (error) {
      console.error(`Erreur lors de la création de la planète de type ${type}:`, error);
      return this.createGenericPlanet(type, size, options);
    }
  }

  /**
   * Crée une planète aléatoire
   * @param {number} minSize - Taille minimale
   * @param {number} maxSize - Taille maximale
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} - Objet contenant le groupe et le type de planète
   */
  async createRandomPlanet(minSize = 1, maxSize = 5, options = {}) {
    // Sélectionner un type aléatoire
    const types = Object.keys(this.planetTypesMap);
    const randomType = types[Math.floor(Math.random() * types.length)];

    // Générer une taille aléatoire
    const size = minSize + Math.random() * (maxSize - minSize);

    // Créer la planète
    const group = await this.createPlanet(randomType, size, options);

    return { type: randomType, group, size };
  }

  /**
   * Crée une planète générique (fallback)
   * @param {string} type - Type de planète
   * @param {number} size - Taille de la planète
   * @param {Object} options - Options spécifiques
   * @returns {THREE.Group} - Le groupe contenant la planète
   */
  createGenericPlanet(type, size, options = {}) {
    console.log(`Création d'une planète générique de type ${type}`);

    // Configuration du type ou par défaut
    const typeConfig = this.config.typeSpecific?.[type] || this.config.typeSpecific?.earthLike || {};

    // Créer un groupe pour contenir la planète
    const group = new THREE.Group();
    group.userData = { isPlanet: true, planetType: 'generic' };

    // Paramètres de base
    const segments = options.segments || this.config.geometry?.defaultSegments || 32;

    // Créer la géométrie de base
    const geometry = new THREE.SphereGeometry(size, segments, segments);

    // Matériau de base
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(typeConfig.colors?.base || 0x888888),
      roughness: 0.7,
      metalness: 0.2
    });

    // Créer le mesh principal
    const planet = new THREE.Mesh(geometry, material);
    planet.name = 'PlanetBody';
    planet.castShadow = true;
    planet.receiveShadow = true;

    group.add(planet);

    // Ajouter une atmosphère simple si configurée
    if (typeConfig.hasAtmosphere) {
      const atmosphere = this.createSimpleAtmosphere(
        size * 1.05,
        typeConfig.atmosphereParams?.color || 0x8888ff,
        typeConfig.atmosphereParams?.opacity || 0.3
      );
      atmosphere.name = 'Atmosphere';
      group.add(atmosphere);
    }

    return group;
  }

  /**
   * Crée une atmosphère simple
   * @param {number} size - Taille de l'atmosphère
   * @param {number} color - Couleur de l'atmosphère
   * @param {number} opacity - Opacité de l'atmosphère
   * @returns {THREE.Mesh} - Mesh de l'atmosphère
   */
  createSimpleAtmosphere(size, color, opacity) {
    const geometry = new THREE.SphereGeometry(size, 32, 32);
    const material = new THREE.MeshPhongMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });

    return new THREE.Mesh(geometry, material);
  }

  /**
   * Détermine la taille d'une planète en fonction de son type
   * @param {string} type - Type de planète
   * @returns {number} - Taille de la planète
   */
  getSizeForType(type) {
    const typeConfig = this.config.typeSpecific?.[type] || {};
    const defaultSize = this.config.common?.size?.default || 1;

    if (!typeConfig.size) {
      return defaultSize;
    }

    const sizeRange = typeConfig.size;

    // Si une taille fixe est spécifiée
    if (typeof sizeRange === 'number') {
      return sizeRange;
    }

    // Si une plage est spécifiée
    if (sizeRange.min !== undefined && sizeRange.max !== undefined) {
      return sizeRange.min + Math.random() * (sizeRange.max - sizeRange.min);
    }

    // Valeur par défaut
    return defaultSize;
  }

  /**
   * Détermine la vitesse de rotation d'une planète
   * @param {string} type - Type de planète
   * @returns {number} - Vitesse de rotation
   */
  getRotationSpeed(type) {
    const typeConfig = this.config.typeSpecific?.[type] || {};
    const defaultSpeed = this.config.common?.rotationSpeed?.default || 0.001;

    if (!typeConfig.rotationSpeed) {
      return defaultSpeed;
    }

    const speedRange = typeConfig.rotationSpeed;

    // Si une vitesse fixe est spécifiée
    if (typeof speedRange === 'number') {
      return speedRange;
    }

    // Si une plage est spécifiée
    if (speedRange.min !== undefined && speedRange.max !== undefined) {
      return speedRange.min + Math.random() * (speedRange.max - speedRange.min);
    }

    // Valeur par défaut
    return defaultSpeed;
  }
}

// Instance singleton
export const planetFactory = new PlanetFactory();
