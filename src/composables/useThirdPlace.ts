/**
 * Vue composable for third-place ranking logic.
 *
 * In the 2026 FIFA World Cup, 8 of the 12 third-placed group finishers
 * advance to the Round of 32. This composable computes which third-place
 * teams qualify by pulling standings from the tournament store and applying
 * the simplified cross-group ranking (no head-to-head across groups).
 *
 * When the store has `manualThirdPlaceGroups` set (manual predict mode),
 * those picks override the auto-computed ranking entirely.
 */

import { computed } from 'vue'
import type { GroupId, GroupStanding } from '@/types'
import { calculateGroupStandings, rankThirdPlacedTeams } from '@/utils/tiebreakers'
import { useTournamentStore } from '@/stores/tournament'

/** All 12 group identifiers. */
const ALL_GROUPS: GroupId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

export function useThirdPlace() {
  const store = useTournamentStore()

  /**
   * Compute standings for every group, keyed by GroupId.
   */
  const allGroupStandings = computed<Map<GroupId, GroupStanding[]>>(() => {
    const fifaRankings: Record<string, number> = {}
    for (const team of Object.values(store.teams)) {
      fifaRankings[team.id] = team.fifaRanking
    }

    const map = new Map<GroupId, GroupStanding[]>()
    for (const groupId of ALL_GROUPS) {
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
   * All 12 third-place teams ranked from best to worst.
   * The first 8 have `status: '3rd-qualified'`.
   */
  const rankedThirdPlace = computed<GroupStanding[]>(() => {
    const fifaRankings: Record<string, number> = {}
    for (const team of Object.values(store.teams)) {
      fifaRankings[team.id] = team.fifaRanking
    }
    return rankThirdPlacedTeams(allGroupStandings.value, fifaRankings)
  })

  /**
   * The group ids whose third-place finisher qualifies (top 8),
   * sorted alphabetically for deterministic bracket assignment.
   *
   * When `manualThirdPlaceGroups` is set in the store (manual predict
   * mode), those picks override the auto-computed ranking.
   */
  const qualifyingGroups = computed<GroupId[]>(() => {
    // Manual override takes precedence
    if (store.manualThirdPlaceGroups.length === 8) {
      return [...store.manualThirdPlaceGroups].sort()
    }

    const qualifying = rankedThirdPlace.value
      .filter((s) => s.status === '3rd-qualified')
      .map((s) => {
        // Find which group this team belongs to
        for (const [groupId, standings] of allGroupStandings.value) {
          if (standings.some((st) => st.teamId === s.teamId && st.position === 3)) {
            return groupId
          }
        }
        return null
      })
      .filter((g): g is GroupId => g !== null)

    return qualifying.sort()
  })

  return {
    /** Ranked array of all 12 third-place finishers. */
    rankedThirdPlace,

    /** Alphabetically sorted group ids whose 3rd-place team qualifies. */
    qualifyingGroups,
  }
}
