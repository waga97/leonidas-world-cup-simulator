/**
 * Match type definitions for the 2026 FIFA World Cup simulator.
 *
 * Covers all 104 matches from the group stage through the final, including
 * bracket references for knockout rounds where one or both participants may
 * not yet be determined.
 */

import type { GroupId } from './group'

/**
 * The stage of the tournament a match belongs to.
 *
 * - `'group'`  – Group stage (matches 1-72)
 * - `'r32'`    – Round of 32 (matches 73-88)
 * - `'r16'`    – Round of 16 (matches 89-96)
 * - `'qf'`     – Quarterfinals (matches 97-100)
 * - `'sf'`     – Semifinals (matches 101-102)
 * - `'3rd'`    – Third-place play-off (match 103)
 * - `'final'`  – Final (match 104)
 */
export type MatchStage = 'group' | 'r32' | 'r16' | 'qf' | 'sf' | '3rd' | 'final'

/**
 * A reference to a team that is not yet known, resolved once the
 * prerequisite match or group stage is complete.
 *
 * Used in knockout-round match definitions before the bracket is filled in.
 */
export type BracketRef = {
  /**
   * How this slot will be resolved:
   * - `'winner'`         – The winner of the referenced match.
   * - `'loser'`          – The loser of the referenced match (used for 3rd-place play-off).
   * - `'group-position'` – A team finishing in a specific position within a group.
   */
  type: 'winner' | 'loser' | 'group-position'

  /**
   * The match whose winner or loser fills this slot.
   * Required when `type` is `'winner'` or `'loser'`.
   */
  matchId?: number

  /**
   * The group from which a team is drawn.
   * Required when `type` is `'group-position'`.
   */
  groupId?: GroupId

  /**
   * The finishing position within the group (1 = winner, 2 = runner-up, 3 = third).
   * Required when `type` is `'group-position'`.
   */
  position?: number

  /**
   * For third-place qualifiers whose exact group origin depends on which
   * eight third-place teams qualify. Encoded as a slash-delimited string
   * of candidate group letters (e.g. `'A/B/C/D/F'`).
   */
  thirdPlacePool?: string
}

/**
 * Identifies one side of a match. Either a concrete team id (when known)
 * or a {@link BracketRef} pointing to a future result.
 */
export type TeamSlot = string | BracketRef

/**
 * A simple two-sided scoreline.
 */
export interface Score {
  /** Goals scored by the home team (or the team listed first). */
  home: number

  /** Goals scored by the away team (or the team listed second). */
  away: number
}

/**
 * The full result of a completed match, including extra-time and
 * penalty shoot-out scores when applicable.
 */
export interface MatchResult {
  /** Score at the end of regular time (90 minutes). */
  score: Score

  /**
   * Score accumulated during extra time only (not cumulative).
   * Present only if the match went to extra time.
   */
  extraTime?: Score

  /**
   * Penalty shoot-out score.
   * Present only if the match was decided by penalties.
   */
  penalties?: Score

  /** The 3-letter id of the team that won or advanced. */
  winnerId: string
}

/**
 * A single match in the tournament schedule.
 */
export interface Match {
  /**
   * Unique sequential match number (1-104), following the official
   * FIFA match numbering.
   */
  id: number

  /** Which stage of the tournament this match belongs to. */
  stage: MatchStage

  /**
   * The group this match is part of.
   * Present only when `stage` is `'group'`.
   */
  group?: GroupId

  /**
   * The home-side team. A concrete team id during the group stage,
   * or a {@link BracketRef} in the knockout rounds until resolved.
   */
  homeTeam: TeamSlot

  /**
   * The away-side team. A concrete team id during the group stage,
   * or a {@link BracketRef} in the knockout rounds until resolved.
   */
  awayTeam: TeamSlot

  /** The id of the {@link Venue} where the match is played. */
  venueId: string

  /** Scheduled kick-off time in ISO 8601 UTC format (e.g. `'2026-06-11T18:00:00Z'`). */
  dateTimeUTC: string

  /**
   * The result of the match.
   * `undefined` while the match has not yet been simulated or played.
   */
  result?: MatchResult
}

/**
 * A match with both team slots resolved to concrete values for display
 * in the schedule UI. Extends {@link Match} but replaces the generic
 * `homeTeam`/`awayTeam` slots with resolved ids and human-readable labels.
 */
export interface ResolvedMatch extends Omit<Match, 'homeTeam' | 'awayTeam'> {
  /** The resolved home team id, or `null` if not yet determined. */
  homeTeamId: string | null

  /** The resolved away team id, or `null` if not yet determined. */
  awayTeamId: string | null

  /**
   * Human-readable label for the home side.
   * Shows the team name when resolved, or a bracket reference
   * description when pending (e.g. `'Winner M73'`, `'1A'`).
   */
  homeTeamLabel: string

  /**
   * Human-readable label for the away side.
   * Shows the team name when resolved, or a bracket reference
   * description when pending (e.g. `'Runner-up G'`, `'3rd D/E/F'`).
   */
  awayTeamLabel: string
}
