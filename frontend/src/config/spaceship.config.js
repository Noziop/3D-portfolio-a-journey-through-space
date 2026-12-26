import spaceshipModelUrl from '../assets/models/spaceship.glb?url';

export const SpaceshipConfig = {
    // Paramètres du modèle 3D
    model: {
      path: spaceshipModelUrl,
      scale: { x: 0.1, y: 0.1, z: 0.1 },
      initialPosition: { x: 0, y: -2, z: 0 }
    },

    // Paramètres physiques
    physics: {
      mass: 1,
      dimensions: { x: 1, y: 0.5, z: 2 },  // Dimensions du Box
      linearDamping: 0.85,  // Ajout suggéré pour les contrôles fluides
      angularDamping: 0.95  // Ajout suggéré pour les contrôles fluides
    },

    // Effets visuels des moteurs
    engines: {
      light: {
        color: 0x00aaff,
        maxIntensity: 50,
        position: { x: 0, y: 0, z: -1.5 }
      },
      particles: {
        position: { x: 0, y: 0, z: -2 },
        powerFactor: 0.25,  // Correspond à intensity / 4 dans ton code
        color: 0x00aaff,
        size: { min: 0.1, max: 0.3 },  // Suggestions pour plus de configurabilité
        count: 500           // Suggestions pour plus de configurabilité
      },
    },
    baseForce: 0.20,  // Force de poussée de base
    boostForce: 3, // Force de poussée boostée
};
