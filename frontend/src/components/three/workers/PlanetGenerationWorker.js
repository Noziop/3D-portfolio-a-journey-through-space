// PlanetGenerationWorker.js
// Ce Web Worker permet de générer des planètes en arrière-plan sans bloquer l'interface utilisateur

// Initialisation d'une classe simplex-noise pour la génération de texture
// Comme les Web Workers n'ont pas accès aux modules importés, nous incluons une version simple
class SimplexNoise {
  constructor() {
    this.p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) this.p[i] = i;
    this.seed(Math.random());
  }

  seed(seed) {
    if (seed > 0 && seed < 1) seed *= 65536;
    seed = Math.floor(seed);
    if (seed < 256) seed |= seed << 8;

    const p = this.p;
    for (let i = 0; i < 256; i++) {
      let v = i & 1 ? (p[i] ^ (seed & 255)) : (p[i] ^ ((seed >> 8) & 255));
      p[i] = v;
    }
  }

  // Une version simplifiée de noise2D compatible avec Web Worker
  noise2D(x, y) {
    // Algorithm simplifiée qui génère un bruit pseudo-simplex pour les textures
    const n0 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    const n1 = Math.sin(x * 4.1414 + y * 83.1523) * 13427.2643;
    return (Math.sin(n0 * n1) * 0.5 + 0.5) * 2 - 1;
  }
}

// Instance de SimplexNoise pour la génération
const simplex = new SimplexNoise();

// Écouter les messages du thread principal
self.addEventListener('message', (e) => {
  const { type, data, requestId } = e.data;

  try {
    if (type === 'generatePlanet') {
      // Extraire les données du message
      const { planetType, position, size, options } = data;

      // Simuler le temps de génération d'une planète
      const startTime = Date.now();

      // Créer une pseudo-planète (étape qui prend normalement du temps)
      // Cette étape est simplifiée car nous ne pouvons pas utiliser Three.js dans un Worker
      const planet = simulatePlanetGeneration(planetType, position, size, options);

      // Simuler un délai de génération pour éviter des opérations trop rapides
      const processingTime = Date.now() - startTime;
      const minGenerationTime = 500; // Au moins 500ms pour simuler le travail lourd

      setTimeout(() => {
        // Envoyer la planète générée au thread principal
        self.postMessage({
          type: 'planetGenerated',
          requestId: requestId,
          data: {
            success: true,
            planet: planet,
            planetType,
            position,
            size
          }
        });
      }, Math.max(0, minGenerationTime - processingTime));
    }
    else if (type === 'generateTexture') {
      // Extraire les données du message
      const { planetType, width, height, options } = data;

      // Générer les données de texture
      const textureData = generateTextureData(planetType, width, height, options);

      // Envoyer les données de texture générées au thread principal
      self.postMessage({
        type: 'textureGenerated',
        requestId: requestId,
        data: {
          textureData: textureData,
          planetType: planetType
        }
      });
    }
    else {
      throw new Error(`Type de message non reconnu: ${type}`);
    }
  } catch (error) {
    // En cas d'erreur, informer le thread principal
    self.postMessage({
      type: 'error',
      requestId: requestId,
      data: {
        message: error.message
      }
    });
  }
});

// Fonction pour simuler la génération d'une planète (version simplifiée)
function simulatePlanetGeneration(type, position, size, options = {}) {
  // Créer un objet avec les données minimales nécessaires
  // Le thread principal créera la véritable planète Three.js
  return {
    type: type,
    position: position,
    size: size,
    // Générer quelques données aléatoires pour la texture
    textureParams: {
      hue: Math.random() * 360,
      saturation: 50 + Math.random() * 50,
      lightness: 40 + Math.random() * 30,
      noise: [...Array(5)].map(() => simplex.noise2D(Math.random() * 10, Math.random() * 10)),
      features: Math.floor(Math.random() * 10),
      // Paramètres spécifiques selon le type
      typeParams: generateTypeSpecificParams(type)
    }
  };
}

// Génère des paramètres spécifiques selon le type de planète
function generateTypeSpecificParams(type) {
  switch (type) {
    case 'earthLike':
      return {
        oceanCoverage: 0.5 + Math.random() * 0.3,
        cloudDensity: Math.random() * 0.7,
        landColor: [
          100 + Math.floor(Math.random() * 50),  // R
          120 + Math.floor(Math.random() * 80),  // G
          50 + Math.floor(Math.random() * 50)    // B
        ],
        oceanColor: [
          10 + Math.floor(Math.random() * 40),   // R
          50 + Math.floor(Math.random() * 100),  // G
          150 + Math.floor(Math.random() * 100)  // B
        ]
      };

    case 'gasGiant':
      return {
        bandCount: 4 + Math.floor(Math.random() * 8),
        bandContrast: 0.3 + Math.random() * 0.5,
        stormCount: Math.floor(Math.random() * 5),
        mainColor: [
          180 + Math.floor(Math.random() * 70),  // R
          150 + Math.floor(Math.random() * 70),  // G
          100 + Math.floor(Math.random() * 70)   // B
        ]
      };

    case 'lavaWorld':
      return {
        lavaIntensity: 0.6 + Math.random() * 0.4,
        crackDensity: 0.2 + Math.random() * 0.6,
        eruptionPoints: Math.floor(Math.random() * 5) + 2
      };

    case 'iceWorld':
      return {
        iceCoverage: 0.8 + Math.random() * 0.2,
        cracksIntensity: Math.random() * 0.5,
        peakHeight: 0.2 + Math.random() * 0.4
      };

    case 'desert':
      return {
        craterDensity: Math.random() * 0.8,
        dunes: 0.3 + Math.random() * 0.6,
        ruggedTerrain: Math.random() * 0.5
      };

    case 'artificial':
      return {
        cityDensity: 0.6 + Math.random() * 0.4,
        lightIntensity: 0.7 + Math.random() * 0.3,
        buildingHeight: 0.2 + Math.random() * 0.6,
        buildingCount: 50 + Math.floor(Math.random() * 100)
      };

    default:
      return {
        featureIntensity: Math.random(),
        colorVariation: Math.random(),
        detailLevel: 0.3 + Math.random() * 0.7
      };
  }
}

// Génère les données d'une texture pour une planète
function generateTextureData(type, width, height, options = {}) {
  // Créer un tableau pour stocker les données de pixels
  const data = new Uint8ClampedArray(width * height * 4); // RGBA

  // Générer les paramètres selon le type
  const params = generateTypeSpecificParams(type);

  // Remplir le tableau de données avec une texture basée sur le type
  switch (type) {
    case 'earthLike':
      generateEarthLikeTexture(data, width, height, params);
      break;
    case 'gasGiant':
      generateGasGiantTexture(data, width, height, params);
      break;
    case 'iceWorld':
      generateIceWorldTexture(data, width, height, params);
      break;
    case 'lavaWorld':
      generateLavaWorldTexture(data, width, height, params);
      break;
    case 'desert':
      generateDesertTexture(data, width, height, params);
      break;
    case 'artificial':
      generateArtificialTexture(data, width, height, params);
      break;
    default:
      generateDefaultTexture(data, width, height, params);
  }

  // Retourner les données de texture
  return {
    width: width,
    height: height,
    data: Array.from(data) // Convertir en array pour transfert
  };
}

// Génère une texture de type Earth-like
function generateEarthLikeTexture(data, width, height, params) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Coordonnées normalisées pour le bruit
      const nx = x / width - 0.5;
      const ny = y / height - 0.5;

      // Utiliser simplex noise pour générer le terrain
      let noiseValue = simplex.noise2D(nx * 3, ny * 3) * 0.5;
      noiseValue += simplex.noise2D(nx * 6, ny * 6) * 0.25;
      noiseValue += simplex.noise2D(nx * 12, ny * 12) * 0.125;
      noiseValue = (noiseValue + 1) * 0.5; // Normaliser à [0,1]

      // Déterminer si c'est de l'océan ou de la terre
      const isLand = noiseValue > (1 - params.oceanCoverage);

      // Couleurs en fonction du terrain
      let r, g, b;
      if (isLand) {
        r = params.landColor[0];
        g = params.landColor[1];
        b = params.landColor[2];
      } else {
        r = params.oceanColor[0];
        g = params.oceanColor[1];
        b = params.oceanColor[2];
      }

      // Modifier les couleurs en fonction de la latitude (poles plus clairs/glacés)
      const latitude = Math.abs(ny * 2); // 0 à l'équateur, 1 aux poles
      if (latitude > 0.8) {
        // Ajouter de la glace aux poles
        const iceInfluence = (latitude - 0.8) * 5; // 0 à 1
        r = r * (1 - iceInfluence) + 240 * iceInfluence;
        g = g * (1 - iceInfluence) + 240 * iceInfluence;
        b = b * (1 - iceInfluence) + 255 * iceInfluence;
      }

      // Indice dans le tableau pour ce pixel (x,y)
      const i = (y * width + x) * 4;

      // Définir la couleur RGBA
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255; // Opaque
    }
  }
}

// Génère une texture de planète gazeuse
function generateGasGiantTexture(data, width, height, params) {
  // Générer des bandes horizontales pour la structure de base
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Calculer la position "latitude" normalisée
      const latitude = y / height;

      // Calculer l'influence des bandes (variation sinusoïdale)
      const bandInfluence = 0.5 + 0.5 * Math.sin(latitude * Math.PI * params.bandCount);

      // Ajouter du bruit pour les détails des bandes
      const nx = x / width * 5;
      const ny = y / height * 2;
      let noiseValue = simplex.noise2D(nx, ny) * 0.3;

      // Mélanger le bruit et l'influence des bandes
      const value = bandInfluence * params.bandContrast + noiseValue;

      // Couleurs de base
      let r = params.mainColor[0] * (0.7 + value * 0.3);
      let g = params.mainColor[1] * (0.7 + value * 0.3);
      let b = params.mainColor[2] * (0.7 + value * 0.3);

      // Indice dans le tableau pour ce pixel (x,y)
      const i = (y * width + x) * 4;

      // Définir la couleur RGBA
      data[i] = Math.min(255, r);
      data[i + 1] = Math.min(255, g);
      data[i + 2] = Math.min(255, b);
      data[i + 3] = 255; // Opaque
    }
  }

  // Ajouter des "tempêtes" aléatoires
  for (let i = 0; i < params.stormCount; i++) {
    const stormX = Math.floor(Math.random() * width);
    const stormY = Math.floor(Math.random() * height);
    const stormSize = 5 + Math.floor(Math.random() * 15);

    // Dessiner la tempête
    for (let y = Math.max(0, stormY - stormSize); y < Math.min(height, stormY + stormSize); y++) {
      for (let x = Math.max(0, stormX - stormSize); x < Math.min(width, stormX + stormSize); x++) {
        // Distance au centre de la tempête
        const dx = x - stormX;
        const dy = y - stormY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < stormSize) {
          // Intensité basée sur la distance au centre
          const intensity = 1 - (distance / stormSize);

          // Indice dans le tableau pour ce pixel (x,y)
          const i = (y * width + x) * 4;

          // Éclaircir ce pixel pour créer la tempête
          data[i] = Math.min(255, data[i] + intensity * 100);
          data[i + 1] = Math.min(255, data[i + 1] + intensity * 100);
          data[i + 2] = Math.min(255, data[i + 2] + intensity * 50);
        }
      }
    }
  }
}

// Génère une texture de planète volcanique/lave
function generateLavaWorldTexture(data, width, height, params) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Coordonnées normalisées pour le bruit
      const nx = x / width * 3;
      const ny = y / height * 3;

      // Bruit pour générer la texture de base
      let noiseValue = simplex.noise2D(nx, ny) * 0.5;
      noiseValue += simplex.noise2D(nx * 2, ny * 2) * 0.25;
      noiseValue += simplex.noise2D(nx * 4, ny * 4) * 0.125;
      noiseValue = (noiseValue + 1) * 0.5; // Normaliser à [0,1]

      // Créer des fissures de lave
      const crackNoise = simplex.noise2D(nx * 8, ny * 8);
      const isCrack = crackNoise > (1 - params.crackDensity * 0.5);

      // Couleur de base - roche noire
      let r = 50;
      let g = 50;
      let b = 50;

      // Si c'est une fissure, ajouter de la lave
      if (isCrack) {
        const lavaIntensity = params.lavaIntensity * Math.abs(crackNoise);
        r = 200 + lavaIntensity * 55;
        g = 100 + lavaIntensity * 50;
        b = lavaIntensity * 50;
      }

      // Ajouter des variations de couleur basées sur le bruit
      r += (noiseValue - 0.5) * 30;
      g += (noiseValue - 0.5) * 20;
      b += (noiseValue - 0.5) * 20;

      // Indice dans le tableau pour ce pixel (x,y)
      const i = (y * width + x) * 4;

      // Définir la couleur RGBA
      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
      data[i + 3] = 255; // Opaque
    }
  }

  // Ajouter des points d'éruption volcanique
  for (let i = 0; i < params.eruptionPoints; i++) {
    const eruptX = Math.floor(Math.random() * width);
    const eruptY = Math.floor(Math.random() * height);
    const eruptSize = 5 + Math.floor(Math.random() * 15);

    // Dessiner l'éruption
    for (let y = Math.max(0, eruptY - eruptSize); y < Math.min(height, eruptY + eruptSize); y++) {
      for (let x = Math.max(0, eruptX - eruptSize); x < Math.min(width, eruptX + eruptSize); x++) {
        // Distance au centre de l'éruption
        const dx = x - eruptX;
        const dy = y - eruptY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < eruptSize) {
          // Intensité basée sur la distance au centre
          const intensity = 1 - (distance / eruptSize);

          // Indice dans le tableau pour ce pixel (x,y)
          const i = (y * width + x) * 4;

          // Ajouter l'éruption en jaune/orange vif
          data[i] = 255;
          data[i + 1] = Math.min(255, 128 + intensity * 127);
          data[i + 2] = Math.min(255, intensity * 100);
        }
      }
    }
  }
}

// Fonction pour générer une texture de planète de glace
function generateIceWorldTexture(data, width, height, params) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Génération de base avec bruit
      const nx = x / width * 3;
      const ny = y / height * 3;

      // Utiliser simplex noise pour générer le terrain glacé
      let noiseValue = simplex.noise2D(nx, ny) * 0.5;
      noiseValue += simplex.noise2D(nx * 2, ny * 2) * 0.25;
      noiseValue += simplex.noise2D(nx * 6, ny * 6) * 0.125;
      noiseValue = (noiseValue + 1) * 0.5; // Normaliser à [0,1]

      // Couleur de base - bleu glacé
      let r = 200 + noiseValue * 50;
      let g = 220 + noiseValue * 30;
      let b = 255;

      // Ajouter des crevasses (plus sombres) si le bruit est bas
      if (noiseValue < 0.4) {
        const crevasseFactor = (0.4 - noiseValue) * 2.5;
        r -= crevasseFactor * 100;
        g -= crevasseFactor * 100;
        b -= crevasseFactor * 50;
      }

      // Indice dans le tableau pour ce pixel (x,y)
      const i = (y * width + x) * 4;

      // Définir la couleur RGBA
      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
      data[i + 3] = 255;
    }
  }
}

// Fonction pour générer une texture de planète désertique
function generateDesertTexture(data, width, height, params) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Coordonnées normalisées
      const nx = x / width * 3;
      const ny = y / height * 3;

      // Différentes échelles de bruit pour créer des dunes
      let noise1 = simplex.noise2D(nx, ny) * 0.5;
      let noise2 = simplex.noise2D(nx * 2, ny * 2) * 0.25;
      let noise3 = simplex.noise2D(nx * 4, ny * 4) * 0.125;
      let noise = (noise1 + noise2 + noise3 + 1) * 0.5; // [0,1]

      // Couleur de base - sable
      let r = 190 + noise * 40;
      let g = 170 + noise * 30;
      let b = 120 + noise * 20;

      // Ajouter des cratères
      const craterNoise = simplex.noise2D(nx * 5, ny * 5);
      if (craterNoise > 0.7 && params.craterDensity > Math.random()) {
        const craterFactor = (craterNoise - 0.7) * 3;
        r -= craterFactor * 50;
        g -= craterFactor * 50;
        b -= craterFactor * 30;
      }

      // Variation selon latitude (plus rouge aux pôles)
      const latitude = Math.abs(ny);
      if (latitude > 0.7) {
        const polarEffect = (latitude - 0.7) * 3;
        r += polarEffect * 30;
        g -= polarEffect * 20;
      }

      // Indice dans le tableau pour ce pixel (x,y)
      const i = (y * width + x) * 4;

      // Définir la couleur RGBA
      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
      data[i + 3] = 255;
    }
  }
}

// Fonction pour générer une texture de planète-ville artificielle (Coruscant-like)
function generateArtificialTexture(data, width, height, params) {
  // Génère une texture de ville planétaire avec des grilles urbaines et des lumières
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Coordonnées normalisées
      const nx = x / width - 0.5;
      const ny = y / height - 0.5;

      // Grille urbaine de base
      const gridX = Math.abs(Math.sin(nx * 100 * params.cityDensity));
      const gridY = Math.abs(Math.sin(ny * 100 * params.cityDensity));

      // Bruit pour ajouter des variations naturelles
      let noise = simplex.noise2D(nx * 10, ny * 10) * 0.5;
      noise += simplex.noise2D(nx * 20, ny * 20) * 0.25;
      noise = (noise + 1) * 0.5; // Normaliser à [0,1]

      // Combiner grille et bruit
      const gridValue = Math.max(gridX, gridY) * params.cityDensity;

      // Couleur de base - gris métallique
      let r = 80 + gridValue * 40;
      let g = 80 + gridValue * 40;
      let b = 90 + gridValue * 50;

      // Ajouter de la variation avec le bruit
      r += (noise - 0.5) * 20;
      g += (noise - 0.5) * 20;
      b += (noise - 0.5) * 30;

      // Ajouter des lumières en fonction de l'intensité configurée
      const isLight = Math.random() < params.lightIntensity * 0.05;
      if (isLight) {
        r = 220 + Math.random() * 35;
        g = 200 + Math.random() * 55;
        b = 100 + Math.random() * 155;
      }

      // Indice dans le tableau pour ce pixel (x,y)
      const i = (y * width + x) * 4;

      // Définir la couleur RGBA
      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
      data[i + 3] = 255; // Opaque
    }
  }
}

// Fonction par défaut pour les autres types de planètes
function generateDefaultTexture(data, width, height, params) {
  // Couleur aléatoire de base
  const hue = Math.random() * 360;
  const saturation = 50 + Math.random() * 30;
  const lightness = 40 + Math.random() * 30;

  // Convertir HSL en RGB
  const c = (1 - Math.abs(2 * lightness / 100 - 1)) * saturation / 100;
  const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
  const m = lightness / 100 - c / 2;

  let r, g, b;
  if (hue < 60) { r = c; g = x; b = 0; }
  else if (hue < 120) { r = x; g = c; b = 0; }
  else if (hue < 180) { r = 0; g = c; b = x; }
  else if (hue < 240) { r = 0; g = x; b = c; }
  else if (hue < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }

  const baseR = Math.round((r + m) * 255);
  const baseG = Math.round((g + m) * 255);
  const baseB = Math.round((b + m) * 255);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Coordonnées normalisées pour le bruit
      const nx = x / width * 3;
      const ny = y / height * 3;

      // Plusieurs couches de bruit
      let noiseValue = simplex.noise2D(nx, ny) * 0.5;
      noiseValue += simplex.noise2D(nx * 2, ny * 2) * 0.25;
      noiseValue += simplex.noise2D(nx * 4, ny * 4) * 0.125;
      noiseValue = (noiseValue + 1) * 0.5; // [0,1]

      // Variation de couleur basée sur le bruit
      const variation = (noiseValue - 0.5) * params.detailLevel * 50;

      let r = baseR + variation;
      let g = baseG + variation;
      let b = baseB + variation;

      // Indice dans le tableau pour ce pixel (x,y)
      const i = (y * width + x) * 4;

      // Définir la couleur RGBA
      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
      data[i + 3] = 255;
    }
  }
}

// Informer le thread principal que le worker est prêt
self.postMessage({ type: 'ready' });
