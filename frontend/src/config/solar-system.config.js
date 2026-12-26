/**
 * Prototype « système solaire ». Tailles et distances volontairement compressées.
 *
 * Repère vu depuis le point de départ (la caméra regarde vers +Z) :
 * x positif = à gauche, y positif = en haut, z positif = devant.
 */
export const SolarSystemConfig = {
  enabled: true, // false : retour aux planètes générées au hasard

  sun: {
    radius: 300,
    position: { x: 1300, y: 600, z: 2000 },
    lightIntensity: 2.6,
    glowScale: 3.2,
    surfaceGravity: 11,   // reste sous la poussée normale : on peut repartir
    influenceFactor: 4
  },
  earth: {
    radius: 60,
    position: { x: -170, y: -100, z: 310 },
    axialTilt: 0.41,
    rotationSpeed: 0.02   // rad/s
  },
  moon: {
    radius: 16,
    position: { x: 210, y: 45, z: 330 },
    rotationSpeed: 0.004
  },
  ambientIntensity: 0.25,
  fillIntensity: 0.6    // appoint côté départ, pour ne pas voir que les faces nuit
};
