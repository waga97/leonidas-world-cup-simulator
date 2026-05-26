<script setup lang="ts">
/**
 * AppNav — fixed top navigation bar.
 *
 * Displays the "WC 26" logo mark on the left, navigation links in
 * the center, and a TimezoneSelector on the right. On mobile,
 * collapses into a hamburger that opens a slide-in drawer from the right.
 *
 * Uses RouterLink for SPA navigation. Active route detection is
 * handled by vue-router's native active class.
 */

import { ref } from 'vue'
import { useUIStore } from '@/stores/ui'
import TimezoneSelector from '@/components/common/TimezoneSelector.vue'

const ui = useUIStore()

const navLinks = [
  { label: 'Schedule', to: '/schedule' },
  { label: 'Groups', to: '/groups' },
  { label: 'Bracket', to: '/bracket' },
  { label: 'Teams', to: '/teams' },
  { label: 'Simulate', to: '/simulate' },
]

function toggleMobileNav() {
  ui.mobileNavOpen = !ui.mobileNavOpen
}

function closeMobileNav() {
  ui.mobileNavOpen = false
}
</script>

<template>
  <nav class="app-nav">
    <div class="app-nav__inner">
      <!-- Logo mark -->
      <RouterLink to="/" class="app-nav__logo" @click="closeMobileNav">
        <span class="app-nav__logo-wc">WC</span>
        <span class="app-nav__logo-year">26</span>
      </RouterLink>

      <!-- Desktop navigation links -->
      <ul class="app-nav__links">
        <li v-for="link in navLinks" :key="link.to" class="app-nav__item">
          <RouterLink
            :to="link.to"
            class="app-nav__link"
            active-class="app-nav__link--active"
          >
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>

      <!-- Right side: timezone + mobile hamburger -->
      <div class="app-nav__right">
        <TimezoneSelector class="app-nav__tz" />

        <!-- Mobile hamburger -->
        <button
          class="app-nav__hamburger"
          aria-label="Toggle navigation menu"
          :aria-expanded="ui.mobileNavOpen"
          @click="toggleMobileNav"
        >
          <span
            class="app-nav__hamburger-line"
            :class="{ 'app-nav__hamburger-line--open-top': ui.mobileNavOpen }"
          />
          <span
            class="app-nav__hamburger-line"
            :class="{ 'app-nav__hamburger-line--open-mid': ui.mobileNavOpen }"
          />
          <span
            class="app-nav__hamburger-line"
            :class="{ 'app-nav__hamburger-line--open-bot': ui.mobileNavOpen }"
          />
        </button>
      </div>
    </div>

    <!-- Film-grain noise bottom edge -->
    <div class="app-nav__grain" aria-hidden="true" />

    <!-- Mobile drawer overlay -->
    <Transition name="drawer">
      <div
        v-if="ui.mobileNavOpen"
        class="app-nav__drawer-overlay"
        @click="closeMobileNav"
      />
    </Transition>

    <!-- Mobile drawer -->
    <Transition name="slide">
      <div v-if="ui.mobileNavOpen" class="app-nav__drawer">
        <ul class="app-nav__drawer-links">
          <li v-for="link in navLinks" :key="link.to">
            <RouterLink
              :to="link.to"
              class="app-nav__drawer-link"
              active-class="app-nav__drawer-link--active"
              @click="closeMobileNav"
            >
              {{ link.label }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
/* ── Main nav bar ────────────────────────────────── */

.app-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-sticky);
  background: var(--bg);
  border-bottom: 1px solid var(--white-ghost);
}

.app-nav__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 var(--sp-12);
}

/* ── Logo ────────────────────────────────────────── */

.app-nav__logo {
  display: flex;
  align-items: baseline;
  gap: 2px;
  text-decoration: none;
  flex-shrink: 0;
}

.app-nav__logo-wc {
  font-family: var(--font-display);
  font-size: 22px;
  color: var(--white);
  line-height: 1;
  text-transform: uppercase;
}

.app-nav__logo-year {
  font-family: var(--font-display);
  font-size: 22px;
  color: var(--vermillion);
  line-height: 1;
}

/* ── Desktop links ───────────────────────────────── */

.app-nav__links {
  display: flex;
  align-items: center;
  gap: var(--sp-8);
  list-style: none;
}

.app-nav__link {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.25em;
  color: var(--white-dim);
  text-decoration: none;
  padding: var(--sp-4) 0;
  position: relative;
  transition: color var(--duration-fast) var(--ease-out);
}

.app-nav__link:hover {
  color: var(--white);
}

.app-nav__link--active {
  color: var(--vermillion);
}

.app-nav__link--active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--vermillion);
  animation: lineExtend var(--duration-normal) var(--ease-out) both;
  transform-origin: left center;
}

/* ── Right side ──────────────────────────────────── */

.app-nav__right {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  flex-shrink: 0;
}

/* ── Film-grain noise edge ───────────────────────── */

.app-nav__grain {
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--vermillion-ghost) 10%,
    transparent 15%,
    var(--vermillion-ghost) 25%,
    transparent 30%,
    var(--vermillion-ghost) 45%,
    transparent 50%,
    var(--vermillion-ghost) 60%,
    transparent 65%,
    var(--vermillion-ghost) 75%,
    transparent 80%,
    var(--vermillion-ghost) 90%,
    transparent 100%
  );
  animation: grainFlicker 4s steps(2) infinite;
  pointer-events: none;
}

@keyframes grainFlicker {
  0% { opacity: 0.6; }
  25% { opacity: 1; }
  50% { opacity: 0.4; }
  75% { opacity: 0.9; }
  100% { opacity: 0.6; }
}

/* ── Hamburger (mobile only) ─────────────────────── */

.app-nav__hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 24px;
  height: 24px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.app-nav__hamburger-line {
  display: block;
  width: 24px;
  height: 1px;
  background: var(--white);
  transition:
    transform var(--duration-normal) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
  transform-origin: center;
}

.app-nav__hamburger-line--open-top {
  transform: translateY(6px) rotate(45deg);
}

.app-nav__hamburger-line--open-mid {
  opacity: 0;
}

.app-nav__hamburger-line--open-bot {
  transform: translateY(-6px) rotate(-45deg);
}

/* ── Mobile drawer ───────────────────────────────── */

.app-nav__drawer-overlay {
  position: fixed;
  inset: 56px 0 0 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: calc(var(--z-sticky) - 1);
}

.app-nav__drawer {
  position: fixed;
  top: 56px;
  right: 0;
  bottom: 0;
  width: 260px;
  background: var(--surface);
  border-left: 1px solid var(--white-ghost);
  z-index: var(--z-sticky);
  padding: var(--sp-8) var(--sp-6);
}

.app-nav__drawer-links {
  display: flex;
  flex-direction: column;
  gap: var(--sp-6);
  list-style: none;
}

.app-nav__drawer-link {
  font-family: var(--font-mono);
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.25em;
  color: var(--white-dim);
  text-decoration: none;
  padding: var(--sp-2) 0;
  display: block;
  transition: color var(--duration-fast) var(--ease-out);
}

.app-nav__drawer-link:hover {
  color: var(--white);
}

.app-nav__drawer-link--active {
  color: var(--vermillion);
}

/* ── Transitions ─────────────────────────────────── */

.slide-enter-active {
  transition: transform var(--duration-normal) var(--ease-out);
}

.slide-leave-active {
  transition: transform var(--duration-fast) var(--ease-out);
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

.drawer-enter-active {
  transition: opacity var(--duration-normal) var(--ease-out);
}

.drawer-leave-active {
  transition: opacity var(--duration-fast) var(--ease-out);
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

/* ── Responsive: mobile ──────────────────────────── */

@media (max-width: 768px) {
  .app-nav__inner {
    padding: 0 var(--sp-4);
  }

  .app-nav__links {
    display: none;
  }

  .app-nav__hamburger {
    display: flex;
  }

  .app-nav__tz {
    display: none;
  }
}
</style>
