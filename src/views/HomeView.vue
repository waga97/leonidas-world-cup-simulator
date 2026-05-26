<script setup lang="ts">
/**
 * HomeView -- cinematic hero landing page.
 *
 * The "Titulo" title sequence: full-viewport hero with staggered
 * clip-path wipe-in animations, film-billing credits, and a
 * "Now Showing" opening-match teaser. Adapted from the design
 * showcase as a proper Vue 3 component.
 */

import { computed } from 'vue'
import { useTournamentStore } from '@/stores/tournament'
import { useTimezone } from '@/composables/useTimezone'
import { MATCHES } from '@/data/schedule'
import { getTeam } from '@/data/teams'
import { VENUES } from '@/data/venues'
import PitchBackground from '@/components/common/PitchBackground.vue'
import TeamBadge from '@/components/common/TeamBadge.vue'

const store = useTournamentStore()
const { dateTime } = useTimezone()

/* -- Opening match (Match 1: MEX vs RSA) -- */

const openingMatch = computed(() => {
  const match = MATCHES[0]
  const homeTeamId = match.homeTeam as string
  const awayTeamId = match.awayTeam as string
  const homeTeam = getTeam(homeTeamId)
  const awayTeam = getTeam(awayTeamId)
  const venue = VENUES[match.venueId]

  return {
    id: match.id,
    homeTeam,
    awayTeam,
    venue,
    dateTime: dateTime(match.dateTimeUTC),
    hasResult: store.results.has(match.id),
  }
})

/* -- Tournament progress -- */

const progress = computed(() => store.progress)

const hasAnyPredictions = computed(() => progress.value.totalMatchesPlayed > 0)

const progressPercent = computed(() =>
  Math.round((progress.value.totalMatchesPlayed / progress.value.totalMatchesTotal) * 100),
)
</script>

<template>
  <div class="home">
    <PitchBackground />

    <!-- ============================================================
         HERO SECTION
         ============================================================ -->
    <section class="home__hero">
      <div class="home__hero-content">
        <!-- Title block -->
        <div class="home__title-block">
          <h1 class="home__title-world">WORLD</h1>
          <h1 class="home__title-cup">CUP</h1>
          <div class="home__title-year">2026</div>
        </div>

        <!-- Vermillion rule -->
        <div class="home__rule" />

        <!-- Host nations subtitle -->
        <p class="home__subtitle">
          Canada &middot; United States &middot; Mexico
        </p>

        <!-- Tournament progress (conditional) -->
        <div v-if="hasAnyPredictions" class="home__progress">
          <div class="home__progress-bar">
            <div
              class="home__progress-fill"
              :style="{ width: `${progressPercent}%` }"
            />
          </div>
          <span class="home__progress-label">
            {{ progress.totalMatchesPlayed }}/{{ progress.totalMatchesTotal }} MATCHES PREDICTED
          </span>
        </div>
      </div>
    </section>

    <!-- ============================================================
         NOW SHOWING SECTION
         ============================================================ -->
    <section class="home__now-showing">
      <div class="home__now-showing-inner">
        <h2 class="home__section-title">NOW SHOWING</h2>

        <div class="home__opening-match">
          <!-- Opening match label -->
          <span class="home__match-label">OPENING MATCH &middot; MATCH 1</span>

          <!-- Teams face-off -->
          <div class="home__matchup">
            <div class="home__matchup-team">
              <span class="home__matchup-flag">{{ openingMatch.homeTeam.flag }}</span>
              <span class="home__matchup-name">{{ openingMatch.homeTeam.name }}</span>
            </div>

            <span class="home__matchup-vs">VS</span>

            <div class="home__matchup-team home__matchup-team--away">
              <span class="home__matchup-flag">{{ openingMatch.awayTeam.flag }}</span>
              <span class="home__matchup-name">{{ openingMatch.awayTeam.name }}</span>
            </div>
          </div>

          <!-- Meta -->
          <div class="home__match-meta">
            <span>{{ openingMatch.dateTime }}</span>
            <span class="home__match-meta-dot">&middot;</span>
            <span>{{ openingMatch.venue.fifaName }}</span>
            <span class="home__match-meta-dot">&middot;</span>
            <span>{{ openingMatch.venue.city }}</span>
          </div>
        </div>

        <!-- Navigation hints -->
        <div class="home__nav-hints">
          <RouterLink to="/schedule" class="home__nav-hint">
            <span class="home__nav-hint-label">FULL SCHEDULE</span>
            <span class="home__nav-hint-arrow">&rarr;</span>
          </RouterLink>
          <RouterLink to="/simulate" class="home__nav-hint">
            <span class="home__nav-hint-label">SIMULATE TOURNAMENT</span>
            <span class="home__nav-hint-arrow">&rarr;</span>
          </RouterLink>
          <RouterLink to="/bracket" class="home__nav-hint">
            <span class="home__nav-hint-label">KNOCKOUT BRACKET</span>
            <span class="home__nav-hint-arrow">&rarr;</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ============================================================
         FILM BILLING CREDITS
         ============================================================ -->
    <section class="home__credits">
      <div class="home__credits-inner">
        <div class="home__credits-rule" />
        <div class="home__credits-grid">
          <div class="home__credit-block">
            <span class="home__credit-role">TEAMS</span>
            <span class="home__credit-value">48</span>
          </div>
          <div class="home__credit-block">
            <span class="home__credit-role">GROUPS</span>
            <span class="home__credit-value">12</span>
          </div>
          <div class="home__credit-block">
            <span class="home__credit-role">MATCHES</span>
            <span class="home__credit-value">104</span>
          </div>
          <div class="home__credit-block">
            <span class="home__credit-role">VENUES</span>
            <span class="home__credit-value">16</span>
          </div>
          <div class="home__credit-block">
            <span class="home__credit-role">HOST NATIONS</span>
            <span class="home__credit-value">3</span>
          </div>
          <div class="home__credit-block">
            <span class="home__credit-role">DURATION</span>
            <span class="home__credit-value">JUN 11 &ndash; JUL 19</span>
          </div>
        </div>
        <div class="home__credits-rule" />
        <p class="home__credits-tagline">
          FIFA WORLD CUP 2026 SIMULATOR
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ============================================================
   LAYOUT
   ============================================================ */

.home {
  position: relative;
  z-index: var(--z-base);
}

/* ============================================================
   HERO
   ============================================================ */

.home__hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: var(--sp-16) var(--sp-6);
}

.home__hero-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-6);
}

/* -- Title block -- */

.home__title-block {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.home__title-world,
.home__title-cup {
  font-family: var(--font-display);
  font-size: clamp(48px, 12vw, 160px);
  line-height: 0.82;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: var(--white);
  animation: wipeIn 0.8s var(--ease-out) both;
}

.home__title-world {
  animation-delay: 0.4s;
}

.home__title-cup {
  animation-delay: 0.7s;
}

.home__title-year {
  font-family: var(--font-mono);
  font-size: clamp(24px, 5vw, 64px);
  line-height: 1;
  color: var(--vermillion);
  align-self: flex-end;
  margin-top: var(--sp-2);
  animation: wipeIn 0.8s var(--ease-out) both;
  animation-delay: 1s;
}

/* -- Vermillion rule -- */

.home__rule {
  width: 120px;
  height: 1px;
  background: var(--vermillion);
  transform-origin: left center;
  animation: lineExtend 0.6s var(--ease-out) both;
  animation-delay: 1.3s;
}

/* -- Subtitle -- */

.home__subtitle {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
  animation: fadeSlideUp 0.6s var(--ease-out) both;
  animation-delay: 1.5s;
}

/* -- Progress bar -- */

.home__progress {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  margin-top: var(--sp-4);
  animation: fadeSlideUp 0.6s var(--ease-out) both;
  animation-delay: 1.8s;
}

.home__progress-bar {
  width: 200px;
  height: 2px;
  background: var(--white-ghost);
  overflow: hidden;
}

.home__progress-fill {
  height: 100%;
  background: var(--vermillion);
  transition: width 0.6s var(--ease-out);
}

.home__progress-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  color: var(--white-dim);
}

/* ============================================================
   NOW SHOWING
   ============================================================ */

.home__now-showing {
  padding: var(--sp-16) var(--sp-6);
  border-top: 1px solid var(--white-ghost);
}

.home__now-showing-inner {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-10);
}

.home__section-title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--vermillion);
  animation: flickerIn 0.6s var(--ease-out) both;
  animation-delay: 1.8s;
}

/* -- Opening match -- */

.home__opening-match {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-6);
  width: 100%;
}

.home__match-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
}

.home__matchup {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-8);
  width: 100%;
}

.home__matchup-team {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
}

.home__matchup-team--away {
  /* mirror alignment */
}

.home__matchup-flag {
  font-size: 48px;
  line-height: 1;
}

.home__matchup-name {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
}

.home__matchup-vs {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  line-height: 1;
  color: var(--vermillion);
}

.home__match-meta {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  color: var(--white-dim);
  flex-wrap: wrap;
  justify-content: center;
}

.home__match-meta-dot {
  color: var(--vermillion-dim);
}

/* -- Navigation hints -- */

.home__nav-hints {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  width: 100%;
  max-width: 400px;
}

.home__nav-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--sp-4) var(--sp-5);
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
  text-decoration: none;
}

.home__nav-hint:hover {
  border-color: var(--vermillion-dim);
  background: var(--surface-hover);
}

.home__nav-hint-label {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
  transition: color var(--duration-fast) var(--ease-out);
}

.home__nav-hint:hover .home__nav-hint-label {
  color: var(--white);
}

.home__nav-hint-arrow {
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--vermillion);
  transition: transform var(--duration-fast) var(--ease-out);
}

.home__nav-hint:hover .home__nav-hint-arrow {
  transform: translateX(4px);
}

/* ============================================================
   FILM BILLING CREDITS
   ============================================================ */

.home__credits {
  padding: var(--sp-16) var(--sp-6);
  border-top: 1px solid var(--white-ghost);
}

.home__credits-inner {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-8);
}

.home__credits-rule {
  width: 100%;
  height: 1px;
  background: var(--white-ghost);
  transform-origin: center;
  animation: lineExtend var(--duration-slow) var(--ease-out) both;
}

.home__credits-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--sp-8);
  width: 100%;
  text-align: center;
}

.home__credit-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-1);
}

.home__credit-role {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
}

.home__credit-value {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  line-height: 1;
  color: var(--white);
}

.home__credits-tagline {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
}

/* ============================================================
   RESPONSIVE
   ============================================================ */

@media (max-width: 768px) {
  .home__matchup {
    flex-direction: column;
    gap: var(--sp-4);
  }

  .home__credits-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .home__matchup-flag {
    font-size: 36px;
  }

  .home__matchup-name {
    font-size: var(--text-xl);
  }
}
</style>
