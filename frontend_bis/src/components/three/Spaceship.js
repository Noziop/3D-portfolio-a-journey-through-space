import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as CANNON from 'cannon-es';
import { SpaceshipConfig, PhysicsConfig } from '@/config';

export class Spaceship {
  constructor(scene, physicsWorld) {
    this.scene = scene;
    this.physicsWorld = physicsWorld;
    this.mesh = null;
    this.body = null;
    this.engineLight = null;
    this.thrusterPower = 0;
    this.isReady = false;
    this.readyCallbacks = [];
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3(0, 0, 1);

    // Charger le modèle 3D du vaisseau
    this.loadModel();
  }

  loadModel() {
    const loader = new GLTFLoader();

    loader.load(
      SpaceshipConfig.model.path,
      (gltf) => {
        this.mesh = gltf.scene;

        // Ajuster l'échelle du modèle selon la configuration
        this.mesh.scale.set(
          SpaceshipConfig.model.scale.x,
          SpaceshipConfig.model.scale.y,
          SpaceshipConfig.model.scale.z
        );

        // Créer un corps physique pour le vaisseau avec les dimensions configurées
        const shape = new CANNON.Box(new CANNON.Vec3(
          SpaceshipConfig.physics.dimensions.x,
          SpaceshipConfig.physics.dimensions.y,
          SpaceshipConfig.physics.dimensions.z
        ));

        this.body = new CANNON.Body({
          mass: SpaceshipConfig.physics.mass,
          shape: shape,
          position: new CANNON.Vec3(
            SpaceshipConfig.model.initialPosition.x,
            SpaceshipConfig.model.initialPosition.y,
            SpaceshipConfig.model.initialPosition.z
          ),
          linearDamping: SpaceshipConfig.physics.linearDamping,
          angularDamping: SpaceshipConfig.physics.angularDamping
        });

        // Ajouter le corps physique au monde physique
        this.physicsWorld.addBody(this.body);

        // Synchroniser la position initiale
        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);

        // Ajouter le modèle 3D à la scène
        this.scene.add(this.mesh);

        // Marquer comme prêt et exécuter les callbacks
        this.isReady = true;
        this.readyCallbacks.forEach(callback => callback());
      },
      undefined,
      (error) => {
        console.error('Erreur lors du chargement du modèle :', error);
      }
    );
  }

  // Méthode pour ajouter un callback à exécuter quand le vaisseau est prêt
  onReady(callback) {
    if (this.isReady) {
      callback();
    } else {
      this.readyCallbacks.push(callback);
    }
  }

  update(delta = 0.016) {
    if (this.mesh && this.body) {
      // Synchroniser la position et la rotation entre Cannon.js et Three.js
      this.mesh.position.copy(this.body.position);
      this.mesh.quaternion.copy(this.body.quaternion);

      // Calculer la vitesse et la direction actuelles
      this.velocity.set(
        this.body.velocity.x,
        this.body.velocity.y,
        this.body.velocity.z
      );

      // Calculer la direction seulement si le vaisseau se déplace
      if (this.velocity.lengthSq() > 0.1) {
        this.direction.copy(this.velocity).normalize();
      }
    }
  }

  // Récupérer la position actuelle du vaisseau
  getPosition() {
    if (this.body) {
      return new THREE.Vector3().copy(this.body.position);
    }
    return new THREE.Vector3();
  }

  // Récupérer la direction actuelle du vaisseau
  getDirection() {
    return this.direction.clone();
  }

  // Récupérer le corps physique
  getBody() {
    return this.body;
  }

  getQuaternion() {
    // Si tu utilises un mesh Three.js
    if (this.mesh) {
      return this.mesh.quaternion;
    }

    // Si tu utilises un corps physique CANNON.js
    if (this.body) {
      return new THREE.Quaternion(
        this.body.quaternion.x,
        this.body.quaternion.y,
        this.body.quaternion.z,
        this.body.quaternion.w
      );
    }

    // Valeur par défaut (pas de rotation)
    return new THREE.Quaternion();
  }

  // Appliquer une force pour faire avancer le vaisseau
  applyThrust(force = 50) {
    if (!this.body) return;

    // Calculer la direction dans laquelle le vaisseau fait face
    const quaternion = this.getQuaternion();
    const thrustDirection = new THREE.Vector3(0, 0, -1).applyQuaternion(quaternion);

    // Appliquer la force dans cette direction
    this.body.applyLocalForce(
      new CANNON.Vec3(0, 0, -force),
      new CANNON.Vec3(0, 0, 0)
    );

    this.thrusterPower = Math.min(1.0, force / 100);
  }

  // Appliquer une rotation au vaisseau (gauche/droite sur l'axe Y)
  rotate(direction, amount = 1) {
    if (!this.body) return;

    const rotationForce = SpaceshipConfig.physics.rotationForce * amount;

    if (direction === 'left') {
      this.body.applyTorque(new CANNON.Vec3(0, rotationForce, 0));
    } else if (direction === 'right') {
      this.body.applyTorque(new CANNON.Vec3(0, -rotationForce, 0));
    }
  }

  // Appliquer une rotation au vaisseau (haut/bas sur l'axe X)
  pitch(direction, amount = 1) {
    if (!this.body) return;

    const rotationForce = SpaceshipConfig.physics.rotationForce * amount;

    if (direction === 'up') {
      this.body.applyTorque(new CANNON.Vec3(rotationForce, 0, 0));
    } else if (direction === 'down') {
      this.body.applyTorque(new CANNON.Vec3(-rotationForce, 0, 0));
    }
  }

  // Appliquer une rotation au vaisseau (roulis sur l'axe Z)
  roll(direction, amount = 1) {
    if (!this.body) return;

    const rotationForce = SpaceshipConfig.physics.rotationForce * amount;

    if (direction === 'left') {
      this.body.applyTorque(new CANNON.Vec3(0, 0, rotationForce));
    } else if (direction === 'right') {
      this.body.applyTorque(new CANNON.Vec3(0, 0, -rotationForce));
    }
  }
}

// Créer un vaisseau spatial
export const createSpaceship = (scene, physicsWorld) => {
  return new Spaceship(scene, physicsWorld);
};
