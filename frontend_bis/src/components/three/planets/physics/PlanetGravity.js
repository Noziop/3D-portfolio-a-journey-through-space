import * as THREE from 'three';

/**
 * Classe responsable de la simulation de gravité des planètes
 * Responsabilité unique : Calculer et appliquer les forces gravitationnelles
 */
export class PlanetGravity {
  /**
   * Constructeur du système de gravité des planètes
   * @param {Object} options - Options de configuration du système de gravité
   */
  constructor(options = {}) {
    // Constante gravitationnelle universelle (ajustée pour le système)
    this.G = options.gravitationalConstant || 6.67;

    // Distance minimale avant application de la gravité
    this.minGravityDistance = options.minGravityDistance || 2000;

    // Distance max d'influence de la gravité
    this.maxGravityDistance = options.maxGravityDistance || 10000;

    // Force minimale de gravité (évite les calculs inutiles)
    this.minGravityForce = options.minGravityForce || 0.001;

    // Force maximale de gravité (évite des forces trop importantes)
    this.maxGravityForce = options.maxGravityForce || 20.0;

    // Facteur d'échelle de la force (pour ajuster l'expérience)
    this.forceScale = options.forceScale || 1.0;

    // Si true, planètes s'attirent entre elles (sinon uniquement joueur)
    this.planetsPullEachOther = options.planetsPullEachOther || false;

    // Planètes enregistrées dans le système
    this.planets = new Map();

    // Objets affectés par la gravité (vaisseau, projectiles, etc.)
    this.affectedObjects = new Map();

    // Vecteur temporaire pour éviter d'allouer à chaque calcul
    this._tempVec3 = new THREE.Vector3();

    // Debugger la gravité (lignes/flèches de force)
    this.debugMode = options.debugMode || false;
    this.debugObjects = [];
    this.debugScene = null;
  }

  /**
   * Ajoute une planète au système de gravité
   * @param {string} planetId - Identifiant unique de la planète
   * @param {Object} planetData - Données de la planète
   */
  addPlanet(planetId, planetData) {
    if (!planetData.position || !planetData.mass) {
      console.warn(`Données insuffisantes pour ajouter la planète ${planetId} au système de gravité`);
      return;
    }

    this.planets.set(planetId, {
      id: planetId,
      position: planetData.position.clone(),
      mass: planetData.mass,
      radius: planetData.radius || 100,
      // Facteur gravitationnel spécifique à cette planète
      gravityFactor: planetData.gravityFactor || 1.0,
      // Vélocité actuelle de la planète (si elle est mobile)
      velocity: planetData.velocity ? planetData.velocity.clone() : new THREE.Vector3(),
      // Type de planète (pour déterminer comportement spécifique)
      type: planetData.type || 'standard',
      // Rayon d'influence spécifique (peut être différent de maxGravityDistance)
      influenceRadius: planetData.influenceRadius || this.maxGravityDistance,
      // Forces externes qui agissent sur la planète
      externalForces: [],
      // Référence à l'objet Three.js pour mettre à jour sa position
      object: planetData.object || null
    });

    // Si on est en mode debug, créer visualisation de la sphère d'influence
    if (this.debugMode && this.debugScene) {
      this.createDebugInfluenceSphere(planetId);
    }
  }

  /**
   * Crée une sphère de debug pour visualiser la zone d'influence
   * @param {string} planetId - Identifiant de la planète
   */
  createDebugInfluenceSphere(planetId) {
    const planet = this.planets.get(planetId);

    if (!planet) return;

    // Créer une sphère wireframe pour visualiser la zone d'influence
    const geometry = new THREE.SphereGeometry(planet.influenceRadius, 16, 16);
    const material = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.1
    });

    const debugSphere = new THREE.Mesh(geometry, material);
    debugSphere.position.copy(planet.position);
    debugSphere.name = `debug_influence_${planetId}`;

    this.debugScene.add(debugSphere);
    this.debugObjects.push(debugSphere);
  }

  /**
   * Met à jour la position d'une planète dans le système
   * @param {string} planetId - Identifiant de la planète
   * @param {THREE.Vector3} position - Nouvelle position
   */
  updatePlanetPosition(planetId, position) {
    const planet = this.planets.get(planetId);

    if (planet) {
      planet.position.copy(position);

      // Mettre à jour la sphère de debug si elle existe
      if (this.debugMode && this.debugScene) {
        const debugSphere = this.debugScene.getObjectByName(`debug_influence_${planetId}`);
        if (debugSphere) {
          debugSphere.position.copy(position);
        }
      }
    }
  }

  /**
   * Ajoute un objet affecté par la gravité (vaisseau, astéroïde, etc.)
   * @param {string} objectId - Identifiant unique de l'objet
   * @param {Object} objectData - Données de l'objet
   */
  addAffectedObject(objectId, objectData) {
    if (!objectData.position || !objectData.mass) {
      console.warn(`Données insuffisantes pour ajouter l'objet ${objectId} au système de gravité`);
      return;
    }

    this.affectedObjects.set(objectId, {
      id: objectId,
      position: objectData.position.clone(),
      mass: objectData.mass,
      // Vélocité actuelle de l'objet
      velocity: objectData.velocity ? objectData.velocity.clone() : new THREE.Vector3(),
      // Force actuellement appliquée à l'objet
      force: new THREE.Vector3(),
      // L'objet est-il affecté par la gravité?
      affectedByGravity: objectData.affectedByGravity !== undefined ?
                        objectData.affectedByGravity : true,
      // Facteur d'influence de la gravité sur cet objet (1.0 = normal)
      gravityFactor: objectData.gravityFactor || 1.0,
      // Si l'objet est en "orbite" autour d'une planète
      orbiting: null,
      // Si l'objet est "capturé" par une planète (dans sa sphère d'influence)
      captured: false,
      // Référence à l'objet Three.js pour mettre à jour sa position
      object: objectData.object || null,
      // Référence à une fonction de rappel quand l'objet entre dans une zone d'influence
      onEnterInfluence: objectData.onEnterInfluence || null,
      // Référence à une fonction de rappel quand l'objet quitte une zone d'influence
      onExitInfluence: objectData.onExitInfluence || null,
      // Référence à une fonction de rappel pour les mises à jour
      onUpdate: objectData.onUpdate || null,
      // Booléen indiquant si nous sommes actuellement dans la zone d'influence d'une planète
      isInInfluenceZone: false,
      // ID de la planète dominante (celle qui exerce la plus grande force)
      dominantPlanetId: null
    });
  }

  /**
   * Met à jour un objet affecté par la gravité
   * @param {string} objectId - Identifiant de l'objet
   * @param {Object} updateData - Données à mettre à jour
   */
  updateAffectedObject(objectId, updateData) {
    const object = this.affectedObjects.get(objectId);

    if (!object) {
      return;
    }

    // Mettre à jour les propriétés fournies
    if (updateData.position) {
      object.position.copy(updateData.position);
    }

    if (updateData.velocity) {
      object.velocity.copy(updateData.velocity);
    }

    if (updateData.mass !== undefined) {
      object.mass = updateData.mass;
    }

    if (updateData.affectedByGravity !== undefined) {
      object.affectedByGravity = updateData.affectedByGravity;
    }

    if (updateData.gravityFactor !== undefined) {
      object.gravityFactor = updateData.gravityFactor;
    }
  }

  /**
   * Active/désactive la gravité pour un objet
   * @param {string} objectId - Identifiant de l'objet
   * @param {boolean} affected - L'objet est-il affecté?
   */
  setObjectAffectedByGravity(objectId, affected) {
    const object = this.affectedObjects.get(objectId);

    if (object) {
      object.affectedByGravity = affected;

      // Si on désactive la gravité, réinitialiser les états liés
      if (!affected) {
        object.orbiting = null;
        object.captured = false;
        object.force.set(0, 0, 0);
        object.isInInfluenceZone = false;
        object.dominantPlanetId = null;
      }
    }
  }

  /**
   * Applique un "boost" à un objet pour échapper à la gravité
   * @param {string} objectId - Identifiant de l'objet
   * @param {THREE.Vector3} direction - Direction du boost
   * @param {number} force - Force du boost
   */
  applyBoost(objectId, direction, force) {
    const object = this.affectedObjects.get(objectId);

    if (!object) {
      return;
    }

    // Normaliser la direction
    const normalizedDirection = direction.clone().normalize();

    // Appliquer l'impulsion à la vélocité
    object.velocity.add(
      normalizedDirection.multiplyScalar(force / object.mass)
    );

    // Réinitialiser l'état "capturé" si la force est suffisante
    // (permettre à l'objet d'échapper à la gravité)
    if (object.captured && force > 10.0) {
      object.captured = false;
      object.orbiting = null;
    }
  }

  /**
   * Calcule la force gravitationnelle entre deux objets
   * @param {Object} obj1 - Premier objet
   * @param {Object} obj2 - Second objet
   * @param {THREE.Vector3} output - Vecteur de sortie pour la force
   * @returns {number} - Magnitude de la force
   */
  calculateGravitationalForce(obj1, obj2, output) {
    // Direction de la force (de obj1 vers obj2)
    output.copy(obj2.position).sub(obj1.position);

    // Distance entre les objets
    const distanceSquared = output.lengthSq();
    const distance = Math.sqrt(distanceSquared);

    // Si trop proche ou trop loin, ne pas appliquer de force
    if (distance < 1.0 ||
        distance < this.minGravityDistance ||
        distance > this.maxGravityDistance) {
      output.set(0, 0, 0);
      return 0;
    }

    // Normaliser la direction
    output.normalize();

    // Calculer la magnitude de la force : G * (m1 * m2) / r²
    let forceMagnitude = this.G * (obj1.mass * obj2.mass) / distanceSquared;

    // Appliquer les facteurs d'échelle
    forceMagnitude *= this.forceScale;

    // Appliquer les facteurs spécifiques aux objets
    if (obj1.gravityFactor) {
      forceMagnitude *= obj1.gravityFactor;
    }

    if (obj2.gravityFactor) {
      forceMagnitude *= obj2.gravityFactor;
    }

    // Limiter la force entre min et max
    forceMagnitude = Math.max(this.minGravityForce,
                             Math.min(this.maxGravityForce, forceMagnitude));

    // Appliquer la magnitude à la direction
    output.multiplyScalar(forceMagnitude);

    return forceMagnitude;
  }

  /**
   * Vérifie si un objet est dans la zone d'influence d'une planète
   * @param {Object} object - Objet à vérifier
   * @param {Object} planet - Planète à vérifier
   * @returns {boolean} - True si dans la zone d'influence
   */
  isInInfluenceZone(object, planet) {
    const distance = object.position.distanceTo(planet.position);
    return distance <= planet.influenceRadius;
  }

  /**
   * Détermine quelle planète a l'influence dominante sur un objet
   * @param {Object} object - Objet affecté
   * @returns {string|null} - ID de la planète dominante, null si aucune
   */
  determineDominantPlanet(object) {
    let maxForce = 0;
    let dominantPlanetId = null;

    // Vecteur temporaire pour les calculs de force
    const forceVector = new THREE.Vector3();

    for (const [planetId, planet] of this.planets.entries()) {
      // Calculer la force entre l'objet et cette planète
      const forceMagnitude = this.calculateGravitationalForce(
        object, planet, forceVector
      );

      // Si c'est la force la plus importante jusqu'à présent, la mémoriser
      if (forceMagnitude > maxForce) {
        maxForce = forceMagnitude;
        dominantPlanetId = planetId;
      }
    }

    return dominantPlanetId;
  }

  /**
   * Met à jour les forces gravitationnelles pour tous les objets
   * @param {number} deltaTime - Temps écoulé depuis la dernière mise à jour
   */
  update(deltaTime) {
    // Lissage temporel pour éviter les calculs erratiques
    const dt = Math.min(deltaTime, 0.1);

    // Si les planètes s'attirent entre elles
    if (this.planetsPullEachOther) {
      this.updatePlanetInteractions(dt);
    }

    // Mettre à jour chaque objet affecté
    for (const [objectId, object] of this.affectedObjects.entries()) {
      // Ignorer si l'objet n'est pas affecté par la gravité
      if (!object.affectedByGravity) {
        continue;
      }

      // Réinitialiser la force totale
      object.force.set(0, 0, 0);

      // Vecteur temporaire pour additionner les forces
      const forceVector = this._tempVec3;

      // Vérifier quelle planète a l'influence dominante
      const previousDominantPlanet = object.dominantPlanetId;
      object.dominantPlanetId = this.determineDominantPlanet(object);

      // Influence de chaque planète
      let inAnyInfluenceZone = false;

      // Pour chaque planète
      for (const [planetId, planet] of this.planets.entries()) {
        // Calculer la force gravitationnelle
        const forceMagnitude = this.calculateGravitationalForce(
          object, planet, forceVector
        );

        // Si force négligeable, passer à la planète suivante
        if (forceMagnitude <= this.minGravityForce) {
          continue;
        }

        // Ajouter cette force à la force totale
        object.force.add(forceVector);

        // Vérifier si l'objet est dans la zone d'influence
        const inInfluence = this.isInInfluenceZone(object, planet);

        if (inInfluence) {
          inAnyInfluenceZone = true;

          // Si c'est la première fois qu'on entre dans cette zone
          if (!object.isInInfluenceZone && object.onEnterInfluence) {
            object.onEnterInfluence({
              objectId,
              planetId,
              position: object.position,
              velocity: object.velocity,
              force: forceVector.clone()
            });
          }

          // Si cette planète est la nouvelle dominante (transition)
          if (planetId === object.dominantPlanetId &&
              previousDominantPlanet !== object.dominantPlanetId &&
              object.onUpdate) {

            object.onUpdate({
              type: 'dominant_change',
              objectId,
              planetId,
              position: object.position,
              velocity: object.velocity,
              force: forceVector.clone()
            });
          }
        }
      }

      // Mettre à jour le statut d'influence
      if (object.isInInfluenceZone !== inAnyInfluenceZone) {
        object.isInInfluenceZone = inAnyInfluenceZone;

        // Si on sort de toute zone d'influence
        if (!inAnyInfluenceZone && object.onExitInfluence) {
          object.onExitInfluence({
            objectId,
            position: object.position,
            velocity: object.velocity
          });
        }
      }

      // Appliquer la force totale pour mettre à jour la vélocité
      // F = m * a => a = F / m
      const acceleration = object.force.clone().divideScalar(object.mass);

      // v = v₀ + a * dt
      object.velocity.add(acceleration.multiplyScalar(dt));

      // Mettre à jour la position : p = p₀ + v * dt
      object.position.add(object.velocity.clone().multiplyScalar(dt));

      // Si un objet Three.js est associé, mettre à jour sa position
      if (object.object) {
        object.object.position.copy(object.position);
      }

      // Appeler la fonction de mise à jour si définie
      if (object.onUpdate) {
        object.onUpdate({
          type: 'position_update',
          objectId,
          position: object.position,
          velocity: object.velocity,
          force: object.force,
          dominantPlanetId: object.dominantPlanetId,
          isInInfluenceZone: object.isInInfluenceZone
        });
      }
    }

    // Mettre à jour les visualisations de debug
    if (this.debugMode) {
      this.updateDebugVisuals();
    }
  }

  /**
   * Met à jour les interactions entre planètes
   * @param {number} dt - Delta time
   */
  updatePlanetInteractions(dt) {
    // Stocker toutes les forces par planète
    const planetForces = new Map();

    // Initialiser les forces à zéro pour chaque planète
    for (const [planetId, planet] of this.planets.entries()) {
      planetForces.set(planetId, new THREE.Vector3());
    }

    // Calculer les forces entre chaque paire de planètes
    for (const [id1, planet1] of this.planets.entries()) {
      for (const [id2, planet2] of this.planets.entries()) {
        // Ne pas calculer la force d'une planète sur elle-même
        if (id1 === id2) {
          continue;
        }

        // Calculer la force de planet2 sur planet1
        const force = new THREE.Vector3();
        const forceMagnitude = this.calculateGravitationalForce(
          planet1, planet2, force
        );

        if (forceMagnitude > this.minGravityForce) {
          // Ajouter cette force à la force totale sur planet1
          planetForces.get(id1).add(force);
        }
      }
    }

    // Appliquer les forces pour mettre à jour les vélocités et positions
    for (const [planetId, planet] of this.planets.entries()) {
      const force = planetForces.get(planetId);

      // Ignorer les forces négligeables
      if (force.lengthSq() <= this.minGravityForce * this.minGravityForce) {
        continue;
      }

      // Calculer l'accélération : a = F / m
      const acceleration = force.clone().divideScalar(planet.mass);

      // Mettre à jour la vélocité : v = v₀ + a * dt
      planet.velocity.add(acceleration.multiplyScalar(dt));

      // Mettre à jour la position : p = p₀ + v * dt
      planet.position.add(planet.velocity.clone().multiplyScalar(dt));

      // Si un objet Three.js est associé, mettre à jour sa position
      if (planet.object) {
        planet.object.position.copy(planet.position);
      }

      // Mettre à jour la sphère de debug si elle existe
      if (this.debugMode && this.debugScene) {
        const debugSphere = this.debugScene.getObjectByName(`debug_influence_${planetId}`);
        if (debugSphere) {
          debugSphere.position.copy(planet.position);
        }
      }
    }
  }

  /**
   * Met à jour les visualisations de debug
   */
  updateDebugVisuals() {
    // Nettoyer les lignes de forces précédentes
    this.cleanupDebugForceLines();

    // Créer les nouvelles lignes de forces pour chaque objet affecté
    for (const [objectId, object] of this.affectedObjects.entries()) {
      // Ignorer si l'objet n'est pas affecté par la gravité
      if (!object.affectedByGravity) {
        continue;
      }

      // Créer une ligne pour représenter la force gravitationnelle
      const forceLine = this.createDebugForceLine(
        object.position,
        object.force
      );

      if (forceLine) {
        this.debugScene.add(forceLine);
        this.debugObjects.push(forceLine);
      }
    }
  }

  /**
   * Nettoie les lignes de forces de debug
   */
  cleanupDebugForceLines() {
    // Filtrer et supprimer les lignes de forces
    const linesToRemove = this.debugObjects.filter(obj =>
      obj.name && obj.name.startsWith('debug_force_line'));

    for (const line of linesToRemove) {
      this.debugScene.remove(line);
      // Si la géométrie existe, la nettoyer
      if (line.geometry) {
        line.geometry.dispose();
      }
      // Si le matériau existe, le nettoyer
      if (line.material) {
        line.material.dispose();
      }
    }

    // Mettre à jour la liste des objets de debug
    this.debugObjects = this.debugObjects.filter(obj =>
      !(obj.name && obj.name.startsWith('debug_force_line')));
  }

  /**
   * Crée une ligne de debug pour visualiser une force
   * @param {THREE.Vector3} start - Point de départ de la ligne
   * @param {THREE.Vector3} force - Vecteur de force à visualiser
   * @returns {THREE.Object3D} - Objet représentant la ligne de force
   */
  createDebugForceLine(start, force) {
    // Si la force est négligeable, ne pas créer de ligne
    if (force.lengthSq() <= this.minGravityForce * this.minGravityForce) {
      return null;
    }

    // Facteur d'échelle pour la visualisation (force → longueur de ligne)
    const scaleFactor = 500.0;

    // Créer le vecteur de fin (start + force*scale)
    const end = start.clone().add(force.clone().multiplyScalar(scaleFactor));

    // Créer la géométrie de la ligne
    const geometry = new THREE.BufferGeometry().setFromPoints([
      start,
      end
    ]);

    // Créer le matériau de la ligne
    const material = new THREE.LineBasicMaterial({
      color: 0xff0000,  // Rouge pour les forces
      linewidth: 2
    });

    // Créer la ligne
    const line = new THREE.Line(geometry, material);
    line.name = `debug_force_line_${Date.now()}`;

    return line;
  }

  /**
   * Active ou désactive le mode debug
   * @param {boolean} enabled - Activer le mode debug?
   * @param {THREE.Scene} scene - Scène pour ajouter les objets de debug
   */
  setDebugMode(enabled, scene = null) {
    this.debugMode = enabled;

    if (scene) {
      this.debugScene = scene;
    }

    // Si on désactive le mode debug, nettoyer les objets
    if (!enabled && this.debugObjects.length > 0) {
      for (const obj of this.debugObjects) {
        if (obj.parent) {
          obj.parent.remove(obj);
        }
        // Nettoyer les ressources
        if (obj.geometry) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          obj.material.dispose();
        }
      }

      this.debugObjects = [];
    }
    // Si on active le mode debug, créer les visualisations
    else if (enabled && this.debugScene) {
      // Créer les sphères d'influence pour chaque planète
      for (const planetId of this.planets.keys()) {
        this.createDebugInfluenceSphere(planetId);
      }
    }
  }

  /**
   * Supprime une planète du système
   * @param {string} planetId - Identifiant de la planète
   */
  removePlanet(planetId) {
    // Supprimer les objets de debug associés
    if (this.debugMode && this.debugScene) {
      const debugSphere = this.debugScene.getObjectByName(`debug_influence_${planetId}`);
      if (debugSphere) {
        this.debugScene.remove(debugSphere);
        if (debugSphere.geometry) {
          debugSphere.geometry.dispose();
        }
        if (debugSphere.material) {
          debugSphere.material.dispose();
        }
        this.debugObjects = this.debugObjects.filter(obj => obj !== debugSphere);
      }
    }

    // Supprimer la planète du système
    this.planets.delete(planetId);
  }

  /**
   * Supprime un objet affecté du système
   * @param {string} objectId - Identifiant de l'objet
   */
  removeAffectedObject(objectId) {
    this.affectedObjects.delete(objectId);
  }

  /**
   * Nettoie toutes les ressources
   */
  dispose() {
    // Nettoyer tous les objets de debug
    if (this.debugMode && this.debugObjects.length > 0) {
      for (const obj of this.debugObjects) {
        if (obj.parent) {
          obj.parent.remove(obj);
        }
        // Nettoyer les ressources
        if (obj.geometry) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          obj.material.dispose();
        }
      }

      this.debugObjects = [];
    }

    // Vider les collections
    this.planets.clear();
    this.affectedObjects.clear();
  }
}

/**
 * Crée une instance du système de gravité
 * @param {Object} options - Options de configuration
 * @returns {PlanetGravity} - Instance du système
 */
export function createPlanetGravity(options = {}) {
  return new PlanetGravity(options);
}
