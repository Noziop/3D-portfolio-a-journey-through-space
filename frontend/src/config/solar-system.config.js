/**
 * Système solaire. Tailles et distances volontairement compressées.
 *
 * Repère vu depuis le point de départ (la caméra regarde vers +Z) :
 * x positif = à gauche, y positif = en haut, z positif = devant.
 * Les limites de l'univers sont à ±5000 sur chaque axe.
 */
const SUN = { x: 1300, y: 600, z: 2000 };

// Position à `distance` du Soleil ; `angle` en degrés dans le plan horizontal
const orbit = (distance, angle, y) => ({
  x: Math.round(SUN.x + distance * Math.sin(angle * Math.PI / 180)),
  y,
  z: Math.round(SUN.z + distance * Math.cos(angle * Math.PI / 180))
});

export const SolarSystemConfig = {
  sun: {
    name: 'Soleil',
    texture: 'sun',
    radius: 300,
    position: SUN,
    lightIntensity: 2.6,
    glowScale: 3.2,
    surfaceGravity: 11,   // reste sous la poussée normale : on peut repartir
    influenceFactor: 4
  },

  // `section` : rubrique du portfolio affichée sur l'étiquette
  bodies: [
    { name: 'Mercure', page: 'mercure', section: 'Reconversion', texture: 'mercury', radius: 20,
      position: orbit(900, -100, 500), rotationSpeed: 0.008 },
    { name: 'Vénus', page: 'venus', section: 'Avant', texture: 'venus', radius: 55,
      position: orbit(1600, -170, 250), rotationSpeed: 0.006 },
    { name: 'Terre', page: 'terre', section: 'Qui je suis', texture: 'earth', radius: 60,
      position: { x: -170, y: -100, z: 310 }, axialTilt: 0.41, rotationSpeed: 0.02,
      clouds: true, atmosphere: 0x4d9fff },
    { name: 'Lune', page: 'lune', section: 'Contact', texture: 'moon', radius: 16,
      position: { x: 210, y: 45, z: 330 }, rotationSpeed: 0.004 },
    { name: 'Mars', page: 'mars', section: 'Projets', texture: 'mars', radius: 34,
      position: orbit(3100, -120, -60), axialTilt: 0.44, rotationSpeed: 0.02 },
    { name: 'Jupiter', page: 'jupiter', section: 'Expérience', texture: 'jupiter', radius: 220,
      position: orbit(4000, -160, 100), rotationSpeed: 0.04, influenceFactor: 4 },
    { name: 'Saturne', page: 'saturne', section: 'Compétences', texture: 'saturn', radius: 180,
      position: orbit(4900, -115, 0), axialTilt: 0.47, rotationSpeed: 0.035,
      influenceFactor: 4, rings: { inner: 1.25, outer: 2.3 } },
    { name: 'Uranus', texture: 'uranus', radius: 110,
      position: orbit(5700, -150, -300), axialTilt: 1.7, rotationSpeed: 0.025, influenceFactor: 4 },
    { name: 'Neptune', texture: 'neptune', radius: 105,
      position: orbit(6500, -130, -500), axialTilt: 0.49, rotationSpeed: 0.026, influenceFactor: 4 }
  ],

  ambientIntensity: 0.25,
  fillIntensity: 0.6    // appoint côté départ, pour ne pas voir que les faces nuit
};
