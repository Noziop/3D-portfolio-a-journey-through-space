import * as THREE from 'three';
import { UniverseConfig } from '@/config';

export function initThree(canvas) {
  // Créer la scène
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  // Créer la caméra avec les paramètres de configuration
  const camera = new THREE.PerspectiveCamera(
    UniverseConfig.camera.fov || 75,
    window.innerWidth / window.innerHeight,
    UniverseConfig.camera.near || 0.1,
    UniverseConfig.camera.far || 10000
  );

  // Position initiale de la caméra (si définie dans la config)
  if (UniverseConfig.camera.initialPosition) {
    camera.position.set(
      UniverseConfig.camera.initialPosition.x,
      UniverseConfig.camera.initialPosition.y,
      UniverseConfig.camera.initialPosition.z
    );
  }

  // Créer le renderer avec paramètres d'antialiasing de la config
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: UniverseConfig.performance.rendering?.antialiasing?.enabled ?? true,
    powerPreference: 'high-performance',
    logarithmicDepthBuffer: UniverseConfig.performance.rendering?.logarithmicDepthBuffer ?? false
  });

  // Configurer le pixel ratio selon les paramètres de performance
  if (UniverseConfig.performance.rendering?.adaptiveResolution) {
    // Utiliser le pixel ratio adapté au type d'appareil
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const pixelRatio = isMobile
      ? UniverseConfig.performance.rendering.pixelRatio?.mobile || 1
      : UniverseConfig.performance.rendering.pixelRatio?.default || 1;

    renderer.setPixelRatio(pixelRatio);
  } else {
    renderer.setPixelRatio(window.devicePixelRatio > 1 ? 2 : 1);
  }

  renderer.setSize(window.innerWidth, window.innerHeight);

  // Configuration des ombres selon les paramètres
  if (UniverseConfig.performance.shadows?.enabled) {
    renderer.shadowMap.enabled = true;

    // Type d'ombres configurable
    const shadowType = UniverseConfig.performance.shadows.type || 'PCFSoftShadowMap';
    switch(shadowType) {
      case 'PCFSoftShadowMap':
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        break;
      case 'PCFShadowMap':
        renderer.shadowMap.type = THREE.PCFShadowMap;
        break;
      case 'VSMShadowMap':
        renderer.shadowMap.type = THREE.VSMShadowMap;
        break;
      default:
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
  } else {
    renderer.shadowMap.enabled = false;
  }

  // Configuration avancée du renderer
  renderer.outputEncoding = THREE.SRGBColorSpace; // Mise à jour de la propriété obsolète
  renderer.toneMapping = UniverseConfig.performance.rendering?.toneMapping || THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = UniverseConfig.performance.rendering?.toneMappingExposure || 1.2;

  // Activer le clipping plane si configuré
  if (UniverseConfig.performance.rendering?.clippingPlanes?.enabled) {
    renderer.localClippingEnabled = true;
  }

  // Activer la physicallyCorrectLights si demandé
  if (UniverseConfig.performance.rendering?.physicallyCorrectLights) {
    renderer.physicallyCorrectLights = true;
  }

  // Optimisations supplémentaires
  if (UniverseConfig.performance.processing?.optimizeShaders) {
    // Certaines optimisations spécifiques au shader pourraient être configurées ici
    renderer.sortObjects = !UniverseConfig.performance.processing.transparentSort;
  }

  return { scene, camera, renderer };
}
