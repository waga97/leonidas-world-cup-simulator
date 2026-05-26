<script setup lang="ts">
/**
 * ScheduleView -- full match schedule with filters.
 *
 * Displays all 104 matches grouped by date, with filter controls
 * for stage, group, team, and date. Uses the UI store's
 * scheduleFilter and the tournament store for match data.
 */

import { computed, ref } from 'vue'
import type { Match, MatchStage, GroupId } from '@/types'
import { useTournamentStore } from '@/stores/tournament'
import { useUIStore } from '@/stores/ui'
import { useTimezone } from '@/composables/useTimezone'
import { MATCHES } from '@/data/schedule'
import { TEAM_LIST } from '@/data/teams'
import { GROUP_IDS } from '@/data/groups'
import MatchCard from '@/components/common/MatchCard.vue'

const store = useTournamentStore()
const ui = useUIStore()
const { day, date: formatDate } = useTimezone()

/* -- Stage options for the filter dropdown -- */

const stageOptions: { value: MatchStage; label: string }[] = [
  { value: 'group', label: 'Group Stage' },
  { value: 'r32', label: 'Round of 32' },
  { value: 'r16', label: 'Round of 16' },
  { value: 'qf', label: 'Quarter-finals' },
  { value: 'sf', label: 'Semi-finals' },
  { value: '3rd', label: 'Third Place' },
  { value: 'final', label: 'Final' },
]

/* -- Team options for the filter dropdown -- */

const teamOptions = computed(() =>
  TEAM_LIST
    .filter((t) => !t.isPlayoffTeam)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((t) => ({ value: t.id, label: `${t.flag} ${t.name}` })),
)

/* -- Unique dates for the date filter dropdown -- */

const dateOptions = computed(() => {
  const seen = new Set<string>()
  const options: { value: string; label: string }[] = []

  for (const match of MATCHES) {
    const d = day(match.dateTimeUTC)
    if (!seen.has(d)) {
      seen.add(d)
      options.push({ value: d, label: formatDate(match.dateTimeUTC) })
    }
  }

  return options
})

/* -- Whether any filter is active -- */

const hasActiveFilter = computed(() =>
  ui.scheduleFilter.stage !== null ||
  ui.scheduleFilter.group !== null ||
  ui.scheduleFilter.team !== null ||
  ui.scheduleFilter.date !== null,
)

/* -- Filtered matches -- */

const filteredMatches = computed<Match[]>(() => {
  let result = [...MATCHES]

  const { stage, group, team, date: dateFilter } = ui.scheduleFilter

  if (stage) {
    result = result.filter((m) => m.stage === stage)
  }

  if (group) {
    result = result.filter((m) => m.group === group)
  }

  if (team) {
    result = result.filter(
      (m) =>
        (typeof m.homeTeam === 'string' && m.homeTeam === team) ||
        (typeof m.awayTeam === 'string' && m.awayTeam === team),
    )
  }

  if (dateFilter) {
    result = result.filter((m) => day(m.dateTimeUTC) === dateFilter)
  }

  return result
})

/* -- Group matches by day for display -- */

interface DateGroup {
  dayKey: string
  dateLabel: string
  matches: Match[]
}

const matchesByDate = computed<DateGroup[]>(() => {
  const groups = new Map<string, Match[]>()

  for (const match of filteredMatches.value) {
    const d = day(match.dateTimeUTC)
    if (!groups.has(d)) {
      groups.set(d, [])
    }
    groups.get(d)!.push(match)
  }

  const result: DateGroup[] = []
  for (const [dayKey, matches] of groups) {
    // Use the first match's dateTimeUTC to generate label
    const dateLabel = formatDate(matches[0].dateTimeUTC)
    result.push({ dayKey, dateLabel, matches })
  }

  return result
})

/* -- Filter handlers -- */

function setStageFilter(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  ui.scheduleFilter.stage = value || null
}

function setGroupFilter(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  ui.scheduleFilter.group = value || null
}

function setTeamFilter(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  ui.scheduleFilter.team = value || null
}

function setDateFilter(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  ui.scheduleFilter.date = value || null
}
</script>

<template>
  <div class="schedule">
    <!-- ============================================================
         HEADER
         ============================================================ -->
    <header class="schedule__header">
      <h1 class="schedule__title">SCHEDULE</h1>
      <p class="schedule__meta">
        104 MATCHES &middot; JUNE 11 &ndash; JULY 19
      </p>
    </header>

    <!-- ============================================================
         FILTER BAR
         ============================================================ -->
    <div class="schedule__filters">
      <div class="schedule__filter-row">
        <!-- Stage filter -->
        <div class="schedule__filter">
          <select
            class="schedule__select"
            :value="ui.scheduleFilter.stage ?? ''"
            aria-label="Filter by stage"
            @change="setStageFilter"
          >
            <option value="">All Stages</option>
            <option
              v-for="opt in stageOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>

        <!-- Group filter -->
        <div class="schedule__filter">
          <select
            class="schedule__select"
            :value="ui.scheduleFilter.group ?? ''"
            aria-label="Filter by group"
            @change="setGroupFilter"
          >
            <option value="">All Groups</option>
            <option
              v-for="gid in GROUP_IDS"
              :key="gid"
              :value="gid"
            >
              Group {{ gid }}
            </option>
          </select>
        </div>

        <!-- Team filter -->
        <div class="schedule__filter">
          <select
            class="schedule__select"
            :value="ui.scheduleFilter.team ?? ''"
            aria-label="Filter by team"
            @change="setTeamFilter"
          >
            <option value="">All Teams</option>
            <option
              v-for="opt in teamOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>

        <!-- Date filter -->
        <div class="schedule__filter">
          <select
            class="schedule__select"
            :value="ui.scheduleFilter.date ?? ''"
            aria-label="Filter by date"
            @change="setDateFilter"
          >
            <option value="">All Dates</option>
            <option
              v-for="opt in dateOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>

        <!-- Clear filters -->
        <button
          v-if="hasActiveFilter"
          class="schedule__clear-btn"
          @click="ui.resetFilters()"
        >
          Clear filters
        </button>
      </div>

      <!-- Filter count -->
      <p v-if="hasActiveFilter" class="schedule__filter-count">
        Showing {{ filteredMatches.length }} of {{ MATCHES.length }} matches
      </p>
    </div>

    <!-- ============================================================
         MATCH LIST (grouped by date)
         ============================================================ -->
    <div class="schedule__body">
      <div
        v-for="group in matchesByDate"
        :key="group.dayKey"
        class="schedule__date-group"
      >
        <!-- Date header -->
        <div class="schedule__date-header">
          <h2 class="schedule__date-title">{{ group.dateLabel }}</h2>
          <span class="schedule__date-count">
            {{ group.matches.length }} {{ group.matches.length === 1 ? 'MATCH' : 'MATCHES' }}
          </span>
        </div>

        <!-- Match grid -->
        <div class="schedule__match-grid">
          <MatchCard
            v-for="match in group.matches"
            :key="match.id"
            :match-id="match.id"
          />
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="filteredMatches.length === 0" class="schedule__empty">
        <p class="schedule__empty-text">No matches found for the selected filters.</p>
        <button class="schedule__clear-btn" @click="ui.resetFilters()">
          Clear filters
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ============================================================
   LAYOUT
   ============================================================ */

.schedule {
  padding: 80px var(--sp-6) var(--sp-16);
  max-width: 960px;
  margin: 0 auto;
}

/* ============================================================
   HEADER
   ============================================================ */

.schedule__header {
  margin-bottom: var(--sp-8);
}

.schedule__title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
  animation: wipeIn 0.6s var(--ease-out) both;
}

.schedule__meta {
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
   FILTERS
   ============================================================ */

.schedule__filters {
  margin-bottom: var(--sp-8);
  animation: fadeSlideUp 0.4s var(--ease-out) both;
  animation-delay: 0.5s;
}

.schedule__filter-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  flex-wrap: wrap;
}

.schedule__filter {
  position: relative;
}

.schedule__select {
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
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='rgba(255,255,255,0.35)'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}

.schedule__select:hover {
  border-bottom-color: var(--white);
}

.schedule__select:focus {
  outline: none;
  border-bottom-color: var(--vermillion);
}

.schedule__select option {
  background: var(--surface);
  color: var(--white);
  font-family: var(--font-mono);
  font-size: 11px;
}

.schedule__clear-btn {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--vermillion);
  padding: var(--sp-1) var(--sp-3);
  border: 1px solid var(--vermillion-dim);
  background: transparent;
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.schedule__clear-btn:hover {
  background: var(--vermillion);
  color: var(--bg);
}

.schedule__filter-count {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: var(--white-dim);
  margin-top: var(--sp-3);
}

/* ============================================================
   DATE GROUPS
   ============================================================ */

.schedule__body {
  display: flex;
  flex-direction: column;
  gap: var(--sp-10);
}

.schedule__date-group {
  animation: fadeSlideUp 0.4s var(--ease-out) both;
}

.schedule__date-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: var(--sp-4);
  padding-bottom: var(--sp-2);
  border-bottom: 1px solid var(--white-ghost);
}

.schedule__date-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  line-height: 1;
  text-transform: uppercase;
  color: var(--white);
}

.schedule__date-count {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.25em;
  color: var(--white-dim);
}

/* ============================================================
   MATCH GRID
   ============================================================ */

.schedule__match-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--sp-4);
}

/* ============================================================
   EMPTY STATE
   ============================================================ */

.schedule__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-4);
  padding: var(--sp-16) 0;
}

.schedule__empty-text {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--white-dim);
  letter-spacing: 0.04em;
}

/* ============================================================
   RESPONSIVE
   ============================================================ */

@media (max-width: 768px) {
  .schedule {
    padding: 72px var(--sp-4) var(--sp-12);
  }

  .schedule__match-grid {
    grid-template-columns: 1fr;
  }

  .schedule__filter-row {
    gap: var(--sp-2);
  }
}
</style>
