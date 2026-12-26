import * as THREE from 'three';
import { SolarSystemConfig } from '@/config/solar-system.config';
import { Device } from '@/config/device';

// Copies réduites sur mobile (mémoire graphique et téléchargement)
const FILES = import.meta.glob('../../assets/textures/solar/**/*.{jpg,png}', {
  eager: true, query: '?url', import: 'default'
});

const textureUrl = (name) => {
  const file = Device.lowPower && !name.endsWith('.png') ? `1k/1k_${name}` : `2k_${name}`;
  return FILES[`../../assets/textures/solar/${file}`];
};

const TEXTURES = {
  sun: 'sun.jpg', mercury: 'mercury.jpg', venus: 'venus_atmosphere.jpg',
  earth: 'earth_daymap.jpg', moon: 'moon.jpg', mars: 'mars.jpg', jupiter: 'jupiter.jpg',
  saturn: 'saturn.jpg', uranus: 'uranus.jpg', neptune: 'neptune.jpg'
};

/**
 * Le Soleil, les planètes et la Lune. `planets` sert au radar, à la gravité
 * et aux étiquettes.
 */
export class SolarSystem {
  constructor(scene, config = SolarSystemConfig) {
    this.scene = scene;
    this.config = config;
    this.planets = [];
    this.objects = [];
    this.loader = new THREE.TextureLoader();
    this.build();
  }

  texture(name, color = true) {
    const texture = this.loader.load(textureUrl(name));
    if (color) texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Device.lowPower ? 4 : 8;
    return texture;
  }

  sphere(radius, material) {
    return new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), material);
  }

  addBody(settings, material) {
    const mesh = this.sphere(settings.radius, material);
    mesh.position.copy(settings.position);
    mesh.rotation.z = settings.axialTilt ?? 0;
    this.scene.add(mesh);
    this.objects.push(mesh);

    const body = {
      name: settings.name,
      section: settings.section,
      page: settings.page,
      isSun: settings === this.config.sun,
      hasRings: Boolean(settings.rings),
      mesh,
      size: settings.radius,
      position: mesh.position,
      rotationSpeed: settings.rotationSpeed ?? 0,
      surfaceGravity: settings.surfaceGravity,
      influenceFactor: settings.influenceFactor
    };
    this.planets.push(body);
    return body;
  }

  build() {
    const { sun, bodies, ambientIntensity, fillIntensity } = this.config;

    // Soleil : émet sa propre lumière
    const sunBody = this.addBody(sun, new THREE.MeshBasicMaterial({ map: this.texture(TEXTURES[sun.texture]) }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowTexture(),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true
    }));
    glow.scale.setScalar(sun.radius * sun.glowScale);
    sunBody.mesh.add(glow);

    // decay 0 : même éclairement partout, les distances étant compressées
    const sunLight = new THREE.PointLight(0xfff4e0, sun.lightIntensity, 0, 0);
    sunLight.position.copy(sun.position);
    const ambient = new THREE.AmbientLight(0xffffff, ambientIntensity);
    const fill = new THREE.DirectionalLight(0xbfd4ff, fillIntensity);
    fill.position.set(0, 0.3, -1); // depuis le point de départ
    this.scene.add(sunLight, ambient, fill);
    this.objects.push(sunLight, ambient, fill);

    for (const settings of bodies) {
      const material = new THREE.MeshLambertMaterial({ map: this.texture(TEXTURES[settings.texture]) });
      const { mesh } = this.addBody(settings, material);
      if (settings.clouds) this.addClouds(mesh, settings.radius);
      if (settings.atmosphere) this.addAtmosphere(mesh, settings.radius, settings.atmosphere);
      if (settings.rings) this.addRings(mesh, settings.radius, settings.rings);
    }
  }

  addClouds(planet, radius) {
    this.clouds = this.sphere(radius * 1.012, new THREE.MeshLambertMaterial({
      color: 0xffffff,
      alphaMap: this.texture('earth_clouds.jpg', false),
      transparent: true,
      depthWrite: false
    }));
    planet.add(this.clouds);
  }

  addAtmosphere(planet, radius, color) {
    planet.add(this.sphere(radius * 1.04, new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })));
  }

  // Anneaux de Saturne : décoratifs, on les traverse
  addRings(planet, radius, { inner, outer }) {
    const geometry = new THREE.RingGeometry(radius * inner, radius * outer, 128, 1);
    // La texture est une coupe radiale : u suit la distance au centre
    const positions = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    const point = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i);
      uv.setXY(i, (point.length() / radius - inner) / (outer - inner), 0.5);
    }
    const rings = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      map: this.texture('saturn_ring_alpha.png'),
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false
    }));
    rings.rotation.x = Math.PI / 2;
    planet.add(rings);
  }

  glowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(255, 220, 140, 0.9)');
    gradient.addColorStop(0.35, 'rgba(255, 170, 60, 0.45)');
    gradient.addColorStop(1, 'rgba(255, 120, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }

  animate(delta) {
    for (const body of this.planets) {
      body.mesh.rotation.y += body.rotationSpeed * delta;
    }
    if (this.clouds) this.clouds.rotation.y += 0.006 * delta;
  }

  clearAll() {
    for (const object of this.objects) {
      this.scene.remove(object);
      object.traverse((child) => {
        child.geometry?.dispose();
        child.material?.map?.dispose();
        child.material?.alphaMap?.dispose();
        child.material?.dispose();
      });
    }
    this.objects = [];
    this.planets = [];
  }
}
