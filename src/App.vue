<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppNav from '@/components/common/AppNav.vue'
import PitchBackground from '@/components/common/PitchBackground.vue'

const route = useRoute()

const isHome = () => route.name === 'home'
</script>

<template>
  <div class="app-shell">
    <PitchBackground />
    <AppNav />
    <main class="app-main" :class="{ 'app-main--home': isHome() }">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  position: relative;
}

.app-main {
  padding-top: 56px; /* nav height */
  position: relative;
  z-index: var(--z-base);
}

.app-main--home {
  padding-top: 0; /* home has its own full-bleed hero */
}

/* Page transition */
.page-enter-active {
  animation: pageIn var(--duration-normal) var(--ease-out);
}

.page-leave-active {
  animation: pageOut var(--duration-fast) ease-in;
}

@keyframes pageIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pageOut {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-4px);
  }
}
</style>
