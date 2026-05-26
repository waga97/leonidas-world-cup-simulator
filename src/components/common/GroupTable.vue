<script setup lang="ts">
/**
 * GroupTable — standings table for a single group.
 *
 * Renders the group header (e.g. "GROUP A") followed by a data table
 * with position, team badge, and standard FIFA stats columns.
 * Qualified teams (1st/2nd) get vermillion accents.
 */

import { computed } from 'vue'
import type { GroupId, GroupStanding } from '@/types'
import { useGroupStandings } from '@/composables/useGroupStandings'
import { getTeam } from '@/data/teams'
import TeamBadge from '@/components/common/TeamBadge.vue'

const props = defineProps<{
  groupId: GroupId
}>()

const { standings, isComplete } = useGroupStandings(props.groupId)

/**
 * Format goal difference with explicit sign.
 */
function formatGD(gd: number): string {
  if (gd > 0) return `+${gd}`
  if (gd === 0) return '0'
  return `${gd}`
}

/**
 * Determine if a team is qualified (1st or 2nd position,
 * or 3rd-qualified after all groups are done).
 */
function isQualified(standing: GroupStanding): boolean {
  return standing.status === '1st' || standing.status === '2nd' || standing.status === '3rd-qualified'
}

/**
 * Determine if a team is eliminated.
 */
function isEliminated(standing: GroupStanding): boolean {
  return standing.status === 'eliminated' || standing.status === '3rd-eliminated'
}

/**
 * Check if a team is a playoff placeholder.
 */
function isPlaceholder(teamId: string): boolean {
  try {
    const team = getTeam(teamId)
    return team.isPlayoffTeam
  } catch {
    return false
  }
}
</script>

<template>
  <div class="group-table">
    <!-- Group header -->
    <h3 class="group-table__title">
      <span class="group-table__title-prefix">GROUP</span>
      <span class="group-table__title-letter">{{ groupId }}</span>
    </h3>

    <!-- Standings table -->
    <table class="group-table__table">
      <thead>
        <tr class="group-table__header-row">
          <th class="group-table__th group-table__th--pos"></th>
          <th class="group-table__th group-table__th--team">Team</th>
          <th class="group-table__th group-table__th--stat">P</th>
          <th class="group-table__th group-table__th--stat">W</th>
          <th class="group-table__th group-table__th--stat">D</th>
          <th class="group-table__th group-table__th--stat">L</th>
          <th class="group-table__th group-table__th--stat">GF</th>
          <th class="group-table__th group-table__th--stat">GA</th>
          <th class="group-table__th group-table__th--stat">GD</th>
          <th class="group-table__th group-table__th--stat group-table__th--pts">Pts</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="standing in standings"
          :key="standing.teamId"
          class="group-table__row"
          :class="{
            'group-table__row--first': standing.position === 1,
            'group-table__row--qualified': isQualified(standing),
            'group-table__row--eliminated': isEliminated(standing) && isComplete,
            'group-table__row--stripe': standing.position % 2 === 0,
          }"
        >
          <!-- Position -->
          <td
            class="group-table__td group-table__td--pos"
            :class="{
              'group-table__td--pos-qualified': standing.position <= 2,
              'group-table__td--pos-dim': standing.position > 2,
            }"
          >
            {{ standing.position }}.
          </td>

          <!-- Team -->
          <td class="group-table__td group-table__td--team">
            <span
              v-if="isQualified(standing) && isComplete"
              class="group-table__qualified-dot"
            />
            <TeamBadge
              :team-id="standing.teamId"
              size="sm"
              variant="full"
              :class="{ 'group-table__team--dim': isEliminated(standing) && isComplete }"
            />
          </td>

          <!-- Stats -->
          <td class="group-table__td group-table__td--stat">{{ standing.played }}</td>
          <td class="group-table__td group-table__td--stat">{{ standing.won }}</td>
          <td class="group-table__td group-table__td--stat">{{ standing.drawn }}</td>
          <td class="group-table__td group-table__td--stat">{{ standing.lost }}</td>
          <td class="group-table__td group-table__td--stat">{{ standing.goalsFor }}</td>
          <td class="group-table__td group-table__td--stat">{{ standing.goalsAgainst }}</td>
          <td class="group-table__td group-table__td--stat">{{ formatGD(standing.goalDifference) }}</td>
          <td class="group-table__td group-table__td--stat group-table__td--pts">{{ standing.points }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.group-table {
  width: 100%;
}

/* ── Title ───────────────────────────────────────── */

.group-table__title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  line-height: 1;
  text-transform: uppercase;
  margin-bottom: var(--sp-4);
  display: flex;
  align-items: baseline;
  gap: var(--sp-2);
}

.group-table__title-prefix {
  color: var(--vermillion-dim);
}

.group-table__title-letter {
  color: var(--white);
}

/* ── Table ───────────────────────────────────────── */

.group-table__table {
  width: 100%;
  border-collapse: collapse;
}

/* ── Header row ──────────────────────────────────── */

.group-table__header-row {
  border-bottom: 1px solid var(--white-ghost);
}

.group-table__th {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--white-dim);
  text-transform: uppercase;
  letter-spacing: 0.25em;
  font-weight: 400;
  padding: var(--sp-2) var(--sp-2);
  text-align: right;
  white-space: nowrap;
}

.group-table__th--pos {
  text-align: left;
  width: 28px;
  padding-left: var(--sp-3);
}

.group-table__th--team {
  text-align: left;
  width: auto;
}

.group-table__th--stat {
  width: 36px;
}

.group-table__th--pts {
  width: 40px;
}

/* ── Data rows ───────────────────────────────────── */

.group-table__row {
  border-left: 2px solid transparent;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.group-table__row--stripe {
  background: var(--surface);
}

.group-table__row--first {
  border-left-color: var(--vermillion);
}

.group-table__row--eliminated {
  opacity: 0.5;
}

.group-table__td {
  padding: var(--sp-2) var(--sp-2);
  vertical-align: middle;
}

.group-table__td--pos {
  font-family: var(--font-mono);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  text-align: left;
  padding-left: var(--sp-3);
}

.group-table__td--pos-qualified {
  color: var(--vermillion);
}

.group-table__td--pos-dim {
  color: var(--white-dim);
}

.group-table__td--team {
  text-align: left;
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  font-family: var(--font-body);
  font-size: 13px;
}

.group-table__td--stat {
  font-family: var(--font-mono);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--white);
}

.group-table__td--pts {
  font-weight: 700;
}

/* ── Qualified dot indicator ─────────────────────── */

.group-table__qualified-dot {
  display: inline-block;
  width: 5px;
  height: 5px;
  background: var(--vermillion);
  flex-shrink: 0;
}

/* ── Dim styling for eliminated teams ────────────── */

.group-table__team--dim {
  color: var(--white-dim);
}
</style>
