<template>
  <div class="app-container">
    <UniverseExplorer />
  </div>
</template>

<script>
import UniverseExplorer from './components/UniverseExplorer.vue'

export default {
  name: 'App',
  components: {
    UniverseExplorer
  }
}
</script>

<style>
.app-container {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  position: relative;
}
</style>
