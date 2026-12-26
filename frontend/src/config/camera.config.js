export const CameraConfig = {
      // Configuration de la caméra
    offset: { x: 0, y: 5, z: -10 },
    lerpFactor: 0.1,  // part du retard rattrapée par image à 60 i/s
    mode: 'adaptive',  // 'adaptive', 'smooth', or 'immediate'
    fov: 75,
    near: 0.1,
    far: 9000,
    dynamicOffset: {
      enabled: true, // Si vrai, la caméra s'éloigne en fonction de la vitesse
      speedFactor: 0.0005,  // Plus cette valeur est élevée, plus la caméra s'éloigne avec la vitesse
      maxDistance: 0.5     // Distance maximale d'éloignement supplémentaire
    },
    shake: {
      enabled: false,
      intensityFactor: 1.0
    }
};
