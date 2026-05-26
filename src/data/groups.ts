/**
 * Group stage structure for the 2026 FIFA World Cup simulator.
 *
 * Defines the 12 groups (A-L) and maps each to its four team ids.
 * Playoff placeholders use short codes: POA-POD for UEFA playoffs,
 * IC1/IC2 for intercontinental playoffs.
 */

import type { GroupId } from '@/types'

/** All 12 group identifiers in alphabetical order. */
export const GROUP_IDS: GroupId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

/**
 * Maps each group to its four team ids. The order reflects the order of teams
 * as displayed in group listings, not the seeding pot — pot membership is
 * implied by FIFA ranking on each Team record.
 */
export const GROUP_TEAMS: Record<GroupId, [string, string, string, string]> = {
  A: ['MEX', 'RSA', 'KOR', 'CZE'],
  B: ['CAN', 'SUI', 'QAT', 'BIH'],
  C: ['BRA', 'MAR', 'SCO', 'HAI'],
  D: ['USA', 'PAR', 'AUS', 'TUR'],
  E: ['GER', 'CIV', 'ECU', 'CUW'],
  F: ['NED', 'JPN', 'TUN', 'SWE'],
  G: ['BEL', 'EGY', 'IRN', 'NZL'],
  H: ['ESP', 'CPV', 'KSA', 'URU'],
  I: ['FRA', 'SEN', 'NOR', 'IRQ'],
  J: ['ARG', 'ALG', 'AUT', 'JOR'],
  K: ['POR', 'COL', 'UZB', 'COD'],
  L: ['ENG', 'CRO', 'GHA', 'PAN'],
}
