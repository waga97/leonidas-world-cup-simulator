<script setup lang="ts">
/**
 * SimulateView — two modes:
 *   1. RANDOM — Poisson engine auto-fills everything
 *   2. MANUAL — Pick playoffs → rank groups → pick best 3rds → bracket
 */

import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Team, GroupId } from '@/types'
import { useTournamentStore } from '@/stores/tournament'
import { useBracket } from '@/composables/useBracket'
import { simulateGroupStage, simulateKnockoutMatch } from '@/utils/simulation'
import { MATCHES } from '@/data/schedule'
import { TEAMS } from '@/data/teams'
import { GROUP_IDS } from '@/data/groups'
import { GROUP_TEAMS } from '@/data/groups'
import { PLAYOFF_SLOTS } from '@/data/playoffs'
import type { PlayoffSlot } from '@/data/playoffs'
import TeamBadge from '@/components/common/TeamBadge.vue'

const router = useRouter()
const store = useTournamentStore()
const { final: finalMatch, resolvedMatches } = useBracket()

/* ── Mode ── */
type Mode = 'random' | 'manual'
const mode = ref<Mode>('manual')

/* ── Manual predict state ── */
// The four undecided March 2026 play-off slots have all been filled
// (BIH, SWE, TUR, CZE, COD, IRQ), so the "pick playoff winners" step
// is no longer needed. `PLAYOFF_SLOTS` is empty; the manual flow starts
// at group ranking.
type ManualStep = 'groups' | 'third' | 'bracket'
const manualStep = ref<ManualStep>('groups')

// Playoff picks: slotId -> candidateId
const playoffPicks = reactive<Record<string, string>>({})

// Group rankings: groupId -> ordered teamIds [1st, 2nd, 3rd, 4th]
const groupRankings = reactive<Record<string, string[]>>({})

// Track which group is being ranked
const activeGroup = ref<GroupId>('A')

// For click-to-rank: partially built ranking
const rankingInProgress = reactive<Record<string, string[]>>({})

// Best 3rd place picks: set of 8 group ids whose 3rd-place team advances
const thirdPlacePicks = reactive<Set<GroupId>>(new Set())

/* ── Computed ── */

const allPlayoffsPicked = computed(() =>
  PLAYOFF_SLOTS.every(s => !!playoffPicks[s.id])
)

const allGroupsRanked = computed(() =>
  GROUP_IDS.every(gid => groupRankings[gid]?.length === 4)
)

const groupsRankedCount = computed(() =>
  GROUP_IDS.filter(gid => groupRankings[gid]?.length === 4).length
)

const allThirdsPicked = computed(() => thirdPlacePicks.size === 8)

const progress = computed(() => store.progress)
const hasAnyPredictions = computed(() => progress.value.totalMatchesPlayed > 0)

const champion = computed<Team | null>(() => {
  if (!finalMatch.value?.result) return null
  const wid = finalMatch.value.result.winnerId
  let teamId: string | null = null
  if (wid === 'home') teamId = finalMatch.value.homeTeamId
  else if (wid === 'away') teamId = finalMatch.value.awayTeamId
  else teamId = wid
  if (!teamId) return null
  return TEAMS[teamId] ?? null
})

/* ── Get the 3rd-place team for each group from rankings ── */
function getThirdPlaceTeam(groupId: GroupId): { id: string; name: string; flag: string } | null {
  const ranking = groupRankings[groupId]
  if (!ranking || ranking.length < 3) return null
  const teamId = ranking[2] // 3rd position (0-indexed)
  const team = TEAMS[teamId]
  if (team) return { id: team.id, name: team.name, flag: team.flag }
  // Check if it was a resolved playoff pick
  const slot = PLAYOFF_SLOTS.find(s => s.candidates.some(c => c.id === teamId))
  if (slot) {
    const candidate = slot.candidates.find(c => c.id === teamId)
    if (candidate) return { id: candidate.id, name: candidate.name, flag: candidate.flag }
  }
  return { id: teamId, name: teamId, flag: '🏳️' }
}

/* ── Toggle 3rd place pick ── */
function toggleThirdPlace(groupId: GroupId) {
  if (thirdPlacePicks.has(groupId)) {
    thirdPlacePicks.delete(groupId)
  } else if (thirdPlacePicks.size < 8) {
    thirdPlacePicks.add(groupId)
  }
}

/* ── Get teams for a group, resolving playoff picks ── */
function getGroupTeams(groupId: GroupId): { id: string; name: string; flag: string }[] {
  const ids = GROUP_TEAMS[groupId]
  return ids.map(id => {
    // Check if this is a playoff placeholder
    const slot = PLAYOFF_SLOTS.find(s => s.id === id)
    if (slot && playoffPicks[slot.id]) {
      const picked = slot.candidates.find(c => c.id === playoffPicks[slot.id])
      if (picked) return { id: picked.id, name: picked.name, flag: picked.flag }
    }
    const team = TEAMS[id]
    if (team) return { id: team.id, name: team.name, flag: team.flag }
    return { id, name: id, flag: '🏳️' }
  })
}

/* ── Click-to-rank for groups ── */
function startRanking(groupId: GroupId) {
  activeGroup.value = groupId
  rankingInProgress[groupId] = []
  delete groupRankings[groupId]
}

function pickTeamForRank(groupId: GroupId, teamId: string) {
  if (!rankingInProgress[groupId]) rankingInProgress[groupId] = []
  const inProg = rankingInProgress[groupId]

  // Already picked this team? Remove it
  const idx = inProg.indexOf(teamId)
  if (idx >= 0) {
    inProg.splice(idx, 1)
    return
  }

  inProg.push(teamId)

  // If all 4 picked, finalize
  if (inProg.length === 4) {
    groupRankings[groupId] = [...inProg]
    delete rankingInProgress[groupId]
  }
}

function isTeamRanked(groupId: GroupId, teamId: string): number {
  const inProg = rankingInProgress[groupId]
  if (inProg) {
    const idx = inProg.indexOf(teamId)
    return idx >= 0 ? idx + 1 : 0
  }
  const final_ = groupRankings[groupId]
  if (final_) {
    const idx = final_.indexOf(teamId)
    return idx >= 0 ? idx + 1 : 0
  }
  return 0
}

function isGroupDone(groupId: GroupId): boolean {
  return groupRankings[groupId]?.length === 4
}

/* ── Apply manual predictions to store ── */
function applyManualPredictions() {
  // The user ranks groups using real picked team ids (e.g. 'ITA' for
  // slot 'POA'). The schedule still references the slot id, so we
  // translate picked team ids back to their slot id before generating
  // synthetic match results — otherwise the picked playoff team never
  // shows up in the group's matches.
  const teamIdToSlotId: Record<string, string> = {}
  for (const slot of PLAYOFF_SLOTS) {
    const picked = playoffPicks[slot.id]
    if (picked) teamIdToSlotId[picked] = slot.id
  }

  for (const gid of GROUP_IDS) {
    const ranking = groupRankings[gid as GroupId]
    if (ranking?.length === 4) {
      const scheduleRanking = ranking.map((id) => teamIdToSlotId[id] ?? id)
      store.setGroupRanking(gid as GroupId, scheduleRanking)
    }
  }
  // Move to third-place step
  manualStep.value = 'third'
}

function applyThirdAndGoToBracket() {
  // Write the user's 3rd-place picks into the store so the bracket
  // composable uses them instead of auto-computing from standings.
  store.manualThirdPlaceGroups = Array.from(thirdPlacePicks) as GroupId[]
  manualStep.value = 'bracket'
}

/* ── Random simulation ── */
const isSimulating = ref(false)
const simulationProgress = ref(0)
const simulationPhase = ref('')

async function simulateAll() {
  isSimulating.value = true
  simulationProgress.value = 0
  simulationPhase.value = 'GROUP STAGE'

  await delay(200)
  const groupResults = simulateGroupStage(MATCHES, TEAMS)
  simulationProgress.value = 30

  for (const [matchId, score] of groupResults) {
    store.setGroupScore(matchId, score.home, score.away)
  }

  await delay(300)
  simulationProgress.value = 50
  simulationPhase.value = 'KNOCKOUT BRACKET'
  await delay(200)

  const knockoutStages = ['r32', 'r16', 'qf', 'sf', '3rd', 'final'] as const
  const stageProgress = [60, 70, 80, 88, 93, 100]

  for (let si = 0; si < knockoutStages.length; si++) {
    const stage = knockoutStages[si]
    simulationPhase.value = stage.toUpperCase()
    const stageMatchIds = MATCHES.filter(m => m.stage === stage).map(m => m.id)

    for (const matchId of stageMatchIds) {
      // Use the bracket composable to resolve team ids from current standings
      // and previously-set results. Re-read the computed each iteration so we
      // pick up results we just wrote (e.g. R32 winners feeding R16).
      const resolved = resolvedMatches.value.find(m => m.id === matchId)
      if (!resolved) continue

      const homeTeamId = resolved.homeTeamId
      const awayTeamId = resolved.awayTeamId

      if (homeTeamId && awayTeamId && TEAMS[homeTeamId] && TEAMS[awayTeamId]) {
        const result = simulateKnockoutMatch(TEAMS[homeTeamId], TEAMS[awayTeamId])
        store.setResult(matchId, {
          score: result.score,
          ...(result.extraTime && { extraTime: result.extraTime }),
          ...(result.penalties && { penalties: result.penalties }),
          winnerId: result.winnerId,
        })
      }
    }

    simulationProgress.value = stageProgress[si]
    await delay(200)
  }

  simulationPhase.value = 'COMPLETE'
  await delay(400)
  isSimulating.value = false
}

/* ── Reset ── */
const showResetConfirm = ref(false)

function executeReset() {
  store.reset()
  for (const key of Object.keys(groupRankings)) delete groupRankings[key]
  for (const key of Object.keys(playoffPicks)) delete playoffPicks[key]
  for (const key of Object.keys(rankingInProgress)) delete rankingInProgress[key]
  thirdPlacePicks.clear()
  manualStep.value = 'groups'
  showResetConfirm.value = false
}

/* ── Export/Import ── */
const importJson = ref('')
const importError = ref('')
const exportSuccess = ref(false)
const importSuccess = ref(false)

async function exportPredictions() {
  const json = store.exportState()
  try {
    await navigator.clipboard.writeText(json)
    exportSuccess.value = true
    setTimeout(() => { exportSuccess.value = false }, 2000)
  } catch {
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'wc26-predictions.json'
    a.click()
    URL.revokeObjectURL(url)
    exportSuccess.value = true
    setTimeout(() => { exportSuccess.value = false }, 2000)
  }
}

function importPredictions() {
  importError.value = ''
  importSuccess.value = false
  if (!importJson.value.trim()) { importError.value = 'Paste JSON first.'; return }
  try {
    store.importState(importJson.value.trim())
    importSuccess.value = true
    importJson.value = ''
    setTimeout(() => { importSuccess.value = false }, 2000)
  } catch (e: unknown) {
    importError.value = e instanceof Error ? e.message : 'Invalid JSON.'
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
</script>

<template>
  <div class="sim">

    <!-- ══ HEADER ══ -->
    <header class="sim__head">
      <h1 class="sim__title">SIMULATE</h1>
      <p class="sim__meta">PICK YOUR CHAMPION</p>
    </header>

    <!-- ══ MODE SELECTOR ══ -->
    <div class="sim__modes">
      <button
        class="sim__mode"
        :class="{ 'sim__mode--active': mode === 'random' }"
        @click="mode = 'random'"
      >
        <span class="sim__mode-title">RANDOM</span>
        <span class="sim__mode-desc">Auto-generate all 104 matches via Poisson engine</span>
      </button>
      <button
        class="sim__mode"
        :class="{ 'sim__mode--active': mode === 'manual' }"
        @click="mode = 'manual'"
      >
        <span class="sim__mode-title">MANUAL PREDICT</span>
        <span class="sim__mode-desc">Rank groups, pick best 3rds, fill the bracket</span>
      </button>
    </div>

    <!-- ══════════════════════════════════════════════════════════
         RANDOM MODE
         ══════════════════════════════════════════════════════════ -->
    <section v-if="mode === 'random'" class="sim__section">
      <button
        class="sim__btn sim__btn--big"
        :disabled="isSimulating"
        @click="simulateAll"
      >
        {{ isSimulating ? 'SIMULATING...' : 'SIMULATE ALL' }}
      </button>

      <div v-if="isSimulating" class="sim__progress">
        <div class="sim__bar">
          <div class="sim__bar-fill" :style="{ width: `${simulationProgress}%` }" />
        </div>
        <div class="sim__bar-meta">
          <span class="sim__phase">{{ simulationPhase }}</span>
          <span class="sim__pct">{{ simulationProgress }}%</span>
        </div>
      </div>
    </section>

    <!-- ══════════════════════════════════════════════════════════
         MANUAL MODE
         ══════════════════════════════════════════════════════════ -->
    <section v-if="mode === 'manual'" class="sim__section">

      <!-- Step indicators -->
      <div class="sim__steps">
        <button
          class="sim__step"
          :class="{
            'sim__step--active': manualStep === 'groups',
            'sim__step--done': allGroupsRanked && manualStep !== 'groups',
          }"
          @click="manualStep = 'groups'"
        >
          <span class="sim__step-num">1</span>
          <span class="sim__step-label">GROUPS</span>
        </button>
        <div class="sim__step-line" />
        <button
          class="sim__step"
          :class="{
            'sim__step--active': manualStep === 'third',
            'sim__step--done': allThirdsPicked && manualStep !== 'third',
            'sim__step--locked': !allGroupsRanked,
          }"
          :disabled="!allGroupsRanked"
          @click="allGroupsRanked && (manualStep = 'third')"
        >
          <span class="sim__step-num">2</span>
          <span class="sim__step-label">BEST 3RD</span>
        </button>
        <div class="sim__step-line" />
        <button
          class="sim__step"
          :class="{
            'sim__step--active': manualStep === 'bracket',
            'sim__step--locked': !allThirdsPicked,
          }"
          :disabled="!allThirdsPicked"
          @click="allThirdsPicked && (manualStep = 'bracket')"
        >
          <span class="sim__step-num">3</span>
          <span class="sim__step-label">BRACKET</span>
        </button>
      </div>

      <!-- ── STEP 1: RANK GROUPS ── -->
      <div v-if="manualStep === 'groups'" class="sim__panel">
        <h2 class="sim__panel-title">RANK EACH GROUP</h2>
        <p class="sim__panel-desc">
          Click teams in order: 1st → 2nd → 3rd → 4th.
          <span class="sim__panel-count">{{ groupsRankedCount }}/12 done</span>
        </p>

        <!-- Group tabs -->
        <div class="sim__group-tabs">
          <button
            v-for="gid in GROUP_IDS"
            :key="gid"
            class="sim__group-tab"
            :class="{
              'sim__group-tab--active': activeGroup === gid,
              'sim__group-tab--done': isGroupDone(gid as GroupId),
            }"
            @click="activeGroup = gid as GroupId"
          >
            {{ gid }}
          </button>
        </div>

        <!-- Active group ranking -->
        <div class="sim__rank-card">
          <div class="sim__rank-header">
            <span class="sim__rank-group">GROUP {{ activeGroup }}</span>
            <button
              v-if="isGroupDone(activeGroup) || rankingInProgress[activeGroup]?.length"
              class="sim__rank-reset"
              @click="startRanking(activeGroup)"
            >
              REDO
            </button>
          </div>

          <div class="sim__rank-teams">
            <button
              v-for="team in getGroupTeams(activeGroup)"
              :key="team.id"
              class="sim__rank-team"
              :class="{
                'sim__rank-team--picked': isTeamRanked(activeGroup, team.id) > 0,
                'sim__rank-team--locked': isGroupDone(activeGroup),
              }"
              :disabled="isGroupDone(activeGroup)"
              @click="pickTeamForRank(activeGroup, team.id)"
            >
              <span
                v-if="isTeamRanked(activeGroup, team.id) > 0"
                class="sim__rank-pos"
              >
                {{ isTeamRanked(activeGroup, team.id) }}
              </span>
              <span class="sim__rank-flag">{{ team.flag }}</span>
              <span class="sim__rank-name">{{ team.name }}</span>
            </button>
          </div>

          <!-- Finished ranking preview -->
          <div v-if="isGroupDone(activeGroup)" class="sim__rank-result">
            <div
              v-for="(tid, i) in groupRankings[activeGroup]"
              :key="tid"
              class="sim__rank-result-row"
            >
              <span class="sim__rank-result-pos" :class="{ 'sim__rank-result-pos--q': i < 2 }">
                {{ i + 1 }}{{ ['st','nd','rd','th'][i] }}
              </span>
              <span class="sim__rank-result-flag">{{ getGroupTeams(activeGroup).find(t => t.id === tid)?.flag }}</span>
              <span class="sim__rank-result-name">{{ getGroupTeams(activeGroup).find(t => t.id === tid)?.name }}</span>
              <span v-if="i < 2" class="sim__rank-result-q">QUALIFIED</span>
              <span v-else-if="i === 2" class="sim__rank-result-q sim__rank-result-q--maybe">3RD PLACE</span>
            </div>
          </div>
        </div>

        <button
          class="sim__btn sim__btn--next"
          :disabled="!allGroupsRanked"
          @click="applyManualPredictions"
        >
          NEXT — PICK BEST 3RD PLACE
        </button>
      </div>

      <!-- ── STEP 3: BEST 3RD PLACE ── -->
      <div v-if="manualStep === 'third'" class="sim__panel">
        <h2 class="sim__panel-title">BEST THIRD-PLACED TEAMS</h2>
        <p class="sim__panel-desc">
          Pick <strong>8 of 12</strong> third-placed teams to advance to the Round of 32.
          <span class="sim__panel-count">{{ thirdPlacePicks.size }}/8 selected</span>
        </p>

        <div class="sim__third-grid">
          <button
            v-for="gid in GROUP_IDS"
            :key="gid"
            class="sim__third-card"
            :class="{
              'sim__third-card--selected': thirdPlacePicks.has(gid as GroupId),
              'sim__third-card--disabled': !thirdPlacePicks.has(gid as GroupId) && thirdPlacePicks.size >= 8,
            }"
            :disabled="!thirdPlacePicks.has(gid as GroupId) && thirdPlacePicks.size >= 8"
            @click="toggleThirdPlace(gid as GroupId)"
          >
            <div class="sim__third-group-label">GROUP {{ gid }}</div>
            <template v-if="getThirdPlaceTeam(gid as GroupId)">
              <span class="sim__third-flag">{{ getThirdPlaceTeam(gid as GroupId)!.flag }}</span>
              <span class="sim__third-name">{{ getThirdPlaceTeam(gid as GroupId)!.name }}</span>
            </template>
            <template v-else>
              <span class="sim__third-name sim__third-name--tbd">TBD</span>
            </template>
            <div
              v-if="thirdPlacePicks.has(gid as GroupId)"
              class="sim__third-badge"
            >
              ADVANCES
            </div>
            <div
              v-else-if="thirdPlacePicks.size >= 8"
              class="sim__third-badge sim__third-badge--out"
            >
              ELIMINATED
            </div>
          </button>
        </div>

        <button
          class="sim__btn sim__btn--next"
          :disabled="!allThirdsPicked"
          @click="applyThirdAndGoToBracket"
        >
          NEXT — PICK BRACKET WINNERS
        </button>
      </div>

      <!-- ── STEP 4: BRACKET ── -->
      <div v-if="manualStep === 'bracket'" class="sim__panel">
        <h2 class="sim__panel-title">PICK YOUR PATH</h2>
        <p class="sim__panel-desc">
          Go to the bracket and click on teams to advance them.
        </p>

        <div class="sim__bracket-stats">
          <div class="sim__bracket-stat">
            <span class="sim__bracket-stat-val">{{ progress.knockoutMatchesPlayed }}/32</span>
            <span class="sim__bracket-stat-lbl">KNOCKOUT DECIDED</span>
          </div>
        </div>

        <button
          class="sim__btn sim__btn--big"
          @click="router.push('/bracket')"
        >
          GO TO BRACKET
        </button>

        <!-- Champion -->
        <div v-if="champion" class="sim__champ">
          <span class="sim__champ-label">YOUR CHAMPION</span>
          <span class="sim__champ-flag">{{ champion.flag }}</span>
          <span class="sim__champ-name">{{ champion.name }}</span>
        </div>
      </div>
    </section>

    <!-- ══════════════════════════════════════════════════════════
         SHARED: SUMMARY + SHARE + RESET
         ══════════════════════════════════════════════════════════ -->

    <!-- Summary -->
    <section v-if="hasAnyPredictions" class="sim__section sim__section--summary">
      <h2 class="sim__section-title">SUMMARY</h2>
      <div class="sim__stats">
        <div class="sim__stat">
          <span class="sim__stat-val">{{ progress.groupsComplete }}/12</span>
          <span class="sim__stat-lbl">GROUPS</span>
        </div>
        <div class="sim__stat">
          <span class="sim__stat-val">{{ progress.totalMatchesPlayed }}/104</span>
          <span class="sim__stat-lbl">MATCHES</span>
        </div>
        <div class="sim__stat">
          <span class="sim__stat-val">{{ progress.teamsQualified }}/32</span>
          <span class="sim__stat-lbl">QUALIFIED</span>
        </div>
        <div v-if="champion" class="sim__stat sim__stat--champ">
          <span class="sim__stat-val">{{ champion.flag }} {{ champion.shortName ?? champion.name }}</span>
          <span class="sim__stat-lbl">CHAMPION</span>
        </div>
      </div>
    </section>

    <!-- Share -->
    <section class="sim__section sim__section--share">
      <div class="sim__share-row">
        <button
          class="sim__btn sim__btn--outline"
          :disabled="!hasAnyPredictions"
          @click="exportPredictions"
        >
          {{ exportSuccess ? 'COPIED' : 'EXPORT' }}
        </button>
        <div class="sim__import">
          <textarea
            v-model="importJson"
            class="sim__import-input"
            placeholder="Paste JSON..."
            rows="2"
          />
          <button class="sim__btn sim__btn--outline sim__btn--sm" @click="importPredictions">
            {{ importSuccess ? 'DONE' : 'IMPORT' }}
          </button>
          <p v-if="importError" class="sim__error">{{ importError }}</p>
        </div>
      </div>
    </section>

    <!-- Reset -->
    <section class="sim__section">
      <button
        class="sim__btn sim__btn--outline sim__btn--danger"
        :disabled="!hasAnyPredictions"
        @click="showResetConfirm = true"
      >
        RESET ALL
      </button>

      <div v-if="showResetConfirm" class="sim__modal-overlay" @click.self="showResetConfirm = false">
        <div class="sim__modal">
          <h3 class="sim__modal-title">CONFIRM RESET</h3>
          <p class="sim__modal-text">Clear all {{ progress.totalMatchesPlayed }} predictions?</p>
          <div class="sim__modal-actions">
            <button class="sim__btn sim__btn--big sim__btn--sm" @click="executeReset">RESET</button>
            <button class="sim__btn sim__btn--outline sim__btn--sm" @click="showResetConfirm = false">CANCEL</button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ══ Layout ══ */
.sim {
  padding: 80px var(--sp-6) var(--sp-16);
  max-width: 860px;
  margin: 0 auto;
}

/* ══ Header ══ */
.sim__head { margin-bottom: var(--sp-8); }
.sim__title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  line-height: 1;
  color: var(--white);
  animation: wipeIn 0.6s var(--ease-out) both;
}
.sim__meta {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.25em;
  color: var(--white-dim);
  margin-top: var(--sp-2);
}

/* ══ Mode selector ══ */
.sim__modes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--sp-3);
  margin-bottom: var(--sp-8);
}
.sim__mode {
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  padding: var(--sp-5) var(--sp-5);
  cursor: pointer;
  text-align: left;
  transition: all var(--duration-fast) var(--ease-out);
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}
.sim__mode:hover { border-color: var(--vermillion-dim); }
.sim__mode--active {
  border-left: 3px solid var(--vermillion);
  background: var(--surface-elevated);
}
.sim__mode-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  color: var(--white);
}
.sim__mode-desc {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--white-dim);
  line-height: 1.4;
}

/* ══ Sections ══ */
.sim__section {
  padding: var(--sp-6) 0;
  border-bottom: 1px solid var(--white-ghost);
}
.sim__section:last-child { border-bottom: none; }
.sim__section-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: var(--white);
  margin-bottom: var(--sp-4);
}

/* ══ Buttons ══ */
.sim__btn {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  letter-spacing: 0.08em;
  padding: var(--sp-3) var(--sp-6);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}
.sim__btn:disabled { opacity: 0.3; cursor: not-allowed; }
.sim__btn--big {
  background: var(--vermillion);
  color: var(--bg);
  border: 2px solid var(--vermillion);
  font-size: var(--text-xl);
  padding: var(--sp-4) var(--sp-8);
}
.sim__btn--big:hover:not(:disabled) {
  background: var(--white);
  color: var(--bg);
  border-color: var(--white);
}
.sim__btn--next {
  background: var(--vermillion);
  color: var(--bg);
  border: 2px solid var(--vermillion);
  margin-top: var(--sp-6);
  display: block;
  width: 100%;
}
.sim__btn--next:hover:not(:disabled) {
  background: var(--white);
  border-color: var(--white);
}
.sim__btn--outline {
  background: transparent;
  color: var(--white);
  border: 1px solid var(--white-ghost);
}
.sim__btn--outline:hover:not(:disabled) {
  border-color: var(--vermillion);
  color: var(--vermillion);
}
.sim__btn--sm { font-size: var(--text-sm); padding: var(--sp-2) var(--sp-4); }
.sim__btn--danger:hover:not(:disabled) {
  border-color: var(--loss);
  color: var(--loss);
}

/* ══ Progress bar ══ */
.sim__progress { margin-top: var(--sp-5); }
.sim__bar { width: 100%; height: 2px; background: var(--white-ghost); }
.sim__bar-fill { height: 100%; background: var(--vermillion); transition: width 0.3s var(--ease-out); }
.sim__bar-meta { display: flex; justify-content: space-between; margin-top: var(--sp-2); }
.sim__phase {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  color: var(--white-dim);
}
.sim__pct {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--vermillion);
  font-variant-numeric: tabular-nums;
}

/* ══ Step indicators ══ */
.sim__steps {
  display: flex;
  align-items: center;
  gap: 0;
  margin-bottom: var(--sp-6);
}
.sim__step {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  background: none;
  border: none;
  color: var(--white-dim);
  cursor: pointer;
  padding: var(--sp-2) var(--sp-3);
  transition: color var(--duration-fast) var(--ease-out);
}
.sim__step:hover:not(:disabled) { color: var(--white); }
.sim__step--active { color: var(--vermillion); }
.sim__step--active .sim__step-num {
  background: var(--vermillion);
  color: var(--bg);
}
.sim__step--done { color: var(--white); }
.sim__step--done .sim__step-num {
  background: var(--white);
  color: var(--bg);
}
.sim__step--locked { opacity: 0.25; cursor: not-allowed; }
.sim__step-num {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  border: 1px solid currentColor;
  flex-shrink: 0;
}
.sim__step-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  white-space: nowrap;
}
.sim__step-line {
  flex: 1;
  height: 1px;
  background: var(--white-ghost);
  margin: 0 var(--sp-1);
  min-width: 8px;
}

/* ══ Panel ══ */
.sim__panel { animation: fadeSlideUp 0.3s var(--ease-out) both; }
.sim__panel-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: var(--white);
  margin-bottom: var(--sp-1);
}
.sim__panel-desc {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--white-dim);
  margin-bottom: var(--sp-5);
}
.sim__panel-count {
  font-family: var(--font-mono);
  color: var(--vermillion);
}

/* ══ Playoff picker ══ */
.sim__playoff-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--sp-4);
}
.sim__playoff-slot {
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  padding: var(--sp-4);
}
.sim__playoff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--sp-3);
}
.sim__playoff-name {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  color: var(--white-dim);
}
.sim__playoff-group {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  color: var(--vermillion);
}
.sim__playoff-options {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.sim__playoff-pick {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  background: none;
  border: 1px solid var(--white-ghost);
  color: var(--white-dim);
  padding: var(--sp-2) var(--sp-3);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}
.sim__playoff-pick:hover {
  border-color: var(--vermillion-dim);
  color: var(--white);
}
.sim__playoff-pick--selected {
  border-color: var(--vermillion);
  color: var(--white);
  background: var(--vermillion-ghost);
  border-left: 3px solid var(--vermillion);
}
.sim__playoff-flag { font-size: 18px; line-height: 1; }
.sim__playoff-team {
  font-family: var(--font-body);
  font-size: var(--text-sm);
}

/* ══ Group ranking ══ */
.sim__group-tabs {
  display: flex;
  gap: var(--sp-1);
  margin-bottom: var(--sp-4);
  flex-wrap: wrap;
}
.sim__group-tab {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid var(--white-ghost);
  color: var(--white-dim);
  font-family: var(--font-display);
  font-size: var(--text-lg);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}
.sim__group-tab:hover { border-color: var(--vermillion-dim); color: var(--white); }
.sim__group-tab--active {
  background: var(--vermillion);
  color: var(--bg);
  border-color: var(--vermillion);
}
.sim__group-tab--done {
  border-color: var(--white);
  color: var(--white);
}
.sim__group-tab--done.sim__group-tab--active {
  background: var(--vermillion);
  border-color: var(--vermillion);
  color: var(--bg);
}

.sim__rank-card {
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  padding: var(--sp-5);
}
.sim__rank-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--sp-4);
}
.sim__rank-group {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  color: var(--white);
}
.sim__rank-reset {
  background: none;
  border: 1px solid var(--white-ghost);
  color: var(--white-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  padding: var(--sp-1) var(--sp-3);
  cursor: pointer;
}
.sim__rank-reset:hover { border-color: var(--vermillion); color: var(--vermillion); }

.sim__rank-teams {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.sim__rank-team {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  background: none;
  border: 1px solid var(--white-ghost);
  color: var(--white);
  padding: var(--sp-3) var(--sp-4);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}
.sim__rank-team:hover:not(:disabled) {
  border-color: var(--vermillion-dim);
  background: var(--vermillion-ghost);
}
.sim__rank-team--picked {
  border-color: var(--vermillion);
  background: var(--vermillion-ghost);
  border-left: 3px solid var(--vermillion);
}
.sim__rank-team--locked {
  cursor: default;
  opacity: 0.7;
}
.sim__rank-pos {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--vermillion);
  color: var(--bg);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  flex-shrink: 0;
}
.sim__rank-flag { font-size: 22px; line-height: 1; }
.sim__rank-name {
  font-family: var(--font-body);
  font-size: var(--text-base);
}

/* Ranking result preview */
.sim__rank-result {
  margin-top: var(--sp-4);
  padding-top: var(--sp-4);
  border-top: 1px solid var(--white-ghost);
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.sim__rank-result-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}
.sim__rank-result-pos {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--white-dim);
  width: 32px;
}
.sim__rank-result-pos--q { color: var(--vermillion); }
.sim__rank-result-flag { font-size: 16px; }
.sim__rank-result-name {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--white);
  flex: 1;
}
.sim__rank-result-q {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.15em;
  color: var(--vermillion);
}
.sim__rank-result-q--maybe { color: var(--white-dim); }

/* ══ Best 3rd place picker ══ */
.sim__third-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--sp-3);
}
.sim__third-card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  padding: var(--sp-4);
  cursor: pointer;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  transition: all var(--duration-fast) var(--ease-out);
}
.sim__third-card:hover:not(:disabled) {
  border-color: var(--vermillion-dim);
  background: var(--surface-elevated);
}
.sim__third-card--selected {
  border-color: var(--vermillion);
  background: var(--vermillion-ghost);
  border-left: 3px solid var(--vermillion);
}
.sim__third-card--disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.sim__third-group-label {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  color: var(--white-dim);
  letter-spacing: 0.08em;
}
.sim__third-flag {
  font-size: 28px;
  line-height: 1;
}
.sim__third-name {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--white);
}
.sim__third-name--tbd {
  color: var(--white-dim);
}
.sim__third-badge {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.15em;
  color: var(--vermillion);
  margin-top: var(--sp-1);
}
.sim__third-badge--out {
  color: var(--loss);
}

/* ══ Bracket step ══ */
.sim__bracket-stats {
  margin-bottom: var(--sp-5);
}
.sim__bracket-stat {
  display: flex;
  align-items: baseline;
  gap: var(--sp-2);
}
.sim__bracket-stat-val {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: var(--white);
}
.sim__bracket-stat-lbl {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  color: var(--white-dim);
}

/* Champion display */
.sim__champ {
  margin-top: var(--sp-8);
  text-align: center;
  animation: fadeSlideUp 0.4s var(--ease-out) both;
}
.sim__champ-label {
  display: block;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.25em;
  color: var(--vermillion);
  margin-bottom: var(--sp-3);
}
.sim__champ-flag {
  font-size: 64px;
  line-height: 1;
  display: block;
  margin-bottom: var(--sp-2);
}
.sim__champ-name {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  color: var(--white);
  display: block;
}

/* ══ Summary stats ══ */
.sim__stats {
  display: flex;
  gap: var(--sp-6);
  flex-wrap: wrap;
}
.sim__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.sim__stat-val {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: var(--white);
}
.sim__stat--champ .sim__stat-val { color: var(--vermillion); }
.sim__stat-lbl {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.15em;
  color: var(--white-dim);
}

/* ══ Share ══ */
.sim__share-row {
  display: flex;
  gap: var(--sp-4);
  align-items: flex-start;
}
.sim__import {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.sim__import-input {
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--white-ghost);
  color: var(--white);
  font-family: var(--font-mono);
  font-size: 11px;
  padding: var(--sp-2);
  resize: none;
}
.sim__import-input:focus { outline: none; border-color: var(--vermillion); }
.sim__import-input::placeholder { color: var(--white-dim); }
.sim__error {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--loss);
}

/* ══ Modal ══ */
.sim__modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.8);
  z-index: var(--z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
}
.sim__modal {
  background: var(--surface);
  border: 1px solid var(--white-ghost);
  padding: var(--sp-6);
  max-width: 360px;
  width: 90%;
  animation: fadeSlideUp 0.3s var(--ease-out) both;
}
.sim__modal-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  color: var(--vermillion);
  margin-bottom: var(--sp-2);
}
.sim__modal-text {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  color: var(--white-dim);
  margin-bottom: var(--sp-5);
}
.sim__modal-actions { display: flex; gap: var(--sp-3); }

/* ══ Responsive ══ */
@media (max-width: 768px) {
  .sim { padding: 72px var(--sp-4) var(--sp-12); }
  .sim__modes { grid-template-columns: 1fr; }
  .sim__playoff-grid { grid-template-columns: 1fr; }
  .sim__third-grid { grid-template-columns: repeat(3, 1fr); }
  .sim__share-row { flex-direction: column; }
  .sim__stats { flex-direction: column; }
  .sim__steps { flex-wrap: wrap; }
}

@media (max-width: 480px) {
  .sim__third-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
