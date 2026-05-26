<script setup lang="ts">
/**
 * TimezoneSelector — compact dropdown for choosing display timezone.
 *
 * Uses the shared useTimezone composable for state and options.
 * Styled as a minimal select with vermillion bottom border.
 */

import { useTimezone } from '@/composables/useTimezone'

const { selectedTimezone, setTimezone, timezoneOptions } = useTimezone()

function onChange(event: Event) {
  const target = event.target as HTMLSelectElement
  setTimezone(target.value)
}
</script>

<template>
  <div class="tz-selector">
    <select
      class="tz-selector__select"
      :value="selectedTimezone"
      aria-label="Select timezone"
      @change="onChange"
    >
      <option
        v-for="option in timezoneOptions"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.tz-selector {
  position: relative;
}

.tz-selector__select {
  appearance: none;
  -webkit-appearance: none;
  background: var(--bg);
  border: none;
  border-bottom: 1px solid var(--vermillion);
  color: var(--white);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  padding: var(--sp-1) var(--sp-6) var(--sp-1) var(--sp-2);
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out);

  /* Custom dropdown arrow */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='rgba(255,255,255,0.35)'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}

.tz-selector__select:hover {
  border-bottom-color: var(--white);
}

.tz-selector__select:focus {
  outline: none;
  border-bottom-color: var(--vermillion);
}

.tz-selector__select option {
  background: var(--surface);
  color: var(--white);
  font-family: var(--font-mono);
  font-size: 11px;
}
</style>
