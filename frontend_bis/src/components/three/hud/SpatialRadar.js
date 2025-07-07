import * as THREE from 'three';

class SpatialRadar {
  constructor(scene, camera, options = {}) {
    this.scene = scene;
    this.camera = camera;
    this.visible = options.visible !== undefined ? options.visible : true;

    // Options par défaut
    this.options = {
      size: options.size || 5,
      globeColor: options.globeColor || 0x3a85ff,
      globeOpacity: options.globeOpacity || 0.15,  // Opacité réduite pour meilleure visibilité
      gridColor: options.gridColor || 0x5a95ff,
      gridOpacity: options.gridOpacity || 0.3,
      planetColor: options.planetColor || 0xff2a8a, // Rose vif pour les planètes
      scale: options.scale || 1000, // Échelle du radar par rapport au monde
      segments: options.segments || 32,
      ringCount: options.ringCount || 3,
      includeShip: options.includeShip !== undefined ? options.includeShip : true,
      followCamera: options.followCamera !== undefined ? options.followCamera : false,
      shipOpacity: options.shipOpacity || 0.8,  // Opacité du vaisseau
      compassMode: options.compassMode !== undefined ? options.compassMode : true // Mode boussole
    };

    // Groupe pour contenir tous les éléments du radar
    this.container = new THREE.Group();
    this.container.name = "spatialRadar";

    if (!this.visible) {
      this.container.visible = false;
    }

    // Position du conteneur
    this.container.position.set(
      options.position?.x || 0,
      options.position?.y || 0,
      options.position?.z || 0
    );

    this.planetMarkers = new Map(); // Pour stocker les marqueurs des planètes
    this.lastShipDirection = new THREE.Vector3(0, 0, 1); // Direction initiale du vaisseau

    this._createGlobe();
    this._createGridLines();
    this._createRings();

    if (this.options.includeShip) {
      this._createShip();
    }

    this.scene.add(this.container);
  }

  // Créer le globe semi-transparent
  _createGlobe() {
    const { size, globeColor, globeOpacity, segments } = this.options;

    // Création de la sphère semi-transparente
    const geometry = new THREE.SphereGeometry(size, segments, segments);
    const material = new THREE.MeshBasicMaterial({
      color: globeColor,
      transparent: true,
      opacity: globeOpacity,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.globe = new THREE.Mesh(geometry, material);
    this.globe.name = "radarGlobe";
    this.container.add(this.globe);
  }

  // Créer les lignes de la grille
  _createGridLines() {
    const { size, gridColor, gridOpacity, segments } = this.options;

    // Lignes horizontales (latitude)
    const latitudeCount = Math.floor(segments / 2);
    const latitudeStep = Math.PI / latitudeCount;

    for (let i = 0; i < latitudeCount; i++) {
      const phi = (i + 1) * latitudeStep;
      const radius = size * Math.sin(phi);

      const points = [];
      const segmentsForCircle = 64;
      for (let j = 0; j <= segmentsForCircle; j++) {
        const theta = (j / segmentsForCircle) * Math.PI * 2;
        const x = radius * Math.cos(theta);
        const z = radius * Math.sin(theta);
        points.push(new THREE.Vector3(x, size * Math.cos(phi), z));
      }

      // Créer une ligne à partir des sommets
      const circle = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({
          color: gridColor,
          transparent: true,
          opacity: gridOpacity * (1 - i / latitudeCount) // Les cercles loin du centre sont plus transparents
        })
      );

      this.container.add(circle);
    }

    // Lignes verticales (longitude)
    const longitudeCount = segments / 2;
    const longitudeStep = (Math.PI * 2) / longitudeCount;

    for (let i = 0; i < longitudeCount; i++) {
      const theta = i * longitudeStep;

      const points = [];
      for (let j = 0; j <= segments; j++) {
        const phi = (j / segments) * Math.PI;
        const x = size * Math.sin(phi) * Math.cos(theta);
        const y = size * Math.cos(phi);
        const z = size * Math.sin(phi) * Math.sin(theta);

        points.push(new THREE.Vector3(x, y, z));
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: gridColor,
          transparent: true,
          opacity: gridOpacity * 0.7 // Lignes verticales un peu plus transparentes
        })
      );

      this.container.add(line);
    }
  }

  // Créer les anneaux concentriques
  _createRings() {
    const { size, ringCount, gridColor, gridOpacity } = this.options;

    for (let i = 1; i <= ringCount; i++) {
      const radius = (size * i) / ringCount;

      const points = [];
      const segmentsForRing = 64;
      for (let j = 0; j <= segmentsForRing; j++) {
        const theta = (j / segmentsForRing) * Math.PI * 2;
        const x = radius * Math.cos(theta);
        const z = radius * Math.sin(theta);
        points.push(new THREE.Vector3(x, 0, z));
      }

      const ringGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const ringMaterial = new THREE.LineBasicMaterial({
        color: gridColor,
        transparent: true,
        opacity: gridOpacity * (1 - (i - 1) / ringCount),
        depthWrite: false
      });

      const ring = new THREE.Line(ringGeometry, ringMaterial);
      this.container.add(ring);
    }
  }

  // Créer le vaisseau au centre
  _createShip() {
    // Groupe pour le vaisseau
    const shipGroup = new THREE.Group();
    shipGroup.name = "radarShip";

    // Corps du vaisseau (forme triangulaire simplifiée, mais plus détaillée)
    const shipGeometry = new THREE.ConeGeometry(0.2, 0.6, 4);
    const shipMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: this.options.shipOpacity,
      flatShading: true
    });

    const ship = new THREE.Mesh(shipGeometry, shipMaterial);
    ship.rotation.x = Math.PI; // Orienter le cône vers le haut
    shipGroup.add(ship);

    // Ailes du vaisseau (plus stylisées)
    const wingGeometry = new THREE.BoxGeometry(0.5, 0.05, 0.25);
    const wingMaterial = new THREE.MeshBasicMaterial({
      color: 0xcccccc,
      transparent: true,
      opacity: this.options.shipOpacity,
      flatShading: true
    });

    const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
    leftWing.position.set(-0.2, 0.1, 0);
    leftWing.rotation.z = -0.1; // Légère inclinaison
    shipGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
    rightWing.position.set(0.2, 0.1, 0);
    rightWing.rotation.z = 0.1; // Légère inclinaison
    shipGroup.add(rightWing);

    // Cockpit (détail supplémentaire)
    const cockpitGeometry = new THREE.SphereGeometry(0.15, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const cockpitMaterial = new THREE.MeshBasicMaterial({
      color: 0x88ccff,
      transparent: true,
      opacity: this.options.shipOpacity * 0.7,
      flatShading: true
    });

    const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
    cockpit.position.set(0, -0.05, 0);
    cockpit.rotation.x = Math.PI;
    shipGroup.add(cockpit);

    // Ajouter un effet de lumière (point lumineux)
    const light = new THREE.PointLight(0x3a85ff, 0.8, 2);
    light.position.set(0, 0, 0);
    shipGroup.add(light);

    // Moteur (effet visuel)
    const engineGeometry = new THREE.CylinderGeometry(0.05, 0.1, 0.2, 8);
    const engineMaterial = new THREE.MeshBasicMaterial({
      color: 0xff3a3a,
      transparent: true,
      opacity: this.options.shipOpacity * 0.9,
      emissive: 0xff0000
    });

    const engine = new THREE.Mesh(engineGeometry, engineMaterial);
    engine.position.set(0, 0.3, 0);
    shipGroup.add(engine);

    // Ajouter une petite lueur pour le moteur
    const engineGlow = new THREE.PointLight(0xff3a3a, 0.5, 1);
    engineGlow.position.set(0, 0.3, 0);
    shipGroup.add(engineGlow);

    // Ajouter le vaisseau au centre du radar
    this.container.add(shipGroup);
    this.ship = shipGroup;
  }

  // Ajouter un marqueur pour une planète
  addPlanetMarker(planet, options = {}) {
    const { planetColor } = this.options;
    const color = options.color || planetColor;
    const size = options.size || 0.15; // Légèrement plus grand pour meilleure visibilité

    // Vérifier si cette planète a déjà un marqueur
    if (this.planetMarkers.has(planet.id)) {
      return this.updatePlanetMarker(planet);
    }

    // Créer le marqueur
    const markerGeometry = new THREE.SphereGeometry(size, 8, 8);
    const markerMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.9 // Plus opaque pour meilleure visibilité
    });

    const marker = new THREE.Mesh(markerGeometry, markerMaterial);
    marker.userData = { planetId: planet.id, originalScale: size };

    // Ajouter une lueur plus intense
    const glowSize = size * 3; // Lueur plus grande
    const spriteMaterial = new THREE.SpriteMaterial({
      map: this._createGlowTexture(color),
      transparent: true,
      opacity: 0.8, // Plus opaque
      blending: THREE.AdditiveBlending
    });

    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(glowSize, glowSize, 1);
    marker.add(sprite);

    // Pulsation (effet visuel)
    marker.userData.pulsation = {
      active: true,
      speed: 0.05,
      min: 0.8,
      max: 1.2,
      value: 1,
      direction: 1
    };

    // Positionner le marqueur sur le globe en fonction de la position relative de la planète
    this._updateMarkerPosition(marker, planet);

    // Ajouter au groupe et à la Map
    this.container.add(marker);
    this.planetMarkers.set(planet.id, marker);

    return marker;
  }

  // Mettre à jour la position d'un marqueur de planète
  updatePlanetMarker(planet) {
    const marker = this.planetMarkers.get(planet.id);
    if (!marker) return null;

    this._updateMarkerPosition(marker, planet);
    return marker;
  }

  // Supprimer un marqueur de planète
  removePlanetMarker(planetId) {
    const marker = this.planetMarkers.get(planetId);
    if (marker) {
      this.container.remove(marker);
      this.planetMarkers.delete(planetId);
    }
  }

  // Mettre à jour la position d'un marqueur en fonction de la position relative de la planète
  _updateMarkerPosition(marker, planet) {
    const { size, scale } = this.options;
    const radarRadius = size;

    // Si on suit la caméra, utiliser la position de la caméra comme origine
    const origin = this.options.followCamera ? this.camera.position : new THREE.Vector3(0, 0, 0);

    // Calculer le vecteur de la planète par rapport à l'origine
    const planetVector = new THREE.Vector3()
      .copy(planet.position)
      .sub(origin);

    // Calculer la distance
    const distance = planetVector.length();

    // Normaliser et ajuster à la taille du radar
    planetVector.normalize().multiplyScalar(Math.min(distance / scale, 1) * radarRadius);

    // Définir la position du marqueur
    marker.position.copy(planetVector);

    // Ajuster la taille en fonction de la distance (plus loin = plus petit)
    const originalScale = marker.userData.originalScale;
    const distanceScale = Math.max(0.6, 1 - distance / (scale * 2)); // Minimum scale plus grand
    marker.scale.set(distanceScale, distanceScale, distanceScale);

    // Stocker la distance relative dans les userData
    marker.userData.distance = distance;
    marker.userData.relativeDistance = distance / scale;
    marker.userData.originalPosition = planet.position.clone(); // Stocker la position originale
  }

  // Créer une texture pour la lueur des marqueurs
  _createGlowTexture(color) {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;

    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      canvas.width / 8,
      canvas.width / 2,
      canvas.height / 2,
      canvas.width / 2
    );

    // Convertir la couleur hexadécimale en composantes RGB
    const r = (color >> 16) & 255;
    const g = (color >> 8) & 255;
    const b = color & 255;

    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
    gradient.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, 0.8)`); // Plus opaque à mi-chemin
    gradient.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.3)`); // Transition plus graduelle
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    return texture;
  }

  // Mettre à jour tous les marqueurs de planètes
  updateAllMarkers(planets) {
    // Mettre à jour les marqueurs existants et ajouter les nouveaux
    planets.forEach(planet => {
      if (this.planetMarkers.has(planet.id)) {
        this.updatePlanetMarker(planet);
      } else {
        this.addPlanetMarker(planet);
      }
    });

    // Supprimer les marqueurs des planètes qui n'existent plus
    const currentPlanetIds = new Set(planets.map(p => p.id));
    this.planetMarkers.forEach((marker, planetId) => {
      if (!currentPlanetIds.has(planetId)) {
        this.removePlanetMarker(planetId);
      }
    });
  }

  // Mettre à jour la position et l'orientation du radar
  update(shipPosition, shipDirection) {
    // Faire pulser les marqueurs des planètes
    this.planetMarkers.forEach((marker) => {
      if (marker.userData.pulsation && marker.userData.pulsation.active) {
        const pulse = marker.userData.pulsation;

        pulse.value += pulse.speed * pulse.direction;
        if (pulse.value >= pulse.max) {
          pulse.value = pulse.max;
          pulse.direction = -1;
        } else if (pulse.value <= pulse.min) {
          pulse.value = pulse.min;
          pulse.direction = 1;
        }

        const scale = pulse.value * marker.userData.originalScale;
        marker.scale.set(scale, scale, scale);
      }
    });

    if (this.options.followCamera && this.camera) {
      // Si le radar doit suivre la caméra, mettre à jour sa position
      this.container.position.copy(this.camera.position);

      // Et son orientation
      const cameraDirection = new THREE.Vector3(0, 0, -1);
      cameraDirection.applyQuaternion(this.camera.quaternion);

      this.container.lookAt(
        this.camera.position.x + cameraDirection.x,
        this.camera.position.y + cameraDirection.y,
        this.camera.position.z + cameraDirection.z
      );
    } else if (this.options.compassMode && shipPosition && shipDirection) {
      // Mode boussole - place le radar à la position du vaisseau
      this.container.position.copy(shipPosition);

      // Rotation du radar comme une boussole
      if (shipDirection && shipDirection.lengthSq() > 0) {
        // Calculer la rotation à partir de la direction du vaisseau
        const direction = shipDirection.clone().normalize();

        // Stocker la dernière direction valide
        this.lastShipDirection = direction.clone();

        // Orienter le radar dans la direction du vaisseau
        const upVector = new THREE.Vector3(0, 1, 0);
        const sideVector = new THREE.Vector3().crossVectors(direction, upVector).normalize();
        const rotatedUpVector = new THREE.Vector3().crossVectors(sideVector, direction).normalize();

        // Construire la matrice de rotation
        const rotationMatrix = new THREE.Matrix4();
        rotationMatrix.makeBasis(sideVector, rotatedUpVector, direction.negate());

        // Appliquer la rotation
        this.container.quaternion.setFromRotationMatrix(rotationMatrix);
      }
    }
  }

  // Définir la visibilité du radar
  setVisible(visible) {
    this.visible = visible;
    this.container.visible = visible;
  }

  // Définir l'échelle du radar
  setScale(scale) {
    this.options.scale = scale;

    // Mettre à jour tous les marqueurs avec la nouvelle échelle
    this.planetMarkers.forEach((marker, planetId) => {
      if (marker.userData.originalPosition) {
        const planet = {
          id: planetId,
          position: marker.userData.originalPosition
        };
        this.updatePlanetMarker(planet);
      }
    });
  }

  // Nettoyer et supprimer le radar
  dispose() {
    // Supprimer tous les marqueurs
    this.planetMarkers.forEach((marker, planetId) => {
      this.removePlanetMarker(planetId);
    });

    // Supprimer le globe et les autres éléments
    if (this.container) {
      this.scene.remove(this.container);
    }
  }
}

export default SpatialRadar;
