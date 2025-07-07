import * as THREE from 'three';

export class RadarHUD {
  constructor(scene, camera, options = {}) {
    this.scene = scene;
    this.camera = camera;

    // Options par défaut
    this.options = {
      size: options.size || 100,                // Taille du radar en pixels
      position: options.position || { x: 10, y: 10 }, // Position en pixels depuis le coin bas gauche
      backgroundColor: options.backgroundColor || 0x000022,
      borderColor: options.borderColor || 0x4466aa,
      planetColor: options.planetColor || 0xff2a8a, // Rose pour les planètes
      shipColor: options.shipColor || 0xffffff,
      opacity: options.opacity || 0.7,          // Semi-transparent
      range: options.range || 1000,             // Portée du radar
      zIndex: options.zIndex || 10,             // Niveau de superposition
      followShip: options.followShip !== false  // Centrer sur le vaisseau
    };

    // Créer le HUD
    this.createRadar();
  }

  createRadar() {
    // Créer une scène et une caméra orthographique séparées pour le HUD
    this.hudScene = new THREE.Scene();

    // Domensions du viewport
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Calculer les dimensions et la position du radar
    const size = this.options.size;
    const x = this.options.position.x;
    const y = this.options.position.y;

    // Créer la caméra orthographique
    this.hudCamera = new THREE.OrthographicCamera(
      0, width, 0, height, 0, 30
    );
    this.hudCamera.position.z = 10;

    // Créer le fond du radar (cercle)
    const bgGeometry = new THREE.CircleGeometry(size / 2, 32);
    const bgMaterial = new THREE.MeshBasicMaterial({
      color: this.options.backgroundColor,
      transparent: true,
      opacity: this.options.opacity,
      depthWrite: false
    });

    this.radarBg = new THREE.Mesh(bgGeometry, bgMaterial);
    this.radarBg.position.set(x + size / 2, y + size / 2, 0);
    this.hudScene.add(this.radarBg);

    // Créer la bordure du radar
    const borderGeometry = new THREE.RingGeometry(size / 2 - 2, size / 2, 32);
    const borderMaterial = new THREE.MeshBasicMaterial({
      color: this.options.borderColor,
      transparent: true,
      opacity: this.options.opacity + 0.1,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.radarBorder = new THREE.Mesh(borderGeometry, borderMaterial);
    this.radarBorder.position.set(x + size / 2, y + size / 2, 0.1);
    this.hudScene.add(this.radarBorder);

    // Créer les cercles concentriques (distance)
    for (let i = 1; i <= 3; i++) {
      const ringGeometry = new THREE.RingGeometry(
        (size / 2) * (i / 3) - 1,
        (size / 2) * (i / 3),
        32
      );

      const ringMaterial = new THREE.MeshBasicMaterial({
        color: this.options.borderColor,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.set(x + size / 2, y + size / 2, 0.1);
      this.hudScene.add(ring);
    }

    // Créer les lignes cardinales
    const lineLength = size / 2 - 4;
    const lineWidth = 1;

    // Ligne Nord-Sud
    const nsGeometry = new THREE.PlaneGeometry(lineWidth, lineLength * 2);
    const nsMaterial = new THREE.MeshBasicMaterial({
      color: this.options.borderColor,
      transparent: true,
      opacity: 0.5,
      depthWrite: false
    });

    const nsLine = new THREE.Mesh(nsGeometry, nsMaterial);
    nsLine.position.set(x + size / 2, y + size / 2, 0.2);
    this.hudScene.add(nsLine);

    // Ligne Est-Ouest
    const ewGeometry = new THREE.PlaneGeometry(lineLength * 2, lineWidth);
    const ewMaterial = new THREE.MeshBasicMaterial({
      color: this.options.borderColor,
      transparent: true,
      opacity: 0.5,
      depthWrite: false
    });

    const ewLine = new THREE.Mesh(ewGeometry, ewMaterial);
    ewLine.position.set(x + size / 2, y + size / 2, 0.2);
    this.hudScene.add(ewLine);

    // Créer le vaisseau (point central)
    const shipGeometry = new THREE.CircleGeometry(3, 16);
    const shipMaterial = new THREE.MeshBasicMaterial({
      color: this.options.shipColor,
      transparent: false,
      depthWrite: false
    });

    this.ship = new THREE.Mesh(shipGeometry, shipMaterial);
    this.ship.position.set(x + size / 2, y + size / 2, 0.5);
    this.hudScene.add(this.ship);

    // Collection pour les points des planètes
    this.planetMarkers = new Map();

    // Redimensionnement lors du changement de taille de fenêtre
    window.addEventListener('resize', this.onResize.bind(this));
  }

  // Mettre à jour lors du redimensionnement
  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.hudCamera.right = width;
    this.hudCamera.bottom = height;
    this.hudCamera.updateProjectionMatrix();
  }

  // Ajouter un marqueur pour une planète
  addPlanet(id, position, options = {}) {
    if (this.planetMarkers.has(id)) {
      return this.updatePlanet(id, position, options);
    }

    const color = options.color || this.options.planetColor;
    const size = options.size || 3;

    const planetGeometry = new THREE.CircleGeometry(size, 16);
    const planetMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });

    const planetMarker = new THREE.Mesh(planetGeometry, planetMaterial);

    // La position sera mise à jour dans updatePlanet
    planetMarker.userData = {
      id: id,
      worldPosition: position.clone()
    };

    this.hudScene.add(planetMarker);
    this.planetMarkers.set(id, planetMarker);

    this.updatePlanet(id, position, options);
    return planetMarker;
  }

  // Mettre à jour la position d'une planète
  updatePlanet(id, position, options = {}) {
    const marker = this.planetMarkers.get(id);
    if (!marker) return null;

    marker.userData.worldPosition = position.clone();

    return marker;
  }

  // Supprimer un marqueur de planète
  removePlanet(id) {
    const marker = this.planetMarkers.get(id);
    if (marker) {
      this.hudScene.remove(marker);
      this.planetMarkers.delete(id);
    }
  }

  // Mettre à jour le radar
  update(shipPosition, shipRotation) {
    if (!shipPosition) return;

    // Mettre à jour les positions des planètes relativement au vaisseau
    this.planetMarkers.forEach((marker) => {
      const worldPos = marker.userData.worldPosition;
      const relativePos = worldPos.clone().sub(shipPosition);

      // Calculer la distance
      const distance = relativePos.length();
      const normalizedDistance = Math.min(distance / this.options.range, 1);

      // Si la planète est hors de portée, la cacher
      marker.visible = normalizedDistance <= 1;

      if (marker.visible) {
        // Convertir la position 3D en position 2D (vue de dessus)
        const radarRadius = this.options.size / 2 - 4;

        // Si on utilise la rotation du vaisseau
        if (shipRotation) {
          // Créer une matrice de rotation depuis le quaternion du vaisseau
          const rotationMatrix = new THREE.Matrix4();
          rotationMatrix.makeRotationFromQuaternion(shipRotation);

          // Appliquer la rotation inverse pour orienter le radar vers l'avant du vaisseau
          relativePos.applyMatrix4(rotationMatrix.invert());
        }

        // Calculer les coordonnées 2D (x,z) normalisées puis mises à l'échelle
        const radarX = (relativePos.x / this.options.range) * radarRadius;
        const radarY = (relativePos.z / this.options.range) * radarRadius;

        // Calculer la position finale sur l'écran
        const screenX = this.options.position.x + this.options.size / 2 + radarX;
        const screenY = this.options.position.y + this.options.size / 2 + radarY;

        // Positionner le marqueur
        marker.position.set(screenX, screenY, 0.5);

        // Ajuster la taille en fonction de la distance
        const scale = 1 - normalizedDistance * 0.5;
        marker.scale.set(scale, scale, 1);

        // Ajuster l'opacité en fonction de la distance
        marker.material.opacity = 0.9 - normalizedDistance * 0.5;
      }
    });
  }

  // Rendu du radar (à appeler après le rendu principal)
  render(renderer) {
    if (!renderer) return;

    // Sauvegarder l'état du renderer
    const currentRenderTarget = renderer.getRenderTarget();
    const currentClearColor = renderer.getClearColor(new THREE.Color());
    const currentClearAlpha = renderer.getClearAlpha();
    const currentAutoClear = renderer.autoClear;

    // Configurer pour le rendu du HUD
    renderer.setRenderTarget(null);
    renderer.autoClear = false;

    // Rendu du HUD
    renderer.render(this.hudScene, this.hudCamera);

    // Restaurer l'état du renderer
    renderer.setRenderTarget(currentRenderTarget);
    renderer.setClearColor(currentClearColor, currentClearAlpha);
    renderer.autoClear = currentAutoClear;
  }

  // Nettoyer les ressources
  dispose() {
    // Supprimer tous les marqueurs
    this.planetMarkers.forEach((marker, id) => {
      this.removePlanet(id);
    });

    // Supprimer les écouteurs d'événements
    window.removeEventListener('resize', this.onResize);

    // Nettoyer les objets 3D
    this.hudScene.remove(this.radarBg);
    this.hudScene.remove(this.radarBorder);
    this.hudScene.remove(this.ship);

    // Libérer les géométries et matériaux
    if (this.radarBg) {
      this.radarBg.geometry.dispose();
      this.radarBg.material.dispose();
    }

    if (this.radarBorder) {
      this.radarBorder.geometry.dispose();
      this.radarBorder.material.dispose();
    }

    if (this.ship) {
      this.ship.geometry.dispose();
      this.ship.material.dispose();
    }
  }
}
