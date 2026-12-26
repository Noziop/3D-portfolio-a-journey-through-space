import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);
const LIMIT = 4800; // rester en deçà des limites de l'univers
const SAMPLES = 80;

const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/**
 * Pilote automatique : calcule une trajectoire courbe vers un astre en
 * contournant les autres, puis déplace et oriente le vaisseau le long de celle-ci.
 */
export class Autopilot {
  constructor() {
    this.flight = null;
  }

  get active() {
    return this.flight !== null;
  }

  get destination() {
    return this.flight?.body ?? null;
  }

  /** Point d'arrivée : près de l'astre, de préférence du côté éclairé */
  arrivalPoint(body, bodies) {
    const sun = bodies.find((other) => other.isSun);
    const side = body.isSun
      ? body.position.clone().negate()
      : sun.position.clone().sub(body.position);
    side.normalize().addScaledVector(UP, 0.3).normalize();

    // Plus loin pour les anneaux, et jamais collé aux petits astres
    const distance = Math.max(body.size * (body.hasRings ? 4 : 3), 60);
    return body.position.clone().addScaledVector(side, distance);
  }

  /** Courbe de Bézier qui passe à distance de tous les astres */
  plan(start, end, bodies) {
    const obstacles = bodies.map(({ position, size }) => ({
      center: position,
      // Au départ ou à l'arrivée, on peut déjà être près de la surface
      radius: Math.min(size * 1.15 + 5, start.distanceTo(position) - 0.5, end.distanceTo(position) - 0.5)
    }));
    const middle = start.clone().add(end).multiplyScalar(0.5);
    const along = end.clone().sub(start).normalize();
    const side = new THREE.Vector3().crossVectors(along, UP);
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    const above = new THREE.Vector3().crossVectors(side, along).normalize();
    const directions = [above, side, side.clone().negate(), above.clone().negate()];

    const isClear = (curve) => curve.getPoints(SAMPLES).every((point) =>
      Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) <= LIMIT
      && obstacles.every(({ center, radius }) => point.distanceTo(center) >= radius));

    for (let bend = 0; bend <= 4000; bend += 100) {
      for (const direction of directions) {
        const control = middle.clone().addScaledVector(direction, bend);
        const curve = new THREE.QuadraticBezierCurve3(start.clone(), control, end.clone());
        if (isClear(curve)) return curve;
      }
    }
    return new THREE.QuadraticBezierCurve3(start.clone(), middle, end.clone());
  }

  start(body, bodies, position, quaternion) {
    const start = new THREE.Vector3().copy(position);
    const curve = this.plan(start, this.arrivalPoint(body, bodies), bodies);
    const duration = THREE.MathUtils.clamp(2.5 + curve.getLength() / 1500, 3, 6);
    this.follow(body, curve, duration, quaternion);
  }

  /** Point posé à la surface, à la verticale de la position actuelle */
  surfacePoint(body, position) {
    const up = new THREE.Vector3().copy(position).sub(body.position);
    if (up.lengthSq() === 0) up.copy(UP);
    return body.position.clone().addScaledVector(up.normalize(), body.size + 3);
  }

  /** Trajet court et droit, pour se poser ou redécoller */
  glide(body, position, end, quaternion, duration = 1.2) {
    const start = new THREE.Vector3().copy(position);
    const middle = start.clone().add(end).multiplyScalar(0.5);
    this.follow(body, new THREE.QuadraticBezierCurve3(start, middle, end.clone()), duration, quaternion);
  }

  follow(body, curve, duration, quaternion) {
    this.flight = { body, curve, duration, time: 0, from: new THREE.Quaternion().copy(quaternion) };
  }

  cancel() {
    this.flight = null;
  }

  /** Modifie `position` et `quaternion` sur place ; retourne true à l'arrivée */
  update(delta, position, quaternion) {
    if (!this.flight) return false;
    const flight = this.flight;
    flight.time += delta;
    const progress = Math.min(1, flight.time / flight.duration);

    const point = flight.curve.getPoint(ease(progress));
    position.x = point.x;
    position.y = point.y;
    position.z = point.z;

    // Le nez du vaisseau (+Z) se tourne vers la destination dès le début
    const look = new THREE.Matrix4().lookAt(flight.body.position, point, UP);
    const target = new THREE.Quaternion().setFromRotationMatrix(look);
    const turned = flight.from.clone().slerp(target, ease(Math.min(1, progress * 3)));
    quaternion.set(turned.x, turned.y, turned.z, turned.w);

    if (progress < 1) return false;
    this.flight = null;
    return true;
  }
}
