<template>
  <button type="button" class="skip-button" @click="$emit('completed')">Passer l'intro</button>

  <!-- Tout est en place dès le départ : seules opacité et position sont animées -->
  <div class="main-content" :class="{ leaving }">
    <h1 class="name">Fassih Belmokhtar</h1>
    <hr class="divider" />
    <p class="tagline">{{ tagline }}</p>
  </div>
</template>

<script>
export default {
  name: 'SplashScreen',
  emits: ['completed'],
  data() {
    return {
      leaving: false,
      tagline: "Dès aujourd'hui, construisons ensemble, vos applications de demain."
    }
  },
  mounted() {
    // Les apparitions sont réglées en CSS ; ici, seulement la sortie
    this.timers = [
      setTimeout(() => { this.leaving = true; }, 4800),
      setTimeout(() => this.$emit('completed'), 5600)
    ];
  },
  // L'intro peut être passée en cours de route : rien ne doit continuer ensuite
  unmounted() {
    this.timers.forEach(clearTimeout);
  }
}
</script>

<style scoped>
/* Styles pour le contenu principal */
.main-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background-color: #2E2E2E; /* Gris anthracite */
  color: #F5F5F5; /* Blanc cassé */
  padding: 20px;
  text-align: center;
}

.name {
  font-size: 4rem;
  margin-bottom: 20px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #F5C6D0; /* Rose poudré */
}

.divider {
  width: 550px;
  height: 2px;
  background-color: #FF007F; /* Rose néon */
  border: none;
  margin-bottom: 20px;
}

.tagline {
  font-size: 1.5rem;
  max-width: 800px;
  line-height: 1.5;
}

/* Apparitions successives, avec une arrivée très amortie */
.name, .divider, .tagline {
  animation: rise 1.4s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.name { animation-delay: 0.2s; }
.divider {
  animation-name: expand;
  animation-delay: 0.8s;
}
.tagline {
  animation-name: reveal;
  animation-duration: 2s;
  animation-delay: 1.3s;
  animation-timing-function: cubic-bezier(0.33, 0, 0.2, 1);
}

@keyframes rise {
  from { opacity: 0; transform: translateY(24px); }
}
@keyframes expand {
  from { opacity: 0; transform: scaleX(0); }
}
@keyframes reveal {
  from { opacity: 0; transform: translateY(12px); filter: blur(6px); }
}

/* Fondu de sortie avant le système solaire */
.main-content > * {
  transition: opacity 0.8s ease;
}
.leaving > * {
  opacity: 0;
}
.leaving > .name,
.leaving > .divider,
.leaving > .tagline {
  animation: none;
}

@media (prefers-reduced-motion: reduce) {
  .name, .divider, .tagline { animation-name: appear; }
}
@keyframes appear {
  from { opacity: 0; }
}

.skip-button {
  position: fixed;
  right: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom));
  z-index: 10000;
  padding: 10px 18px;
  color: #fff;
  background: rgba(0, 0, 0, .6);
  border: 1px solid rgba(255, 255, 255, .5);
  border-radius: 999px;
  cursor: pointer;
}

@media (max-width: 600px) {
  .name { font-size: 2.2rem; text-align: center; }
  .divider { max-width: 80vw; }
  .tagline { font-size: 1.1rem; padding: 0 20px; text-align: center; }
}
</style>
