/**
 * Main tournament store for the 2026 FIFA World Cup simulator.
 *
 * Single source of truth for all match results and predictions.
 * Persists to localStorage and supports JSON export/import for
 * shareable predictions.
 */

import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Match, Score, MatchResult, GroupId, MatchStage, GroupStanding } from '@/types'
import { MATCHES, getMatchesByGroup, getMatchesByStage } from '@/data/schedule'
import { TEAMS } from '@/data/teams'
import { calculateGroupStandings, rankThirdPlacedTeams } from '@/utils/tiebreakers'
import { GROUP_IDS } from '@/data/groups'

const STORAGE_KEY = 'wc26-results'

export const useTournamentStore = defineStore('tournament', () => {
  // ---------------------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------------------

  /** All match results, keyed by match id. */
  const results = ref<Map<number, MatchResult>>(new Map())

  /** The source match data (immutable schedule). */
  const matches = ref<Match[]>([...MATCHES])

  /**
   * Manual override for which 8 groups' third-place teams advance.
   * When set (length === 8), this overrides the auto-computed third-place
   * ranking. Sorted alphabetically for deterministic bracket assignment.
   */
  const manualThirdPlaceGroups = ref<GroupId[]>([])

  // ---------------------------------------------------------------------------
  // HYDRATION — restore from localStorage on creation
  // ---------------------------------------------------------------------------

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const entries: [number, MatchResult][] = JSON.parse(stored)
      results.value = new Map(entries)
    }
  } catch {
    // Corrupted data — start fresh
    results.value = new Map()
  }

  // ---------------------------------------------------------------------------
  // PERSISTENCE — auto-save on every change
  // ---------------------------------------------------------------------------

  watch(
    results,
    (current) => {
      try {
        const entries = Array.from(current.entries())
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
      } catch {
        // localStorage full or unavailable — silently ignore
      }
    },
    { deep: true },
  )

  // ---------------------------------------------------------------------------
  // GETTERS
  // ---------------------------------------------------------------------------

  /** All teams (Record<string, Team>). */
  const teams = computed(() => TEAMS)

  /**
   * Build a Record<string, number> mapping every team id to its FIFA ranking.
   * Used internally by tiebreaker utilities.
   */
  const fifaRankings = computed<Record<string, number>>(() => {
    const map: Record<string, number> = {}
    for (const team of Object.values(TEAMS)) {
      map[team.id] = team.fifaRanking
    }
    return map
  })

  /**
   * Get a specific match with its result merged in from the results map.
   */
  function getMatch(matchId: number): Match & { result?: MatchResult } {
    const match = matches.value.find((m) => m.id === matchId)
    if (!match) {
      throw new Error(`Unknown match id: ${matchId}`)
    }
    const result = results.value.get(matchId)
    return result ? { ...match, result } : { ...match }
  }

  /**
   * Get all matches for a specific group.
   */
  function groupMatches(groupId: GroupId): Match[] {
    return getMatchesByGroup(groupId)
  }

  /**
   * Get all matches for a specific tournament stage.
   */
  function stageMatches(stage: MatchStage): Match[] {
    return getMatchesByStage(stage)
  }

  /**
   * Calculate group standings for a single group.
   * Merges stored results into the match objects before computing standings.
   */
  function groupStandings(groupId: GroupId): GroupStanding[] {
    const gMatches = getMatchesByGroup(groupId)

    // Create copies of the matches with results merged in from the store
    const matchesWithResults = gMatches.map((m) => {
      const result = results.value.get(m.id)
      return result ? { ...m, result } : m
    })

    return calculateGroupStandings(groupId, matchesWithResults, fifaRankings.value)
  }

  /**
   * All 12 group standings, keyed by GroupId.
   */
  const allGroupStandings = computed(() => {
    const map = new Map<GroupId, GroupStanding[]>()
    for (const gid of GROUP_IDS) {
      map.set(gid, groupStandings(gid))
    }
    return map
  })

  /**
   * Third-place rankings across all 12 groups.
   * The first 8 qualify for the Round of 32.
   */
  const thirdPlaceRanking = computed(() =>
    rankThirdPlacedTeams(allGroupStandings.value, fifaRankings.value),
  )

  /**
   * Tournament progress statistics.
   */
  const progress = computed(() => {
    let groupMatchesPlayed = 0
    let knockoutMatchesPlayed = 0
    const groupsCompleteSet = new Set<GroupId>()
    const groupMatchCounts = new Map<GroupId, number>()

    for (const [matchId] of results.value) {
      const match = matches.value.find((m) => m.id === matchId)
      if (!match) continue

      if (match.stage === 'group') {
        groupMatchesPlayed++
        if (match.group) {
          const count = (groupMatchCounts.get(match.group) ?? 0) + 1
          groupMatchCounts.set(match.group, count)
          if (count >= 6) {
            groupsCompleteSet.add(match.group)
          }
        }
      } else {
        knockoutMatchesPlayed++
      }
    }

    // Count teams that qualified for R32: top 2 from each complete group +
    // a provisional count for third-placed teams (up to 8, capped by the
    // number of completed groups). Strictly only the *final* third-place
    // ranking is binding once all 12 groups are done, but counting
    // progressively gives the user a continuously growing 0 → 32 bar
    // instead of a sudden jump from 24 → 32.
    let teamsQualified = 0
    for (const gid of GROUP_IDS) {
      if (groupsCompleteSet.has(gid)) {
        teamsQualified += 2
      }
    }
    teamsQualified += Math.min(groupsCompleteSet.size, 8)

    return {
      groupMatchesPlayed,
      groupMatchesTotal: 72,
      knockoutMatchesPlayed,
      knockoutMatchesTotal: 32,
      totalMatchesPlayed: groupMatchesPlayed + knockoutMatchesPlayed,
      totalMatchesTotal: 104,
      groupsComplete: groupsCompleteSet.size,
      teamsQualified,
    }
  })

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  /**
   * Set a match result directly.
   */
  function setResult(matchId: number, result: MatchResult): void {
    results.value.set(matchId, result)
    // Trigger reactivity by replacing the map reference
    results.value = new Map(results.value)
  }

  /**
   * Set a group match score. Convenience method that auto-determines the winner.
   * For group matches, draws are allowed (winnerId will be empty string).
   */
  function setGroupScore(matchId: number, homeGoals: number, awayGoals: number): void {
    const match = matches.value.find((m) => m.id === matchId)
    if (!match) {
      throw new Error(`Unknown match id: ${matchId}`)
    }
    if (match.stage !== 'group') {
      throw new Error(`Match ${matchId} is not a group match. Use setKnockoutResult instead.`)
    }

    const homeTeamId = match.homeTeam as string
    const awayTeamId = match.awayTeam as string

    let winnerId = ''
    if (homeGoals > awayGoals) {
      winnerId = homeTeamId
    } else if (awayGoals > homeGoals) {
      winnerId = awayTeamId
    }
    // Draw: winnerId remains empty string

    const result: MatchResult = {
      score: { home: homeGoals, away: awayGoals },
      winnerId,
    }

    setResult(matchId, result)
  }

  /**
   * Set a knockout match result. Callers must pass the resolved home/away
   * team ids so we can persist the real winning team id (not the positional
   * 'home'/'away' string, which the bracket can't map back to a team).
   *
   * If the totals are tied with no penalties supplied, a random penalty
   * shoot-out is generated so the bracket always has a winner.
   */
  function setKnockoutResult(
    matchId: number,
    homeTeamId: string,
    awayTeamId: string,
    score: Score,
    extraTime?: Score,
    penalties?: Score,
  ): void {
    const match = matches.value.find((m) => m.id === matchId)
    if (!match) {
      throw new Error(`Unknown match id: ${matchId}`)
    }
    if (match.stage === 'group') {
      throw new Error(`Match ${matchId} is a group match. Use setGroupScore instead.`)
    }

    let homeTotal = score.home
    let awayTotal = score.away
    if (extraTime) {
      homeTotal += extraTime.home
      awayTotal += extraTime.away
    }

    let winnerId: string

    if (homeTotal !== awayTotal) {
      winnerId = homeTotal > awayTotal ? homeTeamId : awayTeamId
    } else {
      // Tied after regulation (+ ET if provided). Use supplied penalties or
      // generate a quick shoot-out so the bracket can always advance.
      let pens = penalties
      if (!pens || pens.home === pens.away) {
        pens = randomShootout()
      }
      winnerId = pens.home > pens.away ? homeTeamId : awayTeamId
      penalties = pens
    }

    const result: MatchResult = {
      score,
      ...(extraTime && { extraTime }),
      ...(penalties && { penalties }),
      winnerId,
    }

    setResult(matchId, result)
  }

  /**
   * Generate a quick best-of-5 + sudden-death penalty shoot-out that
   * cannot end in a draw. Used as a fallback when callers haven't supplied
   * their own penalty score for a tied knockout match.
   */
  function randomShootout(): Score {
    let home = 0
    let away = 0
    for (let i = 0; i < 5; i++) {
      if (Math.random() < 0.75) home++
      if (Math.random() < 0.75) away++
    }
    while (home === away) {
      if (Math.random() < 0.75) home++
      if (Math.random() < 0.75) away++
    }
    return { home, away }
  }

  /**
   * Set the winner of a knockout match without specifying exact scores.
   * Used in "manual predict" mode where the user clicks to advance a team.
   * Generates a plausible default score (1-0) for the match.
   */
  function setKnockoutWinner(matchId: number, winnerId: string): void {
    const match = matches.value.find((m) => m.id === matchId)
    if (!match) {
      throw new Error(`Unknown match id: ${matchId}`)
    }
    if (match.stage === 'group') {
      throw new Error(`Match ${matchId} is a group match. Cannot pick a winner directly.`)
    }

    // Create a simple 1-0 result with the chosen winner
    const result: MatchResult = {
      score: { home: 1, away: 0 },
      winnerId,
    }

    setResult(matchId, result)
  }

  /**
   * Set group rankings directly by generating synthetic match results.
   * Given a ranked list of team ids [1st, 2nd, 3rd, 4th], creates scores
   * such that the desired ranking is produced:
   *   1st beats everyone, 2nd beats 3rd and 4th, 3rd beats 4th.
   */
  function setGroupRanking(groupId: GroupId, rankedTeamIds: string[]): void {
    if (rankedTeamIds.length !== 4) {
      throw new Error(`Group ranking must have exactly 4 teams, got ${rankedTeamIds.length}`)
    }

    const gMatches = getMatchesByGroup(groupId)

    // Build a strength map: 1st=3, 2nd=2, 3rd=1, 4th=0
    const strength: Record<string, number> = {}
    rankedTeamIds.forEach((id, i) => { strength[id] = 3 - i })

    for (const m of gMatches) {
      const home = m.homeTeam as string
      const away = m.awayTeam as string
      const hs = strength[home] ?? 0
      const as_ = strength[away] ?? 0

      let homeGoals: number
      let awayGoals: number

      if (hs > as_) {
        homeGoals = hs - as_ + 1
        awayGoals = 0
      } else if (as_ > hs) {
        homeGoals = 0
        awayGoals = as_ - hs + 1
      } else {
        homeGoals = 0
        awayGoals = 0
      }

      setGroupScore(m.id, homeGoals, awayGoals)
    }
  }

  /**
   * Clear the result for a specific match.
   */
  function clearResult(matchId: number): void {
    results.value.delete(matchId)
    results.value = new Map(results.value)
  }

  /**
   * Clear all match results.
   */
  function clearAll(): void {
    results.value = new Map()
  }

  /**
   * Apply simulation results in bulk. Replaces any existing results
   * for the supplied match ids while preserving others.
   */
  function applySimulation(simResults: Map<number, MatchResult>): void {
    const merged = new Map(results.value)
    for (const [id, result] of simResults) {
      merged.set(id, result)
    }
    results.value = merged
  }

  /**
   * Reset to a completely clean state (no results, clears localStorage).
   */
  function reset(): void {
    results.value = new Map()
    manualThirdPlaceGroups.value = []
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Export the current state as a JSON string.
   * Serializes the results Map as an array of [matchId, MatchResult] tuples.
   */
  function exportState(): string {
    const entries = Array.from(results.value.entries())
    return JSON.stringify(entries)
  }

  /**
   * Import state from a JSON string (produced by `exportState`).
   * Replaces the entire results map with the imported data.
   */
  function importState(json: string): void {
    try {
      const entries: [number, MatchResult][] = JSON.parse(json)
      results.value = new Map(entries)
    } catch {
      throw new Error('Invalid import data: could not parse JSON.')
    }
  }

  // ---------------------------------------------------------------------------
  // PUBLIC API
  // ---------------------------------------------------------------------------

  return {
    // State
    results,
    matches,
    teams,
    manualThirdPlaceGroups,

    // Getters
    getMatch,
    groupMatches,
    stageMatches,
    groupStandings,
    allGroupStandings,
    thirdPlaceRanking,
    progress,

    // Actions
    setResult,
    setGroupScore,
    setKnockoutResult,
    setKnockoutWinner,
    setGroupRanking,
    clearResult,
    clearAll,
    applySimulation,
    reset,
    exportState,
    importState,
  }
})
