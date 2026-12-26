import * as THREE from 'three';
import { SolarSystemConfig } from '@/config/solar-system.config';
import sunUrl from '@/assets/textures/solar/2k_sun.jpg?url';
import earthUrl from '@/assets/textures/solar/2k_earth_daymap.jpg?url';
import cloudsUrl from '@/assets/textures/solar/2k_earth_clouds.jpg?url';
import moonUrl from '@/assets/textures/solar/2k_moon.jpg?url';

/**
 * Soleil, Terre et Lune. Offre la même interface que PlanetGenerator
 * (`planets`, `animate`) pour le radar et la gravité.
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

  texture(url, color = true) {
    const texture = this.loader.load(url);
    if (color) texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  sphere(radius, material) {
    return new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), material);
  }

  addBody(name, settings, material) {
    const mesh = this.sphere(settings.radius, material);
    mesh.position.copy(settings.position);
    mesh.rotation.z = settings.axialTilt ?? 0;
    this.scene.add(mesh);
    this.objects.push(mesh);

    const body = {
      name,
      type: name,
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
    const { sun, earth, moon, ambientIntensity, fillIntensity } = this.config;

    // Soleil : émet sa propre lumière
    const sunBody = this.addBody('sun', sun, new THREE.MeshBasicMaterial({ map: this.texture(sunUrl) }));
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

    // Terre, avec nuages et halo atmosphérique
    const earthBody = this.addBody('earth', earth, new THREE.MeshLambertMaterial({ map: this.texture(earthUrl) }));
    this.clouds = this.sphere(earth.radius * 1.012, new THREE.MeshLambertMaterial({
      color: 0xffffff,
      alphaMap: this.texture(cloudsUrl, false),
      transparent: true,
      depthWrite: false
    }));
    const atmosphere = this.sphere(earth.radius * 1.04, new THREE.MeshBasicMaterial({
      color: 0x4d9fff,
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    earthBody.mesh.add(this.clouds, atmosphere);

    this.addBody('moon', moon, new THREE.MeshLambertMaterial({ map: this.texture(moonUrl) }));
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
    this.clouds.rotation.y += 0.006 * delta;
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
