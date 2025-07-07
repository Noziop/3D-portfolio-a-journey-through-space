import * as THREE from 'three';
import { UniverseConfig } from '@/config/universe.config';

/**
 * Génère un champ d'étoiles en 3D avec distribution réaliste
 * Optimisé pour les performances avec génération en lots
 * @param {THREE.Scene} scene - La scène Three.js où ajouter les étoiles
 * @returns {THREE.Points} - L'objet contenant les étoiles
 */
export const createStarField = (scene) => {
  console.time('Starfield generation');

  const starCount = UniverseConfig.stars.count || 500000;
  console.log(`Génération du champ d'étoiles: ${starCount} étoiles`);

  // Utiliser directement des typed arrays pour meilleures performances
  const positions = new Float32Array(starCount * 3);
  const opacities = new Float32Array(starCount);
  const sizes = new Float32Array(starCount);
  const colors = new Float32Array(starCount * 3);

  // Rayon de l'univers
  const universeSize = UniverseConfig.universeSize || 10000;

  // Traitement par lots pour éviter de bloquer l'UI
  const batchSize = 100000;
  let processed = 0;

  // Fonction pour générer un lot d'étoiles
  const generateBatch = (startIdx, endIdx) => {
    for (let i = startIdx; i < endIdx; i++) {
      // Distribution sphérique améliorée
      const phi = Math.random() * Math.PI * 2;  // Angle horizontal [0, 2π]
      const cosTheta = Math.random() * 2 - 1;   // Distribution uniforme en hauteur [-1, 1]
      const theta = Math.acos(cosTheta);        // Angle vertical [0, π]

      // Distribution avec densité variable (plus d'étoiles vers le centre)
      // La fonction Math.pow contrôle la concentration des étoiles
      const densityFactor =
        UniverseConfig.stars.density?.core || 0.7 -
        UniverseConfig.stars.density?.edge || 0.2;

      const r = Math.pow(Math.random(), densityFactor) * universeSize;

      // Conversion en coordonnées cartésiennes
      const idx = i * 3;
      positions[idx]     = r * Math.sin(theta) * Math.cos(phi); // x
      positions[idx + 1] = r * Math.sin(theta) * Math.sin(phi); // y
      positions[idx + 2] = r * Math.cos(theta);                 // z

      // Opacité variable
      opacities[i] = Math.pow(Math.random(), 2) * 0.8 + 0.2;

      // Taille variable selon la distance
      const minSize = UniverseConfig.stars.size?.min || 0.5;
      const maxSize = UniverseConfig.stars.size?.max || 2.5;
      sizes[i] = Math.random() * (maxSize - minSize) + minSize;

      // Couleurs variées pour plus de réalisme
      const colorIdx = i * 3;
      const colorType = Math.random();

      // Utiliser les proportions de couleurs depuis la configuration
      const redProportion = UniverseConfig.stars.colors?.red || 0.05;
      const yellowProportion = UniverseConfig.stars.colors?.yellow || 0.15;

      if (colorType < redProportion) {
        // Étoiles rougeâtres
        colors[colorIdx]     = 1.0;
        colors[colorIdx + 1] = 0.6 + Math.random() * 0.2;
        colors[colorIdx + 2] = 0.6 + Math.random() * 0.2;
      } else if (colorType < redProportion + yellowProportion) {
        // Étoiles jaunâtres
        colors[colorIdx]     = 1.0;
        colors[colorIdx + 1] = 0.9 + Math.random() * 0.1;
        colors[colorIdx + 2] = 0.7 + Math.random() * 0.2;
      } else {
        // Étoiles blanc-bleu
        colors[colorIdx]     = 0.8 + Math.random() * 0.2;
        colors[colorIdx + 1] = 0.8 + Math.random() * 0.2;
        colors[colorIdx + 2] = 1.0;
      }
    }
  };

  // Générer le premier lot immédiatement
  const initialBatch = Math.min(batchSize, starCount);
  generateBatch(0, initialBatch);
  processed = initialBatch;

  // Création de la géométrie avec le premier lot
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeometry.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1));
  starGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // Création d'une texture d'étoile améliorée
  const starTexture = createStarTexture();

  // Configuration du matériau
  const starMaterial = new THREE.PointsMaterial({
    map: starTexture,
    size: 1.5,
    sizeAttenuation: true,
    transparent: true,
    opacity: 1.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexColors: true
  });

  // Création de l'objet Points
  const stars = new THREE.Points(starGeometry, starMaterial);
  stars.name = 'starfield';
  scene.add(stars);

  // Ajouter quelques "superétoiles" très brillantes
  const superNovaFrequency = UniverseConfig.stars.superNovas?.frequency || 0.001;
  const superNovaSizeFactor = UniverseConfig.stars.superNovas?.sizeFactor || 5;
  const superNovaCount = Math.floor(starCount * superNovaFrequency);

  for (let i = 0; i < superNovaCount; i++) {
    const randomIndex = Math.floor(Math.random() * starCount);
    sizes[randomIndex] = sizes[randomIndex] * superNovaSizeFactor;

    // Rendre ces étoiles très blanches/brillantes
    const colorIdx = randomIndex * 3;
    colors[colorIdx] = 1.0;
    colors[colorIdx + 1] = 1.0;
    colors[colorIdx + 2] = 1.0;
  }

  // Mettre à jour les attributs
  starGeometry.attributes.size.needsUpdate = true;
  starGeometry.attributes.color.needsUpdate = true;

  // Générer les lots restants en arrière-plan
  if (processed < starCount) {
    const generateRemainingBatches = () => {
      const nextBatch = Math.min(batchSize, starCount - processed);
      if (nextBatch > 0) {
        generateBatch(processed, processed + nextBatch);
        processed += nextBatch;

        // Mettre à jour la géométrie
        starGeometry.attributes.position.needsUpdate = true;
        starGeometry.attributes.opacity.needsUpdate = true;
        starGeometry.attributes.size.needsUpdate = true;
        starGeometry.attributes.color.needsUpdate = true;

        if (processed < starCount) {
          // Programmer le prochain lot
          setTimeout(generateRemainingBatches, 0);
        } else {
          console.timeEnd('Starfield generation');
        }
      }
    };

    // Démarrer la génération en arrière-plan
    setTimeout(generateRemainingBatches, 100);
  } else {
    console.timeEnd('Starfield generation');
  }

  return stars;
};

/**
 * Crée une texture d'étoile optimisée avec un aspect réaliste
 * @returns {THREE.Texture} - La texture d'étoile
 */
const createStarTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 32);

  // Créer un point lumineux au centre avec un halo
  ctx.beginPath();
  ctx.arc(16, 16, 15, 0, Math.PI * 2);

  // Gradient pour un aspect plus réaliste
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 15);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.9)');
  gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fill();

  // Option: ajouter des rayons de diffraction pour les étoiles brillantes
  /*
  ctx.save();
  ctx.translate(16, 16);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.lineWidth = 1;

    const lineGradient = ctx.createLinearGradient(-20, 0, 20, 0);
    lineGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
    lineGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
    lineGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.strokeStyle = lineGradient;
    ctx.stroke();
  }
  ctx.restore();
  */

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
};

/**
 * Fait scintiller les étoiles pour un aspect plus réaliste
 * @param {THREE.Points} stars - L'objet étoiles à animer
 */
export const twinkleStars = (stars) => {
  if (!stars || !stars.geometry) return;

  const opacityAttribute = stars.geometry.getAttribute('opacity');
  const sizeAttribute = stars.geometry.getAttribute('size');

  if (!opacityAttribute || !sizeAttribute) return;

  // Configurer l'intensité du scintillement
  const twinkleSpeed = UniverseConfig.stars.twinkle?.speed || 0.05;
  const twinkleAmount = UniverseConfig.stars.twinkle?.amount || 0.1;

  // Optimisation: ne mettre à jour qu'une partie des étoiles à chaque frame
  const updateCount = Math.min(5000, opacityAttribute.count);
  const startIdx = Math.floor(Math.random() * (opacityAttribute.count - updateCount));

  for (let i = startIdx; i < startIdx + updateCount; i++) {
    let opacity = opacityAttribute.getX(i);
    opacity += (Math.random() - 0.5) * twinkleSpeed;
    opacity = Math.max(0.2, Math.min(0.9, opacity));
    opacityAttribute.setX(i, opacity);

    let size = sizeAttribute.getX(i);
    size += (Math.random() - 0.5) * twinkleAmount;
    size = Math.max(0.5, Math.min(3.0, size));
    sizeAttribute.setX(i, size);
  }

  opacityAttribute.needsUpdate = true;
  sizeAttribute.needsUpdate = true;
};

/**
 * Met à jour le champ d'étoiles (rotation lente et scintillement)
 * @param {THREE.Points} stars - L'objet étoiles à mettre à jour
 * @param {Number} delta - Delta temps pour l'animation
 */
export const updateStarField = (stars, delta = 1/60) => {
  if (!stars) return;

  // Rotation très lente
  stars.rotation.x += 0.0001 * delta;
  stars.rotation.y += 0.0001 * delta;

  // Scintillement
  twinkleStars(stars);
};

/**
 * Ajuste le champ d'étoiles lors du redimensionnement de la fenêtre
 * @param {THREE.Points} stars - L'objet étoiles
 * @param {THREE.Camera} camera - La caméra
 * @param {THREE.WebGLRenderer} renderer - Le renderer
 */
export const resizeStarField = (camera, renderer) => {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
};

/**
 * Nettoie les ressources du champ d'étoiles
 * @param {THREE.Points} stars - L'objet étoiles à détruire
 * @param {THREE.Scene} scene - La scène contenant les étoiles
 */
export const destroyStarField = (stars, scene) => {
  if (!stars || !scene) return;

  scene.remove(stars);

  if (stars.geometry) stars.geometry.dispose();
  if (stars.material) {
    if (stars.material.map) stars.material.map.dispose();
    stars.material.dispose();
  }
};
