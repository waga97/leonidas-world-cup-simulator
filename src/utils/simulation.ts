/**
 * Random match simulation engine for the 2026 FIFA World Cup simulator.
 *
 * Uses FIFA rankings to derive team strength, then generates random
 * scorelines via a Poisson distribution. This produces realistic-looking
 * football scores without needing any external libraries.
 */

import type { Team, Match, Score } from '@/types'

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Maximum goals a single team can score in a simulated match. */
const MAX_GOALS = 7

/** Base expected-goals multiplier (tuned for realistic scorelines). */
const EXPECTED_GOALS_SCALE = 2.0

/** Bonus added to the home team's strength value. */
const HOME_ADVANTAGE = 0.1

/**
 * Convert a FIFA ranking position to a 0-1 strength score.
 * Lower ranking number (= better team) yields a higher strength.
 *
 * Linear with a 0.2 floor:
 *   #1   → ~1.00 strength  (λ ≈ 2.0 goals)
 *   #50  → 0.80
 *   #100 → 0.60
 *   #150 → 0.40
 *   #200 → 0.20 (floor)    (λ ≈ 0.4 goals)
 *
 * Playoff placeholder teams (ranking 0) get treated as a #50 team —
 * a reasonable midpoint until the actual team is picked.
 */
function rankingToStrength(ranking: number): number {
  const effective = ranking <= 0 ? 50 : ranking
  return Math.max(0.2, 1 - effective / 250)
}

/**
 * Generate a Poisson-distributed random integer for a given lambda.
 *
 * Uses the inverse-transform method:
 *   1. Draw a uniform random number U in (0, 1).
 *   2. Accumulate P(X=k) = (lambda^k * e^-lambda) / k!
 *   3. Return k when cumulative probability exceeds U.
 *
 * Capped at {@link MAX_GOALS} to avoid runaway scores.
 */
function poissonRandom(lambda: number): number {
  const L = Math.exp(-lambda)
  let k = 0
  let p = 1

  do {
    k++
    p *= Math.random()
  } while (p > L && k <= MAX_GOALS)

  return Math.min(k - 1, MAX_GOALS)
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate a random score for a single match based on team strengths
 * derived from FIFA rankings.
 *
 * Algorithm:
 *   1. Convert each team's FIFA ranking to a strength (0.5 - 1.0).
 *   2. Add home-advantage bonus (+0.1) to the home team.
 *   3. Compute expected goals = strength * {@link EXPECTED_GOALS_SCALE}.
 *   4. Draw each team's goals from a Poisson distribution.
 *   5. Cap at {@link MAX_GOALS} per team.
 *
 * @param homeTeam  The team playing at home (or listed first).
 * @param awayTeam  The visiting team (or listed second).
 * @returns A {@link Score} with integer home/away goals.
 */
export function simulateMatch(homeTeam: Team, awayTeam: Team): Score {
  const homeStrength = rankingToStrength(homeTeam.fifaRanking) + HOME_ADVANTAGE
  const awayStrength = rankingToStrength(awayTeam.fifaRanking)

  const homeLambda = homeStrength * EXPECTED_GOALS_SCALE
  const awayLambda = awayStrength * EXPECTED_GOALS_SCALE

  return {
    home: poissonRandom(homeLambda),
    away: poissonRandom(awayLambda),
  }
}

/**
 * Simulate all 72 group-stage matches at once.
 *
 * @param matches  The full match schedule (only group-stage entries are used).
 * @param teams    Lookup object keyed by 3-letter team id.
 * @returns A map of matchId to the simulated {@link Score}.
 */
export function simulateGroupStage(
  matches: Match[],
  teams: Record<string, Team>,
): Map<number, Score> {
  const results = new Map<number, Score>()

  for (const match of matches) {
    if (match.stage !== 'group') continue

    const homeId = match.homeTeam as string
    const awayId = match.awayTeam as string

    const homeTeam = teams[homeId]
    const awayTeam = teams[awayId]

    if (!homeTeam || !awayTeam) continue

    results.set(match.id, simulateMatch(homeTeam, awayTeam))
  }

  return results
}

/**
 * Simulate a knockout match that must produce a winner.
 *
 * If regular time ends in a draw, extra time is simulated.
 * If extra time is also a draw, a penalty shoot-out decides the winner.
 *
 * @param homeTeam  The home-side team.
 * @param awayTeam  The away-side team.
 * @returns An object with the regular-time score, optional extra-time score,
 *          optional penalty score, and the id of the winning team.
 */
export function simulateKnockoutMatch(
  homeTeam: Team,
  awayTeam: Team,
): {
  score: Score
  extraTime?: Score
  penalties?: Score
  winnerId: string
} {
  const score = simulateMatch(homeTeam, awayTeam)

  // Regular time decided it
  if (score.home !== score.away) {
    return {
      score,
      winnerId: score.home > score.away ? homeTeam.id : awayTeam.id,
    }
  }

  // Extra time: lower expected goals (fatigue), scale down by ~0.4
  const homeStrength = rankingToStrength(homeTeam.fifaRanking) + HOME_ADVANTAGE
  const awayStrength = rankingToStrength(awayTeam.fifaRanking)

  const etHomeLambda = homeStrength * EXPECTED_GOALS_SCALE * 0.4
  const etAwayLambda = awayStrength * EXPECTED_GOALS_SCALE * 0.4

  const extraTime: Score = {
    home: poissonRandom(etHomeLambda),
    away: poissonRandom(etAwayLambda),
  }

  // Extra time decided it
  if (extraTime.home !== extraTime.away) {
    return {
      score,
      extraTime,
      winnerId: extraTime.home > extraTime.away ? homeTeam.id : awayTeam.id,
    }
  }

  // Penalty shoot-out: simulate as 5 rounds, each team has ~75% chance per kick
  // Simplified model: random score 0-5 for each, ensure no draw
  let penHome = 0
  let penAway = 0

  // Simulate 5 penalties each
  for (let i = 0; i < 5; i++) {
    if (Math.random() < 0.75) penHome++
    if (Math.random() < 0.75) penAway++
  }

  // If still tied, sudden death
  while (penHome === penAway) {
    const homeScores = Math.random() < 0.75
    const awayScores = Math.random() < 0.75
    if (homeScores) penHome++
    if (awayScores) penAway++
  }

  const penalties: Score = { home: penHome, away: penAway }

  return {
    score,
    extraTime,
    penalties,
    winnerId: penHome > penAway ? homeTeam.id : awayTeam.id,
  }
}
