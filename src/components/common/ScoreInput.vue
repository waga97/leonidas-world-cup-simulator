<script setup lang="ts">
/**
 * ScoreInput — number inputs for entering match scores.
 *
 * Layout: [HomeTeamBadge] [home-score] – [away-score] [AwayTeamBadge]
 *
 * For knockout matches, an additional extra-time / penalty section
 * appears below when the 90-minute score is level.
 */

import { ref, watch, computed } from 'vue'
import TeamBadge from '@/components/common/TeamBadge.vue'

const props = withDefaults(
  defineProps<{
    matchId: number
    homeTeamId: string
    awayTeamId: string
    isKnockout?: boolean
  }>(),
  {
    isKnockout: false,
  },
)

const emit = defineEmits<{
  'update:score': [payload: {
    home: number
    away: number
    extraTime?: { home: number; away: number }
    penalties?: { home: number; away: number }
  }]
}>()

/* ── Local score state ──────────────────────────── */

const homeScore = ref<number | null>(null)
const awayScore = ref<number | null>(null)

const etHomeScore = ref<number | null>(null)
const etAwayScore = ref<number | null>(null)

const penHomeScore = ref<number | null>(null)
const penAwayScore = ref<number | null>(null)

/* ── Knockout: show extra-time section when scores level ─── */

const isLevel = computed(() => {
  if (homeScore.value === null || awayScore.value === null) return false
  return homeScore.value === awayScore.value
})

const isLevelAfterET = computed(() => {
  if (!isLevel.value) return false
  if (etHomeScore.value === null || etAwayScore.value === null) return false
  return etHomeScore.value === etAwayScore.value
})

const showExtraTime = computed(() => props.isKnockout && isLevel.value)
const showPenalties = computed(() => props.isKnockout && isLevelAfterET.value)

/* ── Debounced emit ─────────────────────────────── */

let debounceTimer: ReturnType<typeof setTimeout> | null = null

function emitScore() {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    if (homeScore.value === null || awayScore.value === null) return

    const payload: {
      home: number
      away: number
      extraTime?: { home: number; away: number }
      penalties?: { home: number; away: number }
    } = {
      home: homeScore.value,
      away: awayScore.value,
    }

    if (showExtraTime.value && etHomeScore.value !== null && etAwayScore.value !== null) {
      payload.extraTime = { home: etHomeScore.value, away: etAwayScore.value }
    }

    if (showPenalties.value && penHomeScore.value !== null && penAwayScore.value !== null) {
      payload.penalties = { home: penHomeScore.value, away: penAwayScore.value }
    }

    emit('update:score', payload)
  }, 300)
}

watch([homeScore, awayScore, etHomeScore, etAwayScore, penHomeScore, penAwayScore], emitScore)

/* ── Clamp helper ───────────────────────────────── */

function clamp(value: number | null, min: number, max: number): number | null {
  if (value === null) return null
  return Math.max(min, Math.min(max, value))
}

function onInput(field: 'home' | 'away' | 'etHome' | 'etAway' | 'penHome' | 'penAway', event: Event) {
  const target = event.target as HTMLInputElement
  const raw = target.value === '' ? null : parseInt(target.value, 10)
  const clamped = raw !== null && !isNaN(raw) ? clamp(raw, 0, 20) : null

  switch (field) {
    case 'home': homeScore.value = clamped; break
    case 'away': awayScore.value = clamped; break
    case 'etHome': etHomeScore.value = clamped; break
    case 'etAway': etAwayScore.value = clamped; break
    case 'penHome': penHomeScore.value = clamped; break
    case 'penAway': penAwayScore.value = clamped; break
  }
}
</script>

<template>
  <div class="score-input">
    <!-- Main 90-min score row -->
    <div class="score-input__row">
      <TeamBadge :team-id="homeTeamId" size="md" variant="short" />

      <div class="score-input__fields">
        <input
          type="number"
          class="score-input__number"
          :value="homeScore"
          min="0"
          max="20"
          step="1"
          placeholder="-"
          aria-label="Home score"
          @input="onInput('home', $event)"
        />
        <span class="score-input__separator">&ndash;</span>
        <input
          type="number"
          class="score-input__number"
          :value="awayScore"
          min="0"
          max="20"
          step="1"
          placeholder="-"
          aria-label="Away score"
          @input="onInput('away', $event)"
        />
      </div>

      <TeamBadge :team-id="awayTeamId" size="md" variant="short" />
    </div>

    <!-- Extra time (knockout only, scores level) -->
    <div v-if="showExtraTime" class="score-input__extra">
      <span class="score-input__extra-label">AET</span>
      <div class="score-input__fields score-input__fields--small">
        <input
          type="number"
          class="score-input__number score-input__number--small"
          :value="etHomeScore"
          min="0"
          max="20"
          step="1"
          placeholder="-"
          aria-label="Home extra time score"
          @input="onInput('etHome', $event)"
        />
        <span class="score-input__separator score-input__separator--small">&ndash;</span>
        <input
          type="number"
          class="score-input__number score-input__number--small"
          :value="etAwayScore"
          min="0"
          max="20"
          step="1"
          placeholder="-"
          aria-label="Away extra time score"
          @input="onInput('etAway', $event)"
        />
      </div>
    </div>

    <!-- Penalties (knockout only, scores level after ET) -->
    <div v-if="showPenalties" class="score-input__extra">
      <span class="score-input__extra-label">PEN</span>
      <div class="score-input__fields score-input__fields--small">
        <input
          type="number"
          class="score-input__number score-input__number--small"
          :value="penHomeScore"
          min="0"
          max="20"
          step="1"
          placeholder="-"
          aria-label="Home penalty score"
          @input="onInput('penHome', $event)"
        />
        <span class="score-input__separator score-input__separator--small">&ndash;</span>
        <input
          type="number"
          class="score-input__number score-input__number--small"
          :value="penAwayScore"
          min="0"
          max="20"
          step="1"
          placeholder="-"
          aria-label="Away penalty score"
          @input="onInput('penAway', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.score-input {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
}

.score-input__row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}

.score-input__fields {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}

.score-input__number {
  width: 40px;
  height: 40px;
  background: var(--bg);
  border: none;
  border-bottom: 2px solid var(--vermillion);
  color: var(--white);
  font-family: var(--font-display);
  font-size: 24px;
  text-align: center;
  line-height: 1;
  -moz-appearance: textfield;
  appearance: textfield;
  transition: border-color var(--duration-fast) var(--ease-out);
}

.score-input__number::-webkit-outer-spin-button,
.score-input__number::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.score-input__number::placeholder {
  color: var(--white-dim);
}

.score-input__number:focus {
  outline: none;
  border-bottom-color: var(--white);
}

.score-input__separator {
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--white-dim);
  user-select: none;
}

/* ── Extra time / Penalties ──────────────────────── */

.score-input__extra {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  animation: fadeSlideUp var(--duration-normal) var(--ease-out) both;
}

.score-input__extra-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--white-dim);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  width: 32px;
  text-align: right;
}

.score-input__fields--small {
  gap: var(--sp-1);
}

.score-input__number--small {
  width: 32px;
  height: 32px;
  font-size: 18px;
  border-bottom-width: 1px;
}

.score-input__separator--small {
  font-size: 12px;
}
</style>
