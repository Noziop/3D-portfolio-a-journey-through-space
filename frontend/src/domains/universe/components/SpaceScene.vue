<template>
  <div class="space-scene">
    <canvas ref="canvas"></canvas>
  </div>
</template>

<script>
import { onMounted, ref, onBeforeUnmount } from 'vue';
import * as THREE from 'three';
import { initThree } from '@plugins/three';
// Importations depuis les nouveaux domaines avec les alias
import { StarField } from '@rendering';
import { NavigationService, Autopilot } from '@navigation';
import { PhysicsWorld, GravitySystem } from '@physics';
import { PhysicsConfig } from '@/config';
import { Spaceship } from '@spaceship';
import { UIController } from '@ui';
import { PageDialog } from '@ui/components/PageDialog';
import { PAGES } from '@/content';
import { Device } from '@/config/device';
import { UniverseController } from '@universe';
import { CameraController } from '@rendering';
// Import de la configuration depuis le domaine Universe

export default {
  name: 'SpaceScene',
  setup() {
    const canvas = ref(null);

    // Services et contrôleurs
    let scene, camera, renderer;
    let physicsWorld, navigationService, cameraController, gravitySystem;
    let uiController, universeController;
    let spaceship, stars, clock;

    // Pilote automatique. Après l'arrivée, le vaisseau reste en vol stationnaire
    // (sans gravité) jusqu'à la première commande du joueur.
    const autopilot = new Autopilot();
    let hovering = false;

    // Atterrissage : descente, lecture de la page, puis retour au point de départ
    let pageDialog;
    let landing = null; // { body, returnPoint }
    let flightKind = null; // 'travel', 'land' ou 'takeoff'

    const travelTo = (body) => {
      const shipBody = spaceship?.getBody();
      if (!shipBody) return;
      autopilot.start(body, universeController.solarSystem.planets, shipBody.position, shipBody.quaternion);
      flightKind = 'travel';
      landing = null;
      hovering = false;
      gravitySystem.reset();
      universeController.menu.setStatus(Device.touch
        ? `En route vers ${body.name}…`
        : `En route vers ${body.name} — Échap pour reprendre les commandes`);
    };

    const releaseControls = () => {
      if (!autopilot.active && !hovering) return;
      autopilot.cancel();
      hovering = false;
      landing = null;
      cameraController.endIntensiveManeuver();
      universeController.menu.setStatus('');
    };

    // Astre à rubrique assez proche pour qu'on propose de s'y poser
    const landableBody = (position) => universeController.solarSystem.planets.find((body) =>
      body.page && body.position.distanceTo(position) - body.size <= Math.max(body.size * 3.2, 80));

    const land = () => {
      const shipBody = spaceship?.getBody();
      const body = universeController?.menu.landable;
      if (!shipBody || !body || autopilot.active) return;
      landing = { body, returnPoint: new THREE.Vector3().copy(shipBody.position) };
      flightKind = 'land';
      hovering = false;
      gravitySystem.reset();
      autopilot.glide(body, shipBody.position, autopilot.surfacePoint(body, shipBody.position), shipBody.quaternion);
      universeController.menu.setStatus(`Atterrissage sur ${body.name}…`);
    };

    const takeOff = () => {
      const shipBody = spaceship?.getBody();
      if (!shipBody || !landing) return;
      flightKind = 'takeoff';
      autopilot.glide(landing.body, shipBody.position, landing.returnPoint, shipBody.quaternion);
      universeController.menu.setStatus('');
    };

    // Toucher ou cliquer un astre y conduit (un glissement ne compte pas)
    const raycaster = new THREE.Raycaster();
    let pressed = null;

    const handlePointerDown = (event) => {
      pressed = { x: event.clientX, y: event.clientY };
    };

    const handlePointerUp = (event) => {
      const start = pressed;
      pressed = null;
      if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) return;
      const bodies = universeController?.solarSystem?.planets;
      if (!bodies) return;
      raycaster.setFromCamera(new THREE.Vector2(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1
      ), camera);
      const [hit] = raycaster.intersectObjects(bodies.map((body) => body.mesh), false);
      if (hit) travelTo(bodies.find((body) => body.mesh === hit.object));
    };

    const onArrival = (body) => {
      if (flightKind === 'land') {
        universeController.menu.setStatus('');
        pageDialog.open(body, PAGES[body.page]);
        return;
      }
      hovering = true;
      cameraController.endIntensiveManeuver();
      landing = null;
      universeController.menu.setStatus(
        body.section ? `${body.name} · ${body.section}` : body.name
      );
    };

    const updateShip = (delta) => {
      const shipBody = spaceship?.getBody();
      if (!shipBody || !navigationService) return;

      // Page ouverte : le vaisseau reste posé
      if (pageDialog.isOpen) {
        universeController.menu.setLanding(null);
        return;
      }
      universeController.menu.setLanding(autopilot.active ? null : landableBody(shipBody.position) ?? null);

      if (Object.values(navigationService.keys).some(Boolean)) releaseControls();

      if (autopilot.active) {
        const destination = autopilot.destination;
        cameraController.notifyIntensiveManeuver(); // la caméra ne doit pas décrocher
        const arrived = autopilot.update(delta, shipBody.position, shipBody.quaternion);
        shipBody.velocity.set(0, 0, 0);
        shipBody.angularVelocity.set(0, 0, 0);
        if (arrived) onArrival(destination);
        return;
      }

      navigationService.update(delta);

      // Gravité et collisions, après les commandes du joueur
      if (!hovering && !landing) {
        gravitySystem.update(shipBody.position, universeController.solarSystem.planets);
      }
    };
    let animationFrameId;

    // Manœuvres intensives : actives tant qu'au moins une de ces touches est enfoncée
    const intensiveKeys = new Set([
      'ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'ArrowDown'
    ]);
    const heldIntensiveKeys = new Set();

    const handleKeyDown = (event) => {
      // Boutons et page gèrent eux-mêmes Entrée et Échap
      if (event.target.closest?.('button, a, dialog')) return;
      if (event.code === 'Escape') releaseControls();
      if (event.code === 'Enter' || event.code === 'NumpadEnter') land();
      if (!intensiveKeys.has(event.code) || !cameraController) return;
      heldIntensiveKeys.add(event.code);
      cameraController.notifyIntensiveManeuver();
    };

    const handleKeyUp = (event) => {
      if (!heldIntensiveKeys.delete(event.code)) return;
      if (heldIntensiveKeys.size === 0) cameraController?.endIntensiveManeuver();
    };

    // Le relâchement n'est pas reçu si la fenêtre perd le focus
    const handleBlur = () => {
      heldIntensiveKeys.clear();
      cameraController?.endIntensiveManeuver();
    };

    onMounted(async () => {
      // Initialiser Three.js
      ({ scene, camera, renderer } = initThree(canvas.value));
      clock = new THREE.Clock();

      // Initialiser services et contrôleurs
      uiController = new UIController();
      pageDialog = new PageDialog(takeOff);
      physicsWorld = new PhysicsWorld();
      gravitySystem = new GravitySystem(PhysicsConfig.ship);
      cameraController = new CameraController(camera);

      // Ajouter étoiles - Utiliser les fonctions exportées par le module StarField
      stars = StarField.create(scene);

      // Initialiser l'univers
      universeController = new UniverseController(scene, camera, physicsWorld);
      await universeController.initialize(uiController);
      universeController.onSelectDestination = travelTo;
      universeController.onLand = land;

      // Créer le vaisseau et configurer la navigation
      spaceship = new Spaceship(scene, physicsWorld);
      spaceship.onReady(() => {
        navigationService = new NavigationService(spaceship);
        cameraController.setTarget(spaceship); // Définir le vaisseau comme cible de la caméra
      });

      // Ajouter les écouteurs d'événements
      window.addEventListener('resize', handleResize);
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      window.addEventListener('blur', handleBlur);
      renderer.domElement.addEventListener('pointerdown', handlePointerDown);
      renderer.domElement.addEventListener('pointerup', handlePointerUp);
      renderer.domElement.style.touchAction = 'none';

      // Démarrer la boucle d'animation
      animate();
    });

    // Gestionnaire de redimensionnement
    const handleResize = () => {
      if (!renderer) return;
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (cameraController) {
        cameraController.handleResize();
      }
    };

    // Boucle d'animation
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      // Mise à jour de tous les systèmes
      physicsWorld.update(delta);

      updateShip(delta);

      if (spaceship) {
        spaceship.update();

        // Vérifier si le vaisseau est dans les limites
        const shipPosition = spaceship.getPosition();
        if (shipPosition && universeController && universeController.checkBoundaries(shipPosition)) {
          universeController.resetPlayerPosition(spaceship);
          releaseControls();
          gravitySystem.reset();
        }
      }

      // Mise à jour de la caméra
      if (cameraController) {
        cameraController.update(delta);
      }

      // Mise à jour de l'univers
      if (universeController) {
        universeController.update(delta);
      }

      // Mise à jour des étoiles
      StarField.update(stars);

      // Rendu de la scène
      renderer.render(scene, camera);
    };

    onBeforeUnmount(() => {
      try {
        // Nettoyage des ressources
        if (universeController) universeController.dispose();
        pageDialog?.dispose();
        if (stars && scene) StarField.destroy(stars, scene);

        cancelAnimationFrame(animationFrameId);
        navigationService = null;

        // Supprimer les écouteurs d'événements
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('blur', handleBlur);
      } catch (error) {
        console.warn('Error during component cleanup:', error);
      }
    });

    return { canvas };
  }
};
</script>

<style scoped>
.space-scene {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

canvas {
  display: block;
}
</style>
