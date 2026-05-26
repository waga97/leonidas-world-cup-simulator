/**
 * Team type definitions for the 2026 FIFA World Cup simulator.
 *
 * Represents the 48 participating nations, including their FIFA ranking,
 * confederation affiliation, and group assignment. Teams that qualified
 * via intercontinental or confederation playoffs are flagged accordingly.
 */

import type { GroupId } from './group'

/**
 * The six FIFA confederations. Every participating team belongs to exactly one.
 *
 * - `'UEFA'`     – Union of European Football Associations
 * - `'CONMEBOL'` – South American Football Confederation
 * - `'CONCACAF'` – Confederation of North, Central America and Caribbean
 *                  Association Football
 * - `'CAF'`      – Confederation of African Football
 * - `'AFC'`      – Asian Football Confederation
 * - `'OFC'`      – Oceania Football Confederation
 */
export type Confederation =
  | 'UEFA'
  | 'CONMEBOL'
  | 'CONCACAF'
  | 'CAF'
  | 'AFC'
  | 'OFC'

/**
 * A participating national team in the 2026 FIFA World Cup.
 */
export interface Team {
  /**
   * Unique 3-letter FIFA country code (e.g. `'MEX'`, `'BRA'`, `'USA'`).
   * Used as the primary key across all data structures.
   */
  id: string

  /** Full official name (e.g. `'Mexico'`, `'Brazil'`). */
  name: string

  /** Short 3-letter display code (e.g. `'MEX'`, `'BRA'`). */
  shortName: string

  /** Unicode emoji flag for the country (e.g. `'🇲🇽'`, `'🇧🇷'`). */
  flag: string

  /** The FIFA confederation the team belongs to. */
  confederation: Confederation

  /** Current FIFA/Coca-Cola World Ranking position. */
  fifaRanking: number

  /** The group this team has been drawn into. */
  group: GroupId

  /**
   * `true` if the team qualified via an intercontinental or
   * confederation playoff rather than automatic qualification.
   */
  isPlayoffTeam: boolean

  /**
   * Human-readable label for the playoff slot this team occupies,
   * if applicable (e.g. `'UEFA Playoff A'`, `'Intercontinental Playoff 1'`).
   * Only present when `isPlayoffTeam` is `true`.
   */
  playoffSlot?: string
}
