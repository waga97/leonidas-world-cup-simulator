<script setup lang="ts">
/**
 * MatchCard — vertical card displaying a single match.
 *
 * Shows stage label, team badges with scores (or score inputs if
 * no result yet), and a meta line with date/time/venue info.
 * Winner's score is rendered in vermillion; draws in white.
 */

import { computed } from 'vue'
import type { Match, MatchResult } from '@/types'
import { useTournamentStore } from '@/stores/tournament'
import { useTimezone } from '@/composables/useTimezone'
import { getTeam } from '@/data/teams'
import { VENUES } from '@/data/venues'
import { formatStage } from '@/utils/formatting'
import TeamBadge from '@/components/common/TeamBadge.vue'
import ScoreInput from '@/components/common/ScoreInput.vue'

const props = defineProps<{
  matchId: number
}>()

const store = useTournamentStore()
const { time, date } = useTimezone()

/* ── Derived match data ─────────────────────────── */

const match = computed<Match & { result?: MatchResult }>(() => {
  return store.getMatch(props.matchId)
})

const homeTeamId = computed<string | null>(() => {
  const slot = match.value.homeTeam
  return typeof slot === 'string' ? slot : null
})

const awayTeamId = computed<string | null>(() => {
  const slot = match.value.awayTeam
  return typeof slot === 'string' ? slot : null
})

const homeTeam = computed(() => {
  if (!homeTeamId.value) return null
  try { return getTeam(homeTeamId.value) } catch { return null }
})

const awayTeam = computed(() => {
  if (!awayTeamId.value) return null
  try { return getTeam(awayTeamId.value) } catch { return null }
})

const result = computed(() => match.value.result ?? null)

const hasResult = computed(() => result.value !== null)

const isKnockout = computed(() => match.value.stage !== 'group')

/* ── Stage label ────────────────────────────────── */

const stageLabel = computed(() => {
  const stage = formatStage(match.value.stage)
  if (match.value.group) {
    return `GROUP ${match.value.group}`
  }
  return stage.toUpperCase()
})

const matchLabel = computed(() => `MATCH ${match.value.id}`)

/* ── Venue info ─────────────────────────────────── */

const venue = computed(() => {
  return VENUES[match.value.venueId] ?? null
})

const venueName = computed(() => {
  if (!venue.value) return ''
  return venue.value.fifaName
})

/* ── Date / time formatting ─────────────────────── */

const formattedDate = computed(() => date(match.value.dateTimeUTC))
const formattedTime = computed(() => time(match.value.dateTimeUTC))

/* ── Score display classes ──────────────────────── */

const homeScoreClass = computed(() => {
  if (!result.value) return ''
  const { score } = result.value
  if (score.home > score.away) return 'match-card__score--winner'
  if (score.home === score.away) return ''
  return 'match-card__score--loser'
})

const awayScoreClass = computed(() => {
  if (!result.value) return ''
  const { score } = result.value
  if (score.away > score.home) return 'match-card__score--winner'
  if (score.home === score.away) return ''
  return 'match-card__score--loser'
})

/* ── Score input handler ────────────────────────── */

function onScoreUpdate(payload: {
  home: number
  away: number
  extraTime?: { home: number; away: number }
  penalties?: { home: number; away: number }
}) {
  if (match.value.stage === 'group') {
    store.setGroupScore(props.matchId, payload.home, payload.away)
  } else if (homeTeamId.value && awayTeamId.value) {
    store.setKnockoutResult(
      props.matchId,
      homeTeamId.value,
      awayTeamId.value,
      { home: payload.home, away: payload.away },
      payload.extraTime ? { home: payload.extraTime.home, away: payload.extraTime.away } : undefined,
      payload.penalties ? { home: payload.penalties.home, away: payload.penalties.away } : undefined,
    )
  }
}
</script>

<template>
  <div class="match-card">
    <!-- Stage + match number header -->
    <div class="match-card__header">
      <span class="match-card__stage">{{ stageLabel }}</span>
      <span class="match-card__dot">&middot;</span>
      <span class="match-card__match-num">{{ matchLabel }}</span>
    </div>

    <!-- Match body -->
    <div class="match-card__body">
      <template v-if="hasResult && homeTeamId && awayTeamId">
        <!-- Home team row -->
        <div class="match-card__team-row">
          <TeamBadge :team-id="homeTeamId" size="lg" variant="full" />
          <span class="match-card__score" :class="homeScoreClass">
            {{ result!.score.home }}
          </span>
        </div>

        <!-- Divider -->
        <div class="match-card__divider" />

        <!-- Away team row -->
        <div class="match-card__team-row">
          <TeamBadge :team-id="awayTeamId" size="lg" variant="full" />
          <span class="match-card__score" :class="awayScoreClass">
            {{ result!.score.away }}
          </span>
        </div>
      </template>

      <template v-else-if="homeTeamId && awayTeamId">
        <!-- No result yet: show score inputs -->
        <ScoreInput
          :match-id="matchId"
          :home-team-id="homeTeamId"
          :away-team-id="awayTeamId"
          :is-knockout="isKnockout"
          @update:score="onScoreUpdate"
        />
      </template>

      <template v-else>
        <!-- Teams not yet determined (knockout bracket) -->
        <div class="match-card__tbd">
          <span class="match-card__tbd-label">TBD</span>
          <div class="match-card__divider" />
          <span class="match-card__tbd-label">TBD</span>
        </div>
      </template>
    </div>

    <!-- Meta line -->
    <div class="match-card__meta">
      <span>{{ formattedDate }}</span>
      <span class="match-card__dot">&middot;</span>
      <span>{{ formattedTime }}</span>
      <span v-if="venueName" class="match-card__dot">&middot;</span>
      <span v-if="venueName">{{ venueName }}</span>
    </div>
  </div>
</template>

<style scoped>
.match-card {
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  padding: var(--sp-4) var(--sp-5);
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.match-card:hover {
  border-color: var(--vermillion-dim);
  background: var(--surface-hover);
}

/* ── Header ──────────────────────────────────────── */

.match-card__header {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}

.match-card__stage,
.match-card__match-num {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--white-dim);
  text-transform: uppercase;
  letter-spacing: 0.25em;
}

.match-card__dot {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--white-dim);
}

/* ── Body ────────────────────────────────────────── */

.match-card__body {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.match-card__team-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
}

.match-card__score {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  line-height: 1;
  color: var(--white);
  min-width: 28px;
  text-align: right;
}

.match-card__score--winner {
  color: var(--vermillion);
}

.match-card__score--loser {
  color: var(--white-dim);
}

/* ── Divider ─────────────────────────────────────── */

.match-card__divider {
  height: 1px;
  background: var(--vermillion);
  opacity: 0.4;
  transform-origin: left center;
  animation: lineExtend var(--duration-normal) var(--ease-out) both;
}

/* ── TBD state ───────────────────────────────────── */

.match-card__tbd {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  padding: var(--sp-2) 0;
}

.match-card__tbd-label {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--white-dim);
  text-transform: uppercase;
  letter-spacing: 0.25em;
}

/* ── Meta ────────────────────────────────────────── */

.match-card__meta {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--white-dim);
}
</style>
