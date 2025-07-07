import * as THREE from 'three';
import { BasePlanet } from '../core/BasePlanet';
import { materialFactory } from '../utils/MaterialFactory';
import { textureLoader } from '../utils/TextureLoader';

/**
 * Classe spécialisée pour la création de planètes géantes gazeuses (comme Jupiter ou Saturne)
 * Responsabilité unique : Créer et configurer des planètes de type géante gazeuse
 */
export class GasGiantPlanet extends BasePlanet {
  constructor(size, options = {}, config = {}) {
    super(size, options, config);

    // Configuration spécifique aux géantes gazeuses
    this.stormEnabled = config.stormEnabled !== undefined ? config.stormEnabled : true;
    this.bandsContrast = config.bandsContrast || 0.7;
    this.colorVariation = config.colorVariation || 0.3;
    this.hasRings = config.hasRings !== undefined ? config.hasRings : false;
    this.atmosphereHeight = config.atmosphereHeight || 0.06; // Proportion de la taille

    // Couleurs par défaut - simuler les bandes colorées
    this.mainColor = config.mainColor || new THREE.Color(0xd0b068);
    this.secondaryColor = config.secondaryColor || new THREE.Color(0xa67c47);

    // Configuration des textures par défaut
    this.texturePaths = {
      diffuse: config.textures?.diffuse || '/assets/textures/planets/gas_giant/diffuse.jpg',
      cloud: config.textures?.cloud || '/assets/textures/planets/gas_giant/clouds.jpg',
      normal: config.textures?.normal || '/assets/textures/planets/gas_giant/normal.jpg',
      ringTexture: config.textures?.ringTexture || '/assets/textures/planets/gas_giant/rings.png'
    };

    // Configuration des anneaux (si présents)
    this.ringConfig = {
      innerRadius: config.ringConfig?.innerRadius || this.size * 1.3,
      outerRadius: config.ringConfig?.outerRadius || this.size * 2.5,
      tilt: config.ringConfig?.tilt || 0.2,
      opacity: config.ringConfig?.opacity || 0.8,
      color: config.ringConfig?.color || 0xffffff
    };
  }

  /**
   * Initialise la planète avec tous ses composants
   * @returns {THREE.Group} - Groupe contenant la planète
   */
  async initialize() {
    await this.createPlanetBody();

    // Ajouter une atmosphère plus épaisse
    this.createAtmosphere();

    // Ajouter des nuages turbulents
    await this.createClouds();

    // Ajouter une tempête (comme la grande tache rouge de Jupiter)
    if (this.stormEnabled) {
      await this.createStorm();
    }

    // Ajouter des anneaux
    if (this.hasRings) {
      await this.createRings();
    }

    return this.group;
  }

  /**
   * Crée le corps principal de la planète
   */
  async createPlanetBody() {
    // Créer la géométrie de base
    const geometry = this.createBaseGeometry();

    // Charger les textures
    const textures = await textureLoader.loadPlanetTextures(this.texturePaths);

    // Créer le matériau
    const materialOptions = {
      color: this.mainColor,
      roughness: 0.4,
      metalness: 0.0,
      // Appliquer un effet de bandes pour simuler les planètes gazeuses
      onBeforeCompile: (shader) => {
        // Ajouter une fonction de mélange pour créer des bandes
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <common>',
          `
          #include <common>

          // Fonction pour créer des bandes colorées
          vec3 applyBands(vec3 color, float y, float contrast, float variation) {
            float band = sin(y * 20.0) * 0.5 + 0.5;
            band = pow(band, contrast);

            // Ajouter une variation aléatoire
            float noise = fract(sin(y * 1234.5678) * 1234.5678);
            band = mix(band, noise, variation);

            return mix(color, color * (0.8 + band * 0.4), 0.7);
          }
          `
        );

        // Appliquer la fonction dans le fragment shader
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
          #include <dithering_fragment>

          // Appliquer les bandes de couleur en utilisant les coordonnées normalisées
          vec3 normalizedPosition = normalize(vNormal);
          gl_FragColor.rgb = applyBands(gl_FragColor.rgb, normalizedPosition.y, ${this.bandsContrast}, ${this.colorVariation});
          `
        );
      }
    };

    const material = await materialFactory.createPlanetMaterial({
      materialType: 'standard',
      materialOptions: materialOptions,
      textures: textures
    });

    // Créer le mesh
    const planetMesh = new THREE.Mesh(geometry, material);
    planetMesh.name = 'PlanetBody';
    planetMesh.castShadow = true;
    planetMesh.receiveShadow = true;

    // Ajouter au groupe
    this.group.add(planetMesh);
  }

  /**
   * Crée la couche d'atmosphère (plus épaisse pour les géantes gazeuses)
   */
  createAtmosphere() {
    // Créer une atmosphère plus grande que la planète
    const atmosphereSize = this.size * (1 + this.atmosphereHeight);
    const geometry = new THREE.SphereGeometry(atmosphereSize, this.segments, this.segments);

    // Utiliser un matériau légèrement différent pour les géantes gazeuses
    const atmosphereMaterial = materialFactory.createAtmosphereMaterial({
      color: this.mainColor.clone().multiplyScalar(1.2),
      opacity: 0.3,
      side: THREE.BackSide // Afficher l'intérieur de la sphère
    });

    const atmosphereMesh = new THREE.Mesh(geometry, atmosphereMaterial);
    atmosphereMesh.name = 'Atmosphere';

    this.group.add(atmosphereMesh);
  }

  /**
   * Crée la couche de nuages avec un effet de turbulence
   */
  async createClouds() {
    // Taille légèrement plus grande que la planète
    const cloudsSize = this.size * 1.03;
    const geometry = new THREE.SphereGeometry(cloudsSize, this.segments, this.segments);

    // Charger la texture des nuages
    const cloudTexture = await textureLoader.load(this.texturePaths.cloud);

    // Créer le matériau des nuages avec un effet de turbulence
    const cloudsMaterial = new THREE.MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.5,
      alphaTest: 0.1,
      onBeforeCompile: (shader) => {
        // Ajouter une fonction pour créer un effet de turbulence
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <common>',
          `
          #include <common>

          // Fonction pour créer un effet de turbulence
          float turbulence(vec2 uv, float time) {
            return sin(uv.x * 10.0 + time) * cos(uv.y * 15.0 + time * 0.8) * 0.5 + 0.5;
          }
          `
        );

        // Appliquer la fonction dans le fragment shader
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
          #include <dithering_fragment>

          // Appliquer l'effet de turbulence
          float turb = turbulence(vUv, 0.1);
          gl_FragColor.a *= mix(0.8, 1.2, turb);
          `
        );
      }
    });

    const cloudsMesh = new THREE.Mesh(geometry, cloudsMaterial);
    cloudsMesh.name = 'Clouds';

    // Les nuages ont une rotation indépendante
    this.group.userData.cloudsRotationSpeed = this.config.cloudsRotationSpeed || 0.0006;
    this.group.userData.cloudsMesh = cloudsMesh;

    this.group.add(cloudsMesh);
  }

  /**
   * Crée une tempête similaire à la Grande Tache Rouge de Jupiter
   */
  async createStorm() {
    // Créer un disque plat pour la tempête
    const stormRadius = this.size * 0.15;
    const geometry = new THREE.CircleGeometry(stormRadius, 32);

    // Créer le matériau de la tempête
    const stormMaterial = new THREE.MeshBasicMaterial({
      color: this.secondaryColor.clone().multiplyScalar(1.3),
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    });

    const stormMesh = new THREE.Mesh(geometry, stormMaterial);
    stormMesh.name = 'Storm';

    // Positionner la tempête sur la surface de la planète
    const stormPosition = new THREE.Vector3(0, 0, this.size * 1.01);
    stormMesh.position.copy(stormPosition);

    // Orienter la tempête vers l'extérieur
    stormMesh.lookAt(stormPosition.clone().multiplyScalar(2));

    // Légère rotation pour ne pas être parfaitement alignée
    stormMesh.rotation.z = Math.PI * 0.15;

    this.group.add(stormMesh);
  }

  /**
   * Crée des anneaux autour de la planète
   */
  async createRings() {
    // Créer une géométrie pour les anneaux
    const ringGeometry = new THREE.RingGeometry(
      this.ringConfig.innerRadius,
      this.ringConfig.outerRadius,
      128
    );

    // Charger la texture des anneaux
    let ringTexture = null;
    if (this.texturePaths.ringTexture) {
      ringTexture = await textureLoader.load(this.texturePaths.ringTexture);
    }

    // Créer le matériau des anneaux
    const ringMaterial = new THREE.MeshStandardMaterial({
      map: ringTexture,
      color: this.ringConfig.color,
      transparent: true,
      opacity: this.ringConfig.opacity,
      side: THREE.DoubleSide
    });

    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.name = 'Rings';

    // Rotation pour incliner les anneaux
    ringMesh.rotation.x = Math.PI / 2 + this.ringConfig.tilt;

    this.group.add(ringMesh);
  }

  /**
   * Mise à jour du niveau de détail de la planète
   * @param {number} segments - Nouveau nombre de segments
   */
  updateLOD(segments) {
    super.updateLOD(segments);

    // Mettre à jour les géométries de tous les composants
    const updateMeshGeometry = (meshName, geometryCreator) => {
      const mesh = this.group.children.find(child => child.name === meshName);
      if (mesh) {
        const newGeometry = geometryCreator();
        mesh.geometry.dispose();
        mesh.geometry = newGeometry;
      }
    };

    // Mettre à jour tous les composants
    updateMeshGeometry('PlanetBody', () => new THREE.SphereGeometry(this.size, segments, segments));
    updateMeshGeometry('Atmosphere', () => new THREE.SphereGeometry(this.size * (1 + this.atmosphereHeight), segments, segments));
    updateMeshGeometry('Clouds', () => new THREE.SphereGeometry(this.size * 1.03, segments, segments));
    updateMeshGeometry('Storm', () => new THREE.CircleGeometry(this.size * 0.15, Math.max(16, segments / 2)));
    updateMeshGeometry('Rings', () => new THREE.RingGeometry(this.ringConfig.innerRadius, this.ringConfig.outerRadius, Math.max(64, segments * 2)));
  }

  /**
   * Libère les ressources utilisées par la planète
   */
  dispose() {
    super.dispose();

    // Libérer les géométries et matériaux
    this.group.children.forEach(child => {
      if (child.geometry) {
        child.geometry.dispose();
      }
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(mat => mat.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }
}
