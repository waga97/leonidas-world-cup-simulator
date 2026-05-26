/**
 * Display formatting utilities for the 2026 FIFA World Cup simulator.
 *
 * Pure functions that convert raw match data into human-readable strings
 * for the UI. No side effects or external dependencies.
 */

import type { MatchResult, MatchStage } from '@/types'

/**
 * Format a regular-time score.
 *
 * @returns A string like `"2 - 1"`.
 */
export function formatScore(home: number, away: number): string {
  return `${home} - ${away}`
}

/**
 * Format a score that went to extra time, showing the
 * cumulative score after extra time with an AET marker.
 *
 * @param home    Home goals in regular time.
 * @param away    Away goals in regular time.
 * @param etHome  Home goals scored during extra time only.
 * @param etAway  Away goals scored during extra time only.
 * @returns A string like `"2 - 1 (AET)"`.
 */
export function formatScoreAET(
  home: number,
  away: number,
  etHome: number,
  etAway: number,
): string {
  return `${home + etHome} - ${away + etAway} (AET)`
}

/**
 * Format a penalty shoot-out score.
 *
 * @returns A string like `"4 - 2 (pen.)"`.
 */
export function formatPenalties(home: number, away: number): string {
  return `${home} - ${away} (pen.)`
}

/**
 * Produce the full result string for a completed match, choosing the
 * appropriate format depending on whether extra time and/or penalties
 * were required.
 *
 * - Regular time only:  `"2 - 1"`
 * - After extra time:   `"2 - 1 AET"`
 * - After penalties:    `"1 - 1 (4-2 pen.)"`
 */
export function formatFullResult(result: MatchResult): string {
  const { score, extraTime, penalties } = result

  if (penalties) {
    // Show aggregate score after extra time, plus penalty score
    const aggHome = score.home + (extraTime?.home ?? 0)
    const aggAway = score.away + (extraTime?.away ?? 0)
    return `${aggHome} - ${aggAway} (${penalties.home}-${penalties.away} pen.)`
  }

  if (extraTime) {
    const aggHome = score.home + extraTime.home
    const aggAway = score.away + extraTime.away
    return `${aggHome} - ${aggAway} AET`
  }

  return formatScore(score.home, score.away)
}

/**
 * Human-readable name for a tournament stage.
 */
export function formatStage(stage: MatchStage): string {
  const stageNames: Record<MatchStage, string> = {
    group: 'Group Stage',
    r32: 'Round of 32',
    r16: 'Round of 16',
    qf: 'Quarter-finals',
    sf: 'Semi-finals',
    '3rd': 'Third Place',
    final: 'Final',
  }
  return stageNames[stage]
}

/**
 * Convert a number to its English ordinal form.
 *
 * @example ordinal(1)  // "1st"
 * @example ordinal(2)  // "2nd"
 * @example ordinal(3)  // "3rd"
 * @example ordinal(11) // "11th"
 * @example ordinal(22) // "22nd"
 */
export function ordinal(n: number): string {
  const remainder10 = n % 10
  const remainder100 = n % 100

  // 11th, 12th, 13th are special cases
  if (remainder100 >= 11 && remainder100 <= 13) {
    return `${n}th`
  }

  switch (remainder10) {
    case 1:
      return `${n}st`
    case 2:
      return `${n}nd`
    case 3:
      return `${n}rd`
    default:
      return `${n}th`
  }
}

/**
 * Format a large number with comma thousands separators.
 *
 * @example formatCapacity(94000)  // "94,000"
 * @example formatCapacity(1234567) // "1,234,567"
 */
export function formatCapacity(n: number): string {
  return n.toLocaleString('en-US')
}
