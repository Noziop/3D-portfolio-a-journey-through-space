// Rendering Domain exports
import { createStarField, twinkleStars, updateStarField, resizeStarField, destroyStarField } from './components/StarField';
import { CameraController } from './controllers/CameraController';

// Regrouper les fonctions StarField sous un namespace pour maintenir la compatibilité
const StarField = {
  create: createStarField,
  twinkle: twinkleStars,
  update: updateStarField,
  resize: resizeStarField,
  destroy: destroyStarField
};

export {
  StarField,
  CameraController
};
