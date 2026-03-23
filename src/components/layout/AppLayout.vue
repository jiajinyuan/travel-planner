<script setup>
import AppSidebar from './AppSidebar.vue';
</script>

<template>
  <div class="app-layout">
    <AppSidebar />
    <main class="layout-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.layout-main {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
</style>
