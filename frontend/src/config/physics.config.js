export const PhysicsConfig = {
      // Configuration de la physique
    gravitationalConstant: 0.5,
    maxGravityDistance: 100,
    collisionDamping: 0.4,
    debugMode: false,

    // Gravité ressentie par le vaisseau (GravitySystem)
    ship: {
        surfaceGravity: 10,   // accélération à la surface (unités/s²)
        referenceRadius: 30,  // en dessous de ce rayon, la planète attire moins
        influenceFactor: 8,   // portée = rayon × ce facteur
        damping: 1,           // freinage de la vitesse acquise (1/s)
        shipRadius: 2         // distance minimale entre vaisseau et surface
    }
};
