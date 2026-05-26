/**
 * Vue composable for the knockout bracket.
 *
 * Resolves abstract bracket references (group positions, match winners/losers,
 * third-place pool assignments) into concrete team ids and human-readable
 * labels. Also provides computed arrays for each knockout round and the
 * left/right halves of the bracket for visual layout.
 *
 * The most complex part is third-place pool resolution. The 2026 World Cup
 * has 12 groups and 8 qualifying third-place spots. Depending on which 8
 * groups produce qualifying third-place teams, the bracket slots are
 * assigned according to FIFA's Annex C lookup table.
 */

import { computed } from 'vue'
import type {
  Match,
  ResolvedMatch,
  BracketRef,
  GroupId,
  GroupStanding,
  ThirdPlaceCombination,
} from '@/types'
import { useTournamentStore } from '@/stores/tournament'
import { useThirdPlace } from '@/composables/useThirdPlace'
import { calculateGroupStandings } from '@/utils/tiebreakers'

// ---------------------------------------------------------------------------
// Third-place combination lookup table (FIFA Annex C)
//
// For the 2026 format with 12 groups and 8 qualifying 3rd-place teams,
// there are C(12,8) = 495 possible combinations. Since the schedule data
// uses `thirdPlacePool` strings on each R32 slot to indicate candidate
// groups, we resolve dynamically: for each R32 match with a third-place
// pool, we pick the qualifying group from the pool that hasn't been
// assigned to a higher-priority slot yet.
//
// The assignment priority is determined by match id order (lower match id
// gets first pick from its pool).
// ---------------------------------------------------------------------------

/**
 * Resolve which specific group's third-place team fills each R32 third-place
 * slot.
 *
 * The 2026 format has 8 R32 third-place slots and 8 qualifying groups out of
 * 12. Each slot defines a 5-group "pool" of eligible source groups. We must
 * pick exactly one qualifying group per slot so every slot is filled.
 *
 * A naive greedy walk by match id can fail: an early slot may consume the
 * only candidate a later slot has. We solve the matching with backtracking
 * which guarantees a valid assignment whenever one exists.
 */
function resolveThirdPlaceAssignments(
  knockoutMatches: Match[],
  qualifyingGroups: GroupId[],
): Map<number, GroupId> {
  const slots: { matchId: number; pool: GroupId[] }[] = []

  for (const match of knockoutMatches) {
    if (match.stage !== 'r32') continue
    for (const side of ['homeTeam', 'awayTeam'] as const) {
      const slot = match[side]
      if (typeof slot === 'object' && slot.thirdPlacePool) {
        const pool = slot.thirdPlacePool.split('/') as GroupId[]
        slots.push({ matchId: match.id, pool })
      }
    }
  }

  slots.sort((a, b) => a.matchId - b.matchId)

  const qualifyingSet = new Set(qualifyingGroups)
  const used = new Set<GroupId>()
  const assignments = new Map<number, GroupId>()

  function search(idx: number): boolean {
    if (idx === slots.length) return true
    const slot = slots[idx]
    for (const g of slot.pool) {
      if (qualifyingSet.has(g) && !used.has(g)) {
        used.add(g)
        assignments.set(slot.matchId, g)
        if (search(idx + 1)) return true
        used.delete(g)
        assignments.delete(slot.matchId)
      }
    }
    return false
  }

  search(0)
  return assignments
}

// ---------------------------------------------------------------------------
// Label generation
// ---------------------------------------------------------------------------

function bracketRefLabel(ref: BracketRef): string {
  switch (ref.type) {
    case 'group-position': {
      if (ref.thirdPlacePool) {
        return `3rd ${ref.thirdPlacePool}`
      }
      if (ref.groupId && ref.position) {
        const posLabel = ref.position === 1 ? '1' : ref.position === 2 ? '2' : '3'
        return `${posLabel}${ref.groupId}`
      }
      return 'TBD'
    }
    case 'winner':
      return `W${ref.matchId}`
    case 'loser':
      return `L${ref.matchId}`
    default:
      return 'TBD'
  }
}

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

export function useBracket() {
  const store = useTournamentStore()
  const { qualifyingGroups } = useThirdPlace()

  /**
   * Compute group standings for all groups (needed for resolving group-position refs).
   * Merges live results from `store.results` into each match before running the tiebreaker.
   */
  const allGroupStandings = computed<Map<GroupId, GroupStanding[]>>(() => {
    const fifaRankings: Record<string, number> = {}
    for (const team of Object.values(store.teams)) {
      fifaRankings[team.id] = team.fifaRanking
    }

    const map = new Map<GroupId, GroupStanding[]>()
    const groups: GroupId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
    for (const groupId of groups) {
      const groupMatches = store.matches
        .filter((m) => m.stage === 'group' && m.group === groupId)
        .map((m) => {
          const result = store.results.get(m.id)
          return result ? { ...m, result } : m
        })
      map.set(groupId, calculateGroupStandings(groupId, groupMatches, fifaRankings))
    }
    return map
  })

  /**
   * Match lookup by id, with stored results merged in. Used to resolve
   * `{type:'winner'}` / `{type:'loser'}` refs in the knockout bracket.
   */
  const matchById = computed<Map<number, Match>>(() => {
    const map = new Map<number, Match>()
    for (const m of store.matches) {
      const result = store.results.get(m.id)
      map.set(m.id, result ? { ...m, result } : m)
    }
    return map
  })

  /**
   * Third-place slot assignments: matchId -> groupId.
   */
  const thirdPlaceAssignments = computed<Map<number, GroupId>>(() => {
    const knockoutMatches = store.matches.filter((m) => m.stage === 'r32')
    return resolveThirdPlaceAssignments(knockoutMatches, qualifyingGroups.value)
  })

  /**
   * Resolve a single BracketRef to a concrete team id (or null if unresolved).
   */
  function resolveRef(ref: BracketRef, matchId: number): string | null {
    switch (ref.type) {
      case 'group-position': {
        if (ref.thirdPlacePool) {
          // Use the third-place assignment for this match
          const assignedGroup = thirdPlaceAssignments.value.get(matchId)
          if (!assignedGroup) return null

          const standings = allGroupStandings.value.get(assignedGroup)
          if (!standings) return null

          const third = standings.find((s) => s.position === 3)
          return third?.teamId ?? null
        }

        if (ref.groupId && ref.position) {
          const standings = allGroupStandings.value.get(ref.groupId)
          if (!standings) return null

          // Require all 6 group matches to be played before resolving
          let completedCount = 0
          for (const m of store.matches) {
            if (m.stage === 'group' && m.group === ref.groupId && store.results.has(m.id)) {
              completedCount++
            }
          }
          if (completedCount < 6) return null

          const team = standings.find((s) => s.position === ref.position)
          return team?.teamId ?? null
        }

        return null
      }

      case 'winner': {
        if (!ref.matchId) return null
        const referencedMatch = matchById.value.get(ref.matchId)
        if (!referencedMatch?.result) return null
        const winnerId = referencedMatch.result.winnerId

        // Handle positional winners ('home'/'away') from legacy paths
        if (winnerId === 'home' || winnerId === 'away') {
          const slot = winnerId === 'home' ? referencedMatch.homeTeam : referencedMatch.awayTeam
          return typeof slot === 'string'
            ? slot
            : resolveRef(slot as BracketRef, referencedMatch.id)
        }
        return winnerId
      }

      case 'loser': {
        if (!ref.matchId) return null
        const referencedMatch = matchById.value.get(ref.matchId)
        if (!referencedMatch?.result) return null

        const homeId = typeof referencedMatch.homeTeam === 'string'
          ? referencedMatch.homeTeam
          : resolveRef(referencedMatch.homeTeam as BracketRef, referencedMatch.id)
        const awayId = typeof referencedMatch.awayTeam === 'string'
          ? referencedMatch.awayTeam
          : resolveRef(referencedMatch.awayTeam as BracketRef, referencedMatch.id)

        let winnerId = referencedMatch.result.winnerId
        if (winnerId === 'home') winnerId = homeId ?? winnerId
        else if (winnerId === 'away') winnerId = awayId ?? winnerId

        if (homeId && homeId !== winnerId) return homeId
        if (awayId && awayId !== winnerId) return awayId
        return null
      }

      default:
        return null
    }
  }

  /**
   * Resolve a TeamSlot (string or BracketRef) into a team id and label.
   */
  function resolveSlot(
    slot: string | BracketRef,
    matchId: number,
  ): { teamId: string | null; label: string } {
    if (typeof slot === 'string') {
      // Already a concrete team id
      const team = store.teams[slot]
      return {
        teamId: slot,
        label: team?.name ?? slot,
      }
    }

    const teamId = resolveRef(slot, matchId)
    if (teamId) {
      const team = store.teams[teamId]
      return {
        teamId,
        label: team?.name ?? teamId,
      }
    }

    return {
      teamId: null,
      label: bracketRefLabel(slot),
    }
  }

  /**
   * All knockout matches resolved with concrete team ids and labels.
   * Pulls each match's result from `store.results` so the bracket UI can
   * render scores and downstream `{type:'winner'}` refs can be resolved.
   */
  const resolvedMatches = computed<ResolvedMatch[]>(() => {
    const knockoutMatches = store.matches.filter((m) => m.stage !== 'group')

    return knockoutMatches.map((match): ResolvedMatch => {
      const home = resolveSlot(match.homeTeam, match.id)
      const away = resolveSlot(match.awayTeam, match.id)
      const result = store.results.get(match.id)

      return {
        id: match.id,
        stage: match.stage,
        venueId: match.venueId,
        dateTimeUTC: match.dateTimeUTC,
        result,
        homeTeamId: home.teamId,
        awayTeamId: away.teamId,
        homeTeamLabel: home.label,
        awayTeamLabel: away.label,
      }
    })
  })

  // ── Round-level computed refs ───────────────────────────────────

  const r32 = computed(() =>
    resolvedMatches.value.filter((m) => m.stage === 'r32'),
  )

  const r16 = computed(() =>
    resolvedMatches.value.filter((m) => m.stage === 'r16'),
  )

  const qf = computed(() =>
    resolvedMatches.value.filter((m) => m.stage === 'qf'),
  )

  const sf = computed(() =>
    resolvedMatches.value.filter((m) => m.stage === 'sf'),
  )

  const thirdPlace = computed(() =>
    resolvedMatches.value.find((m) => m.stage === '3rd') ?? null,
  )

  const final = computed(() =>
    resolvedMatches.value.find((m) => m.stage === 'final') ?? null,
  )

  // ── Bracket sides ──────────────────────────────────────────────
  // R32 ids are listed in *visual* pairing order, not match-id order, so
  // each consecutive pair in the column maps to one R16 match. With this
  // order the connecting lines run straight across instead of crossing.
  //
  // Left half (path to SF1 = M101):
  //   R32 pairs   →  R16    →  QF    →  SF
  //   M74, M77    →  M89  ┐
  //   M73, M75    →  M90  ┴→ M97  ┐
  //   M76, M78    →  M91  ┐       │
  //   M79, M80    →  M92  ┴→ M99  ┴→ M101
  //
  // Right half (path to SF2 = M102):
  //   M83, M84    →  M93  ┐
  //   M81, M82    →  M94  ┴→ M98  ┐
  //   M86, M88    →  M95  ┐       │
  //   M85, M87    →  M96  ┴→ M100 ┴→ M102

  const LEFT_R32_IDS = [74, 77, 73, 75, 76, 78, 79, 80]
  const LEFT_R16_IDS = [89, 90, 91, 92]
  const LEFT_QF_IDS = [97, 99]
  const LEFT_SF_IDS = [101]

  const RIGHT_R32_IDS = [83, 84, 81, 82, 86, 88, 85, 87]
  const RIGHT_R16_IDS = [93, 94, 95, 96]
  const RIGHT_QF_IDS = [98, 100]
  const RIGHT_SF_IDS = [102]

  /**
   * Resolve a sequence of match ids into ResolvedMatch entries while
   * preserving the order of the input array. A plain `.filter().includes()`
   * would re-sort the result back to match-id order, which would scramble
   * the carefully chosen visual pairing order above.
   */
  function pickInOrder(ids: readonly number[]): ResolvedMatch[] {
    const lookup = new Map<number, ResolvedMatch>()
    for (const m of resolvedMatches.value) lookup.set(m.id, m)
    const result: ResolvedMatch[] = []
    for (const id of ids) {
      const m = lookup.get(id)
      if (m) result.push(m)
    }
    return result
  }

  const leftSide = computed(() => ({
    r32: pickInOrder(LEFT_R32_IDS),
    r16: pickInOrder(LEFT_R16_IDS),
    qf: pickInOrder(LEFT_QF_IDS),
    sf: pickInOrder(LEFT_SF_IDS),
  }))

  const rightSide = computed(() => ({
    r32: pickInOrder(RIGHT_R32_IDS),
    r16: pickInOrder(RIGHT_R16_IDS),
    qf: pickInOrder(RIGHT_QF_IDS),
    sf: pickInOrder(RIGHT_SF_IDS),
  }))

  return {
    /** All knockout matches with resolved team ids and labels. */
    resolvedMatches,

    /** Round of 32 matches (16 matches). */
    r32,

    /** Round of 16 matches (8 matches). */
    r16,

    /** Quarterfinal matches (4 matches). */
    qf,

    /** Semifinal matches (2 matches). */
    sf,

    /** Third-place play-off match (or null). */
    thirdPlace,

    /** Final match (or null). */
    final,

    /** Left half of the bracket (path to SF1). */
    leftSide,

    /** Right half of the bracket (path to SF2). */
    rightSide,
  }
}
