/**
 * Fichier de configuration centralisé
 *
 * Ce fichier regroupe toutes les configurations des différents domaines
 * pour faciliter la transition vers l'architecture Domain-Driven Design.
 * Il permet d'importer les configurations comme avec l'ancien système.
 *
 * IMPORTANT: Tous les imports de configuration dans l'application
 * devraient utiliser ce fichier centralisé au lieu d'importer
 * directement depuis les domaines spécifiques.
 * Example: import { UniverseConfig, PlanetsConfig } from '@/config';
 */

// Importation des configurations depuis les différents domaines avec les alias
import { UniverseConfig } from '@universe/models/universe.config';
import { PlanetsConfig } from '@planets/models/planets.config';
import { SpaceshipConfig } from '@spaceship/models/spaceship.config';
import { PhysicsConfig } from '@physics/models/physics.config';
import { CameraConfig } from '@rendering/models/camera.config';
import { LightingConfig } from '@rendering/models/lighting.config';
import { EffectsConfig } from '@rendering/models/effects.config';
import { StarsConfig } from '@rendering/models/stars.config';
import { UIConfig } from '@ui/models/ui.config';
import { MessageConfig } from '@ui/models/message.config';
import { PerformanceConfig } from '@core/models/performance.config';
import PlanetConfig from '@planets/components/PlanetConfig';

// Re-export de toutes les configurations pour maintenir la compatibilité
export {
  // Universe
  UniverseConfig,

  // Planets
  PlanetsConfig,
  PlanetConfig,  // Ajouté pour inclure la configuration des planètes des composants

  // Spaceship
  SpaceshipConfig,

  // Physics
  PhysicsConfig,

  // Rendering
  CameraConfig,
  LightingConfig,
  EffectsConfig,
  StarsConfig,

  // UI
  UIConfig,
  MessageConfig,

  // Core / Global
  PerformanceConfig
};
