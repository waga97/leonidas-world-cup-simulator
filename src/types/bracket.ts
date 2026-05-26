/**
 * Bracket / knockout-stage type definitions for the 2026 FIFA World Cup simulator.
 *
 * Models the full knockout bracket from the Round of 32 through the Final,
 * including the logic for mapping third-place group finishers into specific
 * Round of 32 slots depending on which eight of the twelve third-place
 * teams qualify.
 */

import type { GroupId } from './group'
import type { MatchStage } from './match'

/**
 * A single matchup slot within the knockout bracket, linking a match
 * to its position in the bracket visualization and describing how
 * each side of the draw is sourced.
 */
export interface BracketMatchup {
  /** The official FIFA match number for this knockout fixture. */
  matchId: number

  /** The knockout round this matchup belongs to. */
  round: MatchStage

  /**
   * Which visual side of the bracket this matchup appears on.
   * - `'left'`   – Left (top) half of the bracket.
   * - `'right'`  – Right (bottom) half of the bracket.
   * - `'center'` – The final or third-place match, drawn centrally.
   */
  side: 'left' | 'right' | 'center'

  /**
   * Human-readable description of how the home team is determined.
   * Examples: `'1A'` (winner of Group A), `'W(M73)'` (winner of Match 73).
   */
  homeSource: string

  /**
   * Human-readable description of how the away team is determined.
   * Examples: `'2B'` (runner-up of Group B), `'W(M74)'` (winner of Match 74).
   */
  awaySource: string

  /** The id of the {@link Venue} where this knockout match is played. */
  venueId: string

  /**
   * The match number of the next round's fixture that the winner
   * of this matchup advances to. `undefined` for the final and
   * third-place play-off (which have no subsequent match).
   */
  nextMatchId?: number
}

/**
 * Complete state of the knockout bracket, organized by round.
 *
 * Each round contains an array of {@link BracketMatchup} entries
 * except for the third-place play-off and the final, which are
 * single fixtures.
 */
export interface BracketState {
  rounds: {
    /** Round of 32 – 16 matches. */
    r32: BracketMatchup[]

    /** Round of 16 – 8 matches. */
    r16: BracketMatchup[]

    /** Quarterfinals – 4 matches. */
    qf: BracketMatchup[]

    /** Semifinals – 2 matches. */
    sf: BracketMatchup[]

    /** Third-place play-off – 1 match. */
    third: BracketMatchup

    /** Final – 1 match. */
    final: BracketMatchup
  }
}

/**
 * Defines how third-place qualifiers from the group stage are
 * slotted into the Round of 32 bracket.
 *
 * Because only 8 of the 12 third-place teams advance, the specific
 * combination of qualifying groups determines which Round of 32
 * match each third-place team is assigned to. FIFA publishes a
 * lookup table for every possible combination.
 */
export interface ThirdPlaceCombination {
  /**
   * The 8 group ids whose third-place finishers have qualified,
   * sorted alphabetically (e.g. `['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']`).
   */
  qualifyingGroups: GroupId[]

  /**
   * Maps a Round of 32 match id to the group id of the third-place
   * team that fills that slot. For example, `{ 73: 'A', 75: 'C' }`
   * means Match 73 receives Group A's third-place finisher and
   * Match 75 receives Group C's.
   */
  assignments: Record<number, GroupId>
}
