/**
 * Group stage type definitions for the 2026 FIFA World Cup simulator.
 *
 * The 2026 tournament features 12 groups (A-L) of 4 teams each,
 * totaling 48 nations. The top two from each group advance automatically,
 * and the eight best third-place finishers also qualify for the knockout round.
 */

/**
 * Identifier for each of the 12 groups in the 2026 World Cup.
 */
export type GroupId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L'

/**
 * Qualification outcome for a team after the group stage is complete.
 *
 * - `'1st'`             – Group winner; advances to the Round of 32.
 * - `'2nd'`             – Group runner-up; advances to the Round of 32.
 * - `'3rd-qualified'`   – Third-place finisher among the eight best thirds;
 *                         advances to the Round of 32.
 * - `'3rd-eliminated'`  – Third-place finisher who did not qualify as one
 *                         of the eight best thirds.
 * - `'eliminated'`      – Fourth-place finisher; eliminated from the tournament.
 */
export type QualificationStatus =
  | '1st'
  | '2nd'
  | '3rd-qualified'
  | '3rd-eliminated'
  | 'eliminated'

/**
 * A single team's record within a group, tracking all standard
 * FIFA group-stage statistics.
 */
export interface GroupStanding {
  /** The 3-letter team identifier (e.g. `'BRA'`, `'MEX'`). */
  teamId: string

  /** Total matches played (0-3). */
  played: number

  /** Matches won. */
  won: number

  /** Matches drawn. */
  drawn: number

  /** Matches lost. */
  lost: number

  /** Total goals scored. */
  goalsFor: number

  /** Total goals conceded. */
  goalsAgainst: number

  /** Goals scored minus goals conceded (`goalsFor - goalsAgainst`). */
  goalDifference: number

  /** Points accumulated (3 per win, 1 per draw). */
  points: number

  /** Current position within the group (1-4). */
  position: number

  /** Qualification outcome once all group matches have been resolved. */
  status: QualificationStatus
}

/**
 * Aggregated result for one group after some or all matches have been played.
 */
export interface GroupResult {
  /** Which group this result belongs to. */
  groupId: GroupId

  /** Ordered standings for the four teams in the group. */
  standings: GroupStanding[]

  /** `true` when all 6 group matches have been played and results are final. */
  isComplete: boolean
}
