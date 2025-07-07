import * as THREE from 'three';
import { UniverseConfig, StarsConfig } from '@/config';

export const createStarField = (scene) => {
  console.time('Starfield generation');

  const starCount = UniverseConfig.stars.count || 1000000;
  console.log(`Génération du champ d'étoiles: ${starCount} étoiles`);

  // Utiliser directement des typed arrays pour meilleures performances
  const positions = new Float32Array(starCount * 3);
  const opacities = new Float32Array(starCount);
  const sizes = new Float32Array(starCount);
  const colors = new Float32Array(starCount * 3);

  // Distribution des étoiles en clusters pour un effet plus naturel
  const fullRange = UniverseConfig.universeSize;

  // Traitement par lots pour éviter de bloquer l'UI
  const batchSize = 100000;
  let processed = 0;

  // Fonction pour générer un lot d'étoiles
  const generateBatch = (startIdx, endIdx) => {
    for (let i = startIdx; i < endIdx; i++) {
      // Distribution sphérique améliorée (plus réaliste qu'une distribution cubique)
      const phi = Math.random() * Math.PI * 2; // Angle horizontal [0, 2π]
      const cosTheta = Math.random() * 2 - 1; // Distribution uniforme en hauteur [-1, 1]
      const theta = Math.acos(cosTheta);      // Angle vertical [0, π]

      // Distribution avec densité variable (plus d'étoiles vers le centre)
      const r = Math.pow(Math.random(), 0.5) * fullRange;

      // Conversion en coordonnées cartésiennes
      const idx = i * 3;
      positions[idx]     = r * Math.sin(theta) * Math.cos(phi); // x
      positions[idx + 1] = r * Math.sin(theta) * Math.sin(phi); // y
      positions[idx + 2] = r * Math.cos(theta);                 // z

      // Opacité avec plus d'étoiles brillantes
      opacities[i] = Math.pow(Math.random(), 2) * 0.8 + 0.2;

      // Taille variable selon la distance
      const minSize = UniverseConfig?.stars?.size?.min || 0.5;
      const maxSize = UniverseConfig?.stars?.size?.max || 2.5;
      sizes[i] = Math.random() * (maxSize - minSize) + minSize;

      // Couleurs variées pour plus de réalisme (blanc-bleu dominant)
      const colorIdx = i * 3;
      const colorTemp = Math.random();
      if (colorTemp > 0.9) {
        // Étoiles rougeâtres (5%)
        colors[colorIdx]     = 1.0;
        colors[colorIdx + 1] = 0.6 + Math.random() * 0.2;
        colors[colorIdx + 2] = 0.6 + Math.random() * 0.2;
      } else if (colorTemp > 0.75) {
        // Étoiles jaunâtres (15%)
        colors[colorIdx]     = 1.0;
        colors[colorIdx + 1] = 0.9 + Math.random() * 0.1;
        colors[colorIdx + 2] = 0.7 + Math.random() * 0.2;
      } else {
        // Étoiles blanc-bleu (80%)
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

  // Création de la texture d'étoile
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32; // Réduit à 32x32

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 32, 32);

  // Option 1: Étoile avec point central plus net
  ctx.beginPath();
  ctx.arc(16, 16, 15, 0, Math.PI * 2);

  // Gradient plus contrasté pour un aspect moins diffus
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 15);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.9)'); // Transition plus brusque
  gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fill();

  // Option 2 (alternative) - Étoile avec petits points lumineux
  // Décommente ceci si tu préfères un aspect plus "pointillé"
  /*
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(16, 16, 2, 0, Math.PI * 2); // Petit cercle central brillant
  ctx.fill();

  // Halo très léger autour
  const haloGradient = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
  haloGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
  haloGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.beginPath();
  ctx.arc(16, 16, 15, 0, Math.PI * 2);
  ctx.fillStyle = haloGradient;
  ctx.fill();
  */

  // Ajouter quelques "superétoiles" très brillantes
  for (let i = 0; i < starCount * 0.001; i++) { // 0.1% des étoiles seront super brillantes
    const randomIndex = Math.floor(Math.random() * starCount);
    sizes[randomIndex] = sizes[randomIndex] * 50.5; // Beaucoup plus grandes

    // Rendre ces étoiles très blanches/brillantes
    const colorIdx = randomIndex * 3;
    colors[colorIdx] = 1.0;
    colors[colorIdx + 1] = 1.0;
    colors[colorIdx + 2] = 1.0;
  }

  const starTexture = new THREE.CanvasTexture(canvas);
  starTexture.colorSpace = THREE.SRGBColorSpace;

  const starMaterial = new THREE.PointsMaterial({
    map: starTexture,
    size: 1.8,           // Réduit pour un aspect moins floconneux
    sizeAttenuation: true,
    transparent: true,
    opacity: 1.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexColors: true
  });


  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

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

export const twinkleStars = (stars) => {
  if (!stars || !stars.geometry) return;

  const opacityAttribute = stars.geometry.getAttribute('opacity');
  const sizeAttribute = stars.geometry.getAttribute('size');

  if (!opacityAttribute || !sizeAttribute) return;

  // Optimisation: ne mettre à jour qu'une partie des étoiles à chaque frame
  const updateCount = Math.min(5000, opacityAttribute.count);
  const startIdx = Math.floor(Math.random() * (opacityAttribute.count - updateCount));

  for (let i = startIdx; i < startIdx + updateCount; i++) {
    let opacity = opacityAttribute.getX(i);
    opacity += (Math.random() - 0.5) * 0.05;
    opacity = Math.max(0.2, Math.min(0.8, opacity));
    opacityAttribute.setX(i, opacity);

    let size = sizeAttribute.getX(i);
    size += (Math.random() - 0.5) * 0.02;
    size = Math.max(0.5, Math.min(2.0, size));
    sizeAttribute.setX(i, size);
  }

  opacityAttribute.needsUpdate = true;
  sizeAttribute.needsUpdate = true;
};

export const updateStarField = (stars) => {
  if (!stars) return;

  stars.rotation.x += 0.0001;
  stars.rotation.y += 0.0001;

  twinkleStars(stars);
};

export const resizeStarField = (stars, camera, renderer) => {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
};

export const destroyStarField = (stars, scene) => {
  if (!stars || !scene) return;

  scene.remove(stars);

  if (stars.geometry) stars.geometry.dispose();
  if (stars.material) {
    if (stars.material.map) stars.material.map.dispose();
    stars.material.dispose();
  }
};
