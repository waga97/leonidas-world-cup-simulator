<script setup lang="ts">
/**
 * PitchBackground — decorative SVG football pitch outline.
 *
 * Renders a full-viewport fixed overlay of a football pitch in
 * vermillion at very low opacity (0.06). Purely aesthetic.
 * Includes: touchlines, sidelines, center circle, center line,
 * penalty boxes, goal areas.
 */
</script>

<template>
  <div class="pitch-background" aria-hidden="true">
    <svg
      class="pitch-background__svg"
      viewBox="0 0 1050 680"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- Touchlines (outer boundary) -->
      <rect
        x="1"
        y="1"
        width="1048"
        height="678"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Center line -->
      <line
        x1="525"
        y1="1"
        x2="525"
        y2="679"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Center circle -->
      <circle
        cx="525"
        cy="340"
        r="91.5"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Center spot -->
      <circle
        cx="525"
        cy="340"
        r="3"
        fill="currentColor"
      />

      <!-- Left penalty box -->
      <rect
        x="1"
        y="178.5"
        width="165"
        height="323"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Left goal area (6-yard box) -->
      <rect
        x="1"
        y="260.5"
        width="55"
        height="159"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Left penalty spot -->
      <circle
        cx="110"
        cy="340"
        r="3"
        fill="currentColor"
      />

      <!-- Left penalty arc -->
      <path
        d="M 166 296 A 91.5 91.5 0 0 1 166 384"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Right penalty box -->
      <rect
        x="884"
        y="178.5"
        width="165"
        height="323"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Right goal area (6-yard box) -->
      <rect
        x="994"
        y="260.5"
        width="55"
        height="159"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Right penalty spot -->
      <circle
        cx="940"
        cy="340"
        r="3"
        fill="currentColor"
      />

      <!-- Right penalty arc -->
      <path
        d="M 884 296 A 91.5 91.5 0 0 0 884 384"
        stroke="currentColor"
        stroke-width="2"
      />

      <!-- Corner arcs -->
      <!-- Top-left -->
      <path
        d="M 1 10 A 10 10 0 0 0 10 1"
        stroke="currentColor"
        stroke-width="2"
      />
      <!-- Top-right -->
      <path
        d="M 1040 1 A 10 10 0 0 0 1049 10"
        stroke="currentColor"
        stroke-width="2"
      />
      <!-- Bottom-left -->
      <path
        d="M 10 679 A 10 10 0 0 0 1 670"
        stroke="currentColor"
        stroke-width="2"
      />
      <!-- Bottom-right -->
      <path
        d="M 1049 670 A 10 10 0 0 0 1040 679"
        stroke="currentColor"
        stroke-width="2"
      />
    </svg>
  </div>
</template>

<style scoped>
.pitch-background {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.06;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.pitch-background__svg {
  width: 100%;
  height: 100%;
  color: var(--vermillion);
}
</style>
