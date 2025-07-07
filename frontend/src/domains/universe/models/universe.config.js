export const UniverseConfig = {
  universeSize: 5000, //du centre de la scène jusqu'à la limite
  boundaries: {
    warning: 4800,
    reset: 5000
  },

  // Anneaux (navigation)
  rings: [
    {
      id: 'portfolio',
      position: {x: -50, y: 0, z: 150},
      color: 0xff00cc,
      text: {top: "TO PORTFOLIO", bottom: "AND BEYOND !"}
    },
    {
      id: 'games',
      position: {x: 50, y: 0, z: 150},
      color: 0x00ffcc,
      text: {top: "WANNA PLAY ?", bottom: "GET INSIDE !"}
    }
  ],

};
