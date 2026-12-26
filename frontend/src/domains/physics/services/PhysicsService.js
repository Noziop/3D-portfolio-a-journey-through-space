import * as CANNON from 'cannon-es';

/**
 * Monde physique du vaisseau. La gravité et les collisions avec les astres
 * sont gérées par GravitySystem.
 */
export class PhysicsWorld {
  constructor() {
    this.world = new CANNON.World();
    this.world.gravity.set(0, 0, 0);
  }

  addBody(body) {
    this.world.addBody(body);
    return body;
  }

  update(deltaTime) {
    this.world.step(1 / 60, deltaTime, 3);
  }
}
