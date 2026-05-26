/**
 * Vue composable for reactive group-stage standings.
 *
 * Pulls match data from the Pinia tournament store and recalculates
 * standings whenever a match result changes, using the FIFA tiebreaker
 * algorithm from `@/utils/tiebreakers`.
 */

import { computed } from 'vue'
import type { GroupId, GroupStanding } from '@/types'
import { calculateGroupStandings } from '@/utils/tiebreakers'
import { useTournamentStore } from '@/stores/tournament'

/**
 * Provide reactive standings for a single group.
 *
 * @param groupId  The group to calculate standings for (A-L).
 * @returns An object with:
 *   - `standings` -- a computed ref of the 4-team sorted standings array.
 *   - `isComplete` -- a computed boolean indicating all 6 matches have results.
 */
export function useGroupStandings(groupId: GroupId) {
  const store = useTournamentStore()

  const standings = computed<GroupStanding[]>(() => {
    // Merge live results into the static schedule so the tiebreaker
    // algorithm sees the user's predictions / simulated scores.
    const groupMatches = store.matches
      .filter((m) => m.stage === 'group' && m.group === groupId)
      .map((m) => {
        const result = store.results.get(m.id)
        return result ? { ...m, result } : m
      })

    const fifaRankings: Record<string, number> = {}
    for (const team of Object.values(store.teams)) {
      fifaRankings[team.id] = team.fifaRanking
    }

    return calculateGroupStandings(groupId, groupMatches, fifaRankings)
  })

  const isComplete = computed<boolean>(() => {
    let count = 0
    for (const m of store.matches) {
      if (m.stage === 'group' && m.group === groupId && store.results.has(m.id)) {
        count++
      }
    }
    return count >= 6
  })

  return { standings, isComplete }
}
