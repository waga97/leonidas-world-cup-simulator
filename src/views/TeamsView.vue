<script setup lang="ts">
/**
 * TeamsView -- team listing and team detail profiles.
 *
 * Two modes:
 *   1. List view (/teams) -- grid of 48 team cards grouped by group.
 *   2. Detail view (/teams/:id) -- hero profile with group table,
 *      schedule, and back navigation.
 *
 * Uses route params to switch between modes.
 */

import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { GroupId, Team } from '@/types'
import { useTournamentStore } from '@/stores/tournament'
import { useTimezone } from '@/composables/useTimezone'
import { TEAMS, TEAM_LIST, getTeam, getTeamsByGroup } from '@/data/teams'
import { GROUP_IDS } from '@/data/groups'
import { getMatchesByTeam, getMatchesByGroup } from '@/data/schedule'
import GroupTable from '@/components/common/GroupTable.vue'
import MatchCard from '@/components/common/MatchCard.vue'
import TeamBadge from '@/components/common/TeamBadge.vue'

const route = useRoute()
const router = useRouter()
const store = useTournamentStore()
const { dateTime } = useTimezone()

/* -- Determine mode from route params -- */

const selectedTeamId = computed<string | null>(() => {
  const id = route.params.id
  if (!id || typeof id !== 'string') return null
  // Verify it is a valid team id
  return TEAMS[id] ? id : null
})

const isDetailView = computed<boolean>(() => selectedTeamId.value !== null)

/* -- Detail view data -- */

const selectedTeam = computed<Team | null>(() => {
  if (!selectedTeamId.value) return null
  try { return getTeam(selectedTeamId.value) } catch { return null }
})

const teamMatchIds = computed<number[]>(() => {
  if (!selectedTeamId.value) return []
  return getMatchesByTeam(selectedTeamId.value).map((m) => m.id)
})

/* -- List view data: teams grouped by group -- */

interface GroupTeams {
  groupId: GroupId
  teams: Team[]
}

const teamsByGroup = computed<GroupTeams[]>(() =>
  GROUP_IDS.map((gid) => ({
    groupId: gid,
    teams: getTeamsByGroup(gid).sort((a, b) => {
      // Real teams first, then playoff placeholders
      if (a.isPlayoffTeam && !b.isPlayoffTeam) return 1
      if (!a.isPlayoffTeam && b.isPlayoffTeam) return -1
      return a.fifaRanking - b.fifaRanking
    }),
  })),
)

/* -- Navigation -- */

function navigateToTeam(teamId: string) {
  router.push(`/teams/${teamId}`)
}

function goBack() {
  router.push('/teams')
}

/* -- Confederation display name -- */

const confederationNames: Record<string, string> = {
  UEFA: 'UEFA',
  CONMEBOL: 'CONMEBOL',
  CONCACAF: 'CONCACAF',
  CAF: 'CAF',
  AFC: 'AFC',
  OFC: 'OFC',
}
</script>

<template>
  <div class="teams">
    <!-- ============================================================
         DETAIL VIEW
         ============================================================ -->
    <template v-if="isDetailView && selectedTeam">
      <!-- Back button -->
      <button class="teams__back" @click="goBack">
        <span class="teams__back-arrow">&larr;</span>
        <span class="teams__back-label">ALL TEAMS</span>
      </button>

      <!-- Team hero -->
      <header class="teams__hero">
        <span class="teams__hero-flag">{{ selectedTeam.flag }}</span>
        <h1 class="teams__hero-name">{{ selectedTeam.name }}</h1>
        <div class="teams__hero-meta">
          <span class="teams__hero-meta-item">
            {{ confederationNames[selectedTeam.confederation] }}
          </span>
          <span class="teams__hero-meta-dot">&middot;</span>
          <span class="teams__hero-meta-item">
            FIFA RANKING: {{ selectedTeam.fifaRanking > 0 ? `#${selectedTeam.fifaRanking}` : 'TBD' }}
          </span>
          <span class="teams__hero-meta-dot">&middot;</span>
          <span class="teams__hero-meta-item">
            GROUP {{ selectedTeam.group }}
          </span>
        </div>
        <div
          v-if="selectedTeam.isPlayoffTeam && selectedTeam.playoffSlot"
          class="teams__hero-playoff"
        >
          {{ selectedTeam.playoffSlot }}
        </div>
      </header>

      <!-- Group table -->
      <section class="teams__detail-section">
        <h2 class="teams__section-title">GROUP {{ selectedTeam.group }} STANDINGS</h2>
        <GroupTable :group-id="selectedTeam.group" />
      </section>

      <!-- Team schedule -->
      <section class="teams__detail-section">
        <h2 class="teams__section-title">SCHEDULE</h2>
        <div class="teams__detail-matches">
          <MatchCard
            v-for="matchId in teamMatchIds"
            :key="matchId"
            :match-id="matchId"
          />
        </div>
        <p
          v-if="teamMatchIds.length === 0"
          class="teams__empty-text"
        >
          No group-stage matches found for this team.
        </p>
      </section>
    </template>

    <!-- ============================================================
         LIST VIEW
         ============================================================ -->
    <template v-else>
      <header class="teams__header">
        <h1 class="teams__title">TEAMS</h1>
        <p class="teams__meta">
          48 NATIONS &middot; 12 GROUPS
        </p>
      </header>

      <!-- Teams by group -->
      <div class="teams__groups">
        <div
          v-for="group in teamsByGroup"
          :key="group.groupId"
          class="teams__group-section"
        >
          <h2 class="teams__group-title">
            <span class="teams__group-prefix">GROUP</span>
            <span class="teams__group-letter">{{ group.groupId }}</span>
          </h2>

          <div class="teams__card-grid">
            <button
              v-for="team in group.teams"
              :key="team.id"
              class="teams__card"
              :class="{ 'teams__card--placeholder': team.isPlayoffTeam }"
              @click="navigateToTeam(team.id)"
            >
              <span class="teams__card-flag">{{ team.flag }}</span>
              <span class="teams__card-name">{{ team.name }}</span>
              <div class="teams__card-bottom">
                <span class="teams__card-group">{{ team.group }}</span>
                <span
                  v-if="team.fifaRanking > 0"
                  class="teams__card-ranking"
                >
                  #{{ team.fifaRanking }}
                </span>
                <span
                  v-else
                  class="teams__card-ranking teams__card-ranking--tbd"
                >
                  TBD
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* ============================================================
   LAYOUT
   ============================================================ */

.teams {
  padding: 80px var(--sp-6) var(--sp-16);
  max-width: 1100px;
  margin: 0 auto;
}

/* ============================================================
   LIST VIEW: HEADER
   ============================================================ */

.teams__header {
  margin-bottom: var(--sp-8);
}

.teams__title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
  animation: wipeIn 0.6s var(--ease-out) both;
}

.teams__meta {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
  margin-top: var(--sp-2);
  animation: fadeSlideUp 0.4s var(--ease-out) both;
  animation-delay: 0.3s;
}

/* ============================================================
   LIST VIEW: GROUPS
   ============================================================ */

.teams__groups {
  display: flex;
  flex-direction: column;
  gap: var(--sp-10);
  animation: fadeSlideUp 0.4s var(--ease-out) both;
  animation-delay: 0.5s;
}

.teams__group-section {
  /* nothing extra needed */
}

.teams__group-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  line-height: 1;
  text-transform: uppercase;
  display: flex;
  align-items: baseline;
  gap: var(--sp-2);
  margin-bottom: var(--sp-4);
}

.teams__group-prefix {
  color: var(--vermillion-dim);
}

.teams__group-letter {
  color: var(--white);
}

/* ============================================================
   LIST VIEW: TEAM CARD GRID
   ============================================================ */

.teams__card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--sp-3);
}

.teams__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-5) var(--sp-4);
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  cursor: pointer;
  text-align: center;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.teams__card:hover {
  border-color: var(--vermillion-dim);
  background: var(--surface-hover);
}

.teams__card--placeholder {
  opacity: 0.5;
}

.teams__card-flag {
  font-size: 36px;
  line-height: 1;
}

.teams__card-name {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
}

.teams__card-bottom {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}

.teams__card-group {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  color: var(--vermillion);
  background: var(--vermillion-ghost);
  padding: 1px 6px;
}

.teams__card-ranking {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: var(--white-dim);
}

.teams__card-ranking--tbd {
  color: var(--white-dim);
  font-style: italic;
}

/* ============================================================
   DETAIL VIEW: BACK BUTTON
   ============================================================ */

.teams__back {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  margin-bottom: var(--sp-6);
  padding: var(--sp-2) var(--sp-3);
  background: transparent;
  border: 1px solid var(--white-ghost);
  cursor: pointer;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.teams__back:hover {
  border-color: var(--vermillion-dim);
  background: var(--surface-hover);
}

.teams__back-arrow {
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--vermillion);
}

.teams__back-label {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--white-dim);
}

/* ============================================================
   DETAIL VIEW: HERO
   ============================================================ */

.teams__hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-3);
  margin-bottom: var(--sp-10);
  padding-bottom: var(--sp-8);
  border-bottom: 1px solid var(--white-ghost);
}

.teams__hero-flag {
  font-size: 64px;
  line-height: 1;
}

.teams__hero-name {
  font-family: var(--font-display);
  font-size: clamp(36px, 8vw, 80px);
  line-height: 0.85;
  text-transform: uppercase;
  color: var(--white);
  animation: wipeIn 0.6s var(--ease-out) both;
}

.teams__hero-meta {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  flex-wrap: wrap;
}

.teams__hero-meta-item {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--white-dim);
}

.teams__hero-meta-dot {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--vermillion-dim);
}

.teams__hero-playoff {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: var(--vermillion);
  background: var(--vermillion-ghost);
  padding: var(--sp-1) var(--sp-3);
}

/* ============================================================
   DETAIL VIEW: SECTIONS
   ============================================================ */

.teams__detail-section {
  margin-bottom: var(--sp-10);
}

.teams__section-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
  margin-bottom: var(--sp-4);
}

.teams__detail-matches {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--sp-4);
}

.teams__empty-text {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--white-dim);
  letter-spacing: 0.04em;
}

/* ============================================================
   RESPONSIVE
   ============================================================ */

@media (max-width: 960px) {
  .teams__card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .teams {
    padding: 72px var(--sp-4) var(--sp-12);
  }

  .teams__card-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .teams__detail-matches {
    grid-template-columns: 1fr;
  }

  .teams__hero-flag {
    font-size: 48px;
  }
}

@media (max-width: 480px) {
  .teams__card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
