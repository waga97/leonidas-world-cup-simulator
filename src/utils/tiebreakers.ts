/**
 * FIFA group-stage tiebreaker algorithm for the 2026 World Cup simulator.
 *
 * Implements the full FIFA ranking procedure:
 *   1. Points (3 for win, 1 for draw)
 *   2. Goal difference
 *   3. Goals scored
 *   4. Head-to-head mini-table among tied teams
 *   5. FIFA ranking as ultimate tiebreaker
 *
 * Also handles the 2026-specific logic of ranking the 12 third-placed
 * teams across groups to determine the best 8 that advance.
 */

import type { GroupStanding, Match, GroupId } from '@/types'

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

interface StandingAccumulator {
  teamId: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
  fifaRanking: number
}

/**
 * Build a blank accumulator for every team in `teamIds`.
 */
function emptyAccumulators(
  teamIds: string[],
  fifaRankings: Record<string, number>,
): Map<string, StandingAccumulator> {
  const map = new Map<string, StandingAccumulator>()
  for (const id of teamIds) {
    map.set(id, {
      teamId: id,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      fifaRanking: fifaRankings[id] ?? 999,
    })
  }
  return map
}

/**
 * Accumulate results from a set of matches into the accumulators.
 * Only considers matches where BOTH teams are in the accumulator map
 * (important for H2H mini-table) and that have a result.
 */
function accumulateMatches(
  accumulators: Map<string, StandingAccumulator>,
  matches: Match[],
): void {
  for (const match of matches) {
    if (!match.result) continue

    const homeId = match.homeTeam as string
    const awayId = match.awayTeam as string

    const home = accumulators.get(homeId)
    const away = accumulators.get(awayId)
    if (!home || !away) continue

    const { score } = match.result

    home.played++
    away.played++

    home.goalsFor += score.home
    home.goalsAgainst += score.away
    away.goalsFor += score.away
    away.goalsAgainst += score.home

    if (score.home > score.away) {
      home.won++
      home.points += 3
      away.lost++
    } else if (score.home < score.away) {
      away.won++
      away.points += 3
      home.lost++
    } else {
      home.drawn++
      home.points += 1
      away.drawn++
      away.points += 1
    }
  }

  for (const acc of accumulators.values()) {
    acc.goalDifference = acc.goalsFor - acc.goalsAgainst
  }
}

/**
 * Basic comparison: Points desc -> GD desc -> GF desc -> FIFA ranking asc.
 * Returns negative if `a` should rank higher (come first).
 */
function basicCompare(a: StandingAccumulator, b: StandingAccumulator): number {
  if (b.points !== a.points) return b.points - a.points
  if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference
  if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor
  // Lower FIFA ranking number = better
  return a.fifaRanking - b.fifaRanking
}

/**
 * Group consecutive teams that are still equal under `basicCompare`.
 * Returns arrays of tied groups in their original order.
 */
function groupTiedTeams(sorted: StandingAccumulator[]): StandingAccumulator[][] {
  const groups: StandingAccumulator[][] = []
  let current: StandingAccumulator[] = [sorted[0]]

  for (let i = 1; i < sorted.length; i++) {
    if (basicCompare(current[0], sorted[i]) === 0) {
      current.push(sorted[i])
    } else {
      groups.push(current)
      current = [sorted[i]]
    }
  }
  groups.push(current)
  return groups
}

/**
 * Apply head-to-head tiebreaker among a set of tied teams.
 * Recalculates a mini-table considering only matches between the tied teams,
 * then sorts by the same criteria (Pts -> GD -> GF -> FIFA ranking).
 */
function resolveH2H(
  tiedTeams: StandingAccumulator[],
  groupMatches: Match[],
  fifaRankings: Record<string, number>,
): StandingAccumulator[] {
  if (tiedTeams.length <= 1) return tiedTeams

  const tiedIds = tiedTeams.map((t) => t.teamId)
  const miniAccumulators = emptyAccumulators(tiedIds, fifaRankings)

  // Only consider matches between the tied teams
  const h2hMatches = groupMatches.filter((m) => {
    const hId = m.homeTeam as string
    const aId = m.awayTeam as string
    return tiedIds.includes(hId) && tiedIds.includes(aId)
  })

  accumulateMatches(miniAccumulators, h2hMatches)

  const miniSorted = Array.from(miniAccumulators.values()).sort(basicCompare)

  // If the H2H mini-table still cannot separate some teams, they remain
  // sorted by FIFA ranking (the final step in basicCompare already handles that).
  return miniSorted
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Calculate group standings for a single group given its matches.
 *
 * Sorting follows FIFA regulations:
 *   1. Points (desc)
 *   2. Goal difference (desc)
 *   3. Goals scored (desc)
 *   4. Head-to-head record among tied teams (mini-table, same criteria)
 *   5. FIFA/Coca-Cola World Ranking (asc, lower = better)
 *
 * @param groupId  The group identifier (A-L).
 * @param matches  All matches for the group (should be 6 in total).
 * @param fifaRankings  Map of teamId -> FIFA ranking number.
 * @returns Sorted array of 4 standings with `position` and `status` assigned.
 */
export function calculateGroupStandings(
  groupId: GroupId,
  matches: Match[],
  fifaRankings: Record<string, number> = {},
): GroupStanding[] {
  // Collect team ids from the matches
  const teamIdSet = new Set<string>()
  for (const m of matches) {
    if (typeof m.homeTeam === 'string') teamIdSet.add(m.homeTeam)
    if (typeof m.awayTeam === 'string') teamIdSet.add(m.awayTeam)
  }
  const teamIds = Array.from(teamIdSet)

  // Build accumulators and process match results
  const accumulators = emptyAccumulators(teamIds, fifaRankings)
  accumulateMatches(accumulators, matches)

  // Initial sort by basic criteria
  const sorted = Array.from(accumulators.values()).sort(basicCompare)

  // Resolve ties with head-to-head
  const tiedGroups = groupTiedTeams(sorted)
  const finalOrder: StandingAccumulator[] = []

  for (const group of tiedGroups) {
    if (group.length === 1) {
      finalOrder.push(group[0])
    } else {
      const resolved = resolveH2H(group, matches, fifaRankings)
      finalOrder.push(...resolved)
    }
  }

  // Check completion: all 6 group matches have results
  const completedCount = matches.filter((m) => m.result != null).length
  const isComplete = completedCount >= 6

  // Convert to GroupStanding[]
  return finalOrder.map((acc, index): GroupStanding => {
    const position = index + 1

    let status: GroupStanding['status']
    if (!isComplete) {
      // Assign provisional statuses based on current position
      status = position <= 2 ? '1st' : position === 3 ? '3rd-qualified' : 'eliminated'
    } else {
      switch (position) {
        case 1:
          status = '1st'
          break
        case 2:
          status = '2nd'
          break
        case 3:
          // Third-place status will be refined by rankThirdPlacedTeams
          status = '3rd-qualified'
          break
        default:
          status = 'eliminated'
      }
    }

    return {
      teamId: acc.teamId,
      played: acc.played,
      won: acc.won,
      drawn: acc.drawn,
      lost: acc.lost,
      goalsFor: acc.goalsFor,
      goalsAgainst: acc.goalsAgainst,
      goalDifference: acc.goalDifference,
      points: acc.points,
      position,
      status,
    }
  })
}

/**
 * Rank all 12 third-placed teams across the groups to determine
 * the 8 best that advance to the Round of 32.
 *
 * Sorting uses a simpler ruleset (no cross-group head-to-head):
 *   1. Points (desc)
 *   2. Goal difference (desc)
 *   3. Goals scored (desc)
 *   4. FIFA/Coca-Cola World Ranking (asc, lower = better)
 *
 * @param allGroupResults  Map of GroupId to that group's sorted standings.
 * @param fifaRankings     Map of teamId -> FIFA ranking number.
 * @returns Sorted array of up to 12 third-place standings.
 *          The first 8 entries qualify (`status = '3rd-qualified'`);
 *          the remaining entries are eliminated (`status = '3rd-eliminated'`).
 */
export function rankThirdPlacedTeams(
  allGroupResults: Map<GroupId, GroupStanding[]>,
  fifaRankings: Record<string, number> = {},
): GroupStanding[] {
  const thirdPlaceTeams: (GroupStanding & { _ranking: number; _groupId: GroupId })[] = []

  for (const [groupId, standings] of allGroupResults) {
    const third = standings.find((s) => s.position === 3)
    if (third) {
      thirdPlaceTeams.push({
        ...third,
        _ranking: fifaRankings[third.teamId] ?? 999,
        _groupId: groupId,
      })
    }
  }

  // Sort: Points desc -> GD desc -> GF desc -> FIFA ranking asc
  thirdPlaceTeams.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor
    return a._ranking - b._ranking
  })

  // Assign qualification status
  return thirdPlaceTeams.map((team, index) => {
    const { _ranking, _groupId, ...standing } = team
    return {
      ...standing,
      status: index < 8 ? '3rd-qualified' as const : '3rd-eliminated' as const,
    }
  })
}
