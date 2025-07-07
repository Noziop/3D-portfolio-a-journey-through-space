// Configuration du vaisseau spatial
export const SpaceshipConfig = {
    // Paramètres du modèle 3D
    model: {
      path: '/src/assets/models/spaceship.glb',
      scale: { x: 0.1, y: 0.1, z: 0.1 },
      initialPosition: { x: 0, y: -2, z: 0 }
    },

    // Paramètres physiques
    physics: {
      mass: 1,
      dimensions: { x: 1, y: 0.5, z: 2 },
      linearDamping: 0.85,
      angularDamping: 0.95,
      rotationForce: 0.3  // Force appliquée lors des rotations
    },

    // Paramètres de contrôle
    controls: {
      baseThrust: 50,     // Force de poussée de base
      boostThrust: 150,   // Force de poussée en mode boost
      maxSpeed: 100,      // Vitesse maximale
      rotationSpeed: 1.5  // Vitesse de rotation
    }
};

// Configuration de la physique globale
export const PhysicsConfig = {
    gravitationalConstant: 0.5,
    maxGravityDistance: 100,
    collisionDamping: 0.4,
    debugMode: false
};

// Exporter les configurations dans un objet unique pour faciliter l'importation
export default {
    SpaceshipConfig,
    PhysicsConfig
};
