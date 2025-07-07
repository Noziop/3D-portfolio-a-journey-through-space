// Importer les configurations existantes
import { UniverseConfig as BaseUniverseConfig } from './universe.config.js';
import { CameraConfig } from './camera.config.js';
import { EffectsConfig } from './effects.config.js';
import { MessageConfig } from './message.config.js';
import { PerformanceConfig } from './performance.config.js';
import { PhysicsConfig } from './physics.config.js';
import { PlanetsConfig } from './planets.config.js';
import { SpaceshipConfig } from './spaceship.config.js';
import { StarsConfig } from './stars.config.js';
import { UIConfig } from './ui.config.js';
import { LightingConfig } from './lighting.config.js';
import { lightingContext } from 'three/src/nodes/TSL.js';

// Fusionner toutes les configurations dans un objet unifié
export const UniverseConfig = {
  // Propriétés de base de l'univers (taille, limites)
  ...BaseUniverseConfig,

  // Configurations spécifiques
  camera: CameraConfig,
  effects: EffectsConfig,
  loadingMessages: MessageConfig,
  performance: PerformanceConfig,
  physics: PhysicsConfig,
  planets: PlanetsConfig,
  spaceship: SpaceshipConfig,
  stars: StarsConfig,
  ui: UIConfig,
  lighting: LightingConfig,

};

// Exporter aussi les configurations individuelles pour y accéder directement si nécessaire
export {
  CameraConfig,
  EffectsConfig,
  MessageConfig,
  PerformanceConfig,
  PhysicsConfig,
  PlanetsConfig,
  SpaceshipConfig,
  StarsConfig,
  UIConfig,
  LightingConfig
};

// Export par défaut pour les imports sans destructuration
export default UniverseConfig;
