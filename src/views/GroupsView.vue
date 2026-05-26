<script setup lang="ts">
/**
 * GroupsView -- group stage with interactive tables.
 *
 * Displays 12 group tabs (A-L), a standings table for the selected
 * group, the group's 6 match cards, and a third-place qualification
 * ranking sidebar.
 */

import { computed } from 'vue'
import type { GroupId, GroupStanding } from '@/types'
import { useTournamentStore } from '@/stores/tournament'
import { useUIStore } from '@/stores/ui'
import { useThirdPlace } from '@/composables/useThirdPlace'
import { GROUP_IDS } from '@/data/groups'
import { getMatchesByGroup } from '@/data/schedule'
import { getTeam } from '@/data/teams'
import GroupTable from '@/components/common/GroupTable.vue'
import MatchCard from '@/components/common/MatchCard.vue'
import TeamBadge from '@/components/common/TeamBadge.vue'

const store = useTournamentStore()
const ui = useUIStore()
const { rankedThirdPlace } = useThirdPlace()

/* -- Current group selection -- */

const selectedGroup = computed<GroupId>({
  get: () => ui.selectedGroup as GroupId,
  set: (val: GroupId) => { ui.selectedGroup = val },
})

/* -- Matches for the selected group -- */

const groupMatchIds = computed<number[]>(() => {
  return getMatchesByGroup(selectedGroup.value).map((m) => m.id)
})

/* -- Any group complete? (for third-place section) -- */

const anyGroupComplete = computed<boolean>(() => {
  for (const gid of GROUP_IDS) {
    const standings = store.groupStandings(gid)
    const matchCount = getMatchesByGroup(gid).filter(
      (m) => store.results.has(m.id),
    ).length
    if (matchCount >= 6) return true
  }
  return false
})

/* -- Third place helpers -- */

function isQualifiedThird(standing: GroupStanding): boolean {
  return standing.status === '3rd-qualified'
}

function getGroupForTeam(teamId: string): string {
  try {
    const team = getTeam(teamId)
    return team.group
  } catch {
    return '?'
  }
}

/* -- Tab click handler -- */

function selectGroup(gid: GroupId) {
  selectedGroup.value = gid
}
</script>

<template>
  <div class="groups">
    <!-- ============================================================
         HEADER
         ============================================================ -->
    <header class="groups__header">
      <h1 class="groups__title">GROUPS</h1>
    </header>

    <!-- ============================================================
         GROUP TABS
         ============================================================ -->
    <div class="groups__tabs">
      <button
        v-for="gid in GROUP_IDS"
        :key="gid"
        class="groups__tab"
        :class="{ 'groups__tab--active': selectedGroup === gid }"
        @click="selectGroup(gid)"
      >
        {{ gid }}
      </button>
    </div>

    <!-- ============================================================
         MAIN CONTENT
         ============================================================ -->
    <div class="groups__content">
      <!-- Left column: table + matches -->
      <div class="groups__main">
        <!-- Group table -->
        <GroupTable :group-id="selectedGroup" />

        <!-- Group matches -->
        <div class="groups__matches">
          <h3 class="groups__matches-title">MATCHES</h3>
          <div class="groups__match-grid">
            <MatchCard
              v-for="matchId in groupMatchIds"
              :key="matchId"
              :match-id="matchId"
            />
          </div>
        </div>
      </div>

      <!-- Right column: third place ranking -->
      <aside class="groups__sidebar">
        <div class="groups__third-place">
          <h3 class="groups__third-title">THIRD PLACE RANKING</h3>
          <p class="groups__third-subtitle">
            Top 8 advance to Round of 32
          </p>

          <table class="groups__third-table">
            <thead>
              <tr class="groups__third-header-row">
                <th class="groups__third-th groups__third-th--pos">#</th>
                <th class="groups__third-th groups__third-th--grp">GRP</th>
                <th class="groups__third-th groups__third-th--team">Team</th>
                <th class="groups__third-th groups__third-th--stat">P</th>
                <th class="groups__third-th groups__third-th--stat">GD</th>
                <th class="groups__third-th groups__third-th--stat">Pts</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(standing, idx) in rankedThirdPlace"
                :key="standing.teamId"
                class="groups__third-row"
                :class="{
                  'groups__third-row--qualified': idx < 8,
                  'groups__third-row--eliminated': idx >= 8,
                }"
              >
                <td class="groups__third-td groups__third-td--pos">
                  {{ idx + 1 }}
                </td>
                <td class="groups__third-td groups__third-td--grp">
                  {{ getGroupForTeam(standing.teamId) }}
                </td>
                <td class="groups__third-td groups__third-td--team">
                  <TeamBadge
                    :team-id="standing.teamId"
                    size="sm"
                    variant="short"
                  />
                </td>
                <td class="groups__third-td groups__third-td--stat">
                  {{ standing.played }}
                </td>
                <td class="groups__third-td groups__third-td--stat">
                  {{ standing.goalDifference > 0 ? '+' : '' }}{{ standing.goalDifference }}
                </td>
                <td class="groups__third-td groups__third-td--stat groups__third-td--pts">
                  {{ standing.points }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
/* ============================================================
   LAYOUT
   ============================================================ */

.groups {
  padding: 80px var(--sp-6) var(--sp-16);
  max-width: 1200px;
  margin: 0 auto;
}

/* ============================================================
   HEADER
   ============================================================ */

.groups__header {
  margin-bottom: var(--sp-6);
}

.groups__title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
  animation: wipeIn 0.6s var(--ease-out) both;
}

/* ============================================================
   GROUP TABS
   ============================================================ */

.groups__tabs {
  display: flex;
  gap: var(--sp-1);
  margin-bottom: var(--sp-8);
  animation: fadeSlideUp 0.4s var(--ease-out) both;
  animation-delay: 0.3s;
}

.groups__tab {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 16px;
  line-height: 1;
  text-transform: uppercase;
  color: var(--white-dim);
  background: transparent;
  border: 1px solid var(--white-ghost);
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.groups__tab:hover {
  background: var(--white-ghost);
  color: var(--white);
}

.groups__tab--active {
  background: var(--vermillion);
  color: var(--bg);
  border-color: var(--vermillion);
}

.groups__tab--active:hover {
  background: var(--vermillion);
  color: var(--bg);
}

/* ============================================================
   MAIN CONTENT (two-column layout)
   ============================================================ */

.groups__content {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: var(--sp-8);
  animation: fadeSlideUp 0.4s var(--ease-out) both;
  animation-delay: 0.5s;
}

.groups__main {
  display: flex;
  flex-direction: column;
  gap: var(--sp-8);
}

/* ============================================================
   GROUP MATCHES
   ============================================================ */

.groups__matches-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
  margin-bottom: var(--sp-4);
}

.groups__match-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--sp-4);
}

/* ============================================================
   SIDEBAR: THIRD PLACE RANKING
   ============================================================ */

.groups__sidebar {
  min-width: 0;
}

.groups__third-place {
  position: sticky;
  top: 80px;
}

.groups__third-title {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
  margin-bottom: var(--sp-1);
}

.groups__third-subtitle {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: var(--white-dim);
  margin-bottom: var(--sp-4);
}

.groups__third-table {
  width: 100%;
  border-collapse: collapse;
}

.groups__third-header-row {
  border-bottom: 1px solid var(--white-ghost);
}

.groups__third-th {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--white-dim);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  font-weight: 400;
  padding: var(--sp-1) var(--sp-1);
  text-align: right;
}

.groups__third-th--pos {
  text-align: left;
  width: 24px;
}

.groups__third-th--grp {
  text-align: center;
  width: 32px;
}

.groups__third-th--team {
  text-align: left;
}

.groups__third-th--stat {
  width: 32px;
}

/* -- Data rows -- */

.groups__third-row {
  border-left: 2px solid transparent;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.groups__third-row--qualified {
  border-left-color: var(--vermillion);
}

.groups__third-row--eliminated {
  opacity: 0.4;
}

.groups__third-td {
  padding: var(--sp-1) var(--sp-1);
  vertical-align: middle;
}

.groups__third-td--pos {
  font-family: var(--font-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  text-align: left;
  color: var(--white-dim);
}

.groups__third-row--qualified .groups__third-td--pos {
  color: var(--vermillion);
}

.groups__third-td--grp {
  font-family: var(--font-mono);
  font-size: 11px;
  text-align: center;
  color: var(--white-dim);
}

.groups__third-td--team {
  text-align: left;
}

.groups__third-td--stat {
  font-family: var(--font-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--white);
}

.groups__third-td--pts {
  font-weight: 700;
}

/* ============================================================
   RESPONSIVE
   ============================================================ */

@media (max-width: 960px) {
  .groups__content {
    grid-template-columns: 1fr;
  }

  .groups__sidebar {
    order: 2;
  }

  .groups__third-place {
    position: static;
  }
}

@media (max-width: 768px) {
  .groups {
    padding: 72px var(--sp-4) var(--sp-12);
  }

  .groups__tabs {
    flex-wrap: wrap;
  }

  .groups__tab {
    width: 36px;
    height: 36px;
    font-size: 14px;
  }

  .groups__match-grid {
    grid-template-columns: 1fr;
  }
}
</style>
