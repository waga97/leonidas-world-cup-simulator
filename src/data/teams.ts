/**
 * Static team data for the 2026 FIFA World Cup simulator.
 *
 * All 48 participating nations with FIFA rankings, confederation
 * affiliations, group assignments, and emoji flags.
 *
 * The six March 2026 playoff spots have been filled in with the
 * actual qualifiers — Bosnia & Herzegovina, Sweden, Türkiye, Czechia
 * (via the four UEFA paths) and DR Congo, Iraq (via the intercontinental
 * play-offs). `isPlayoffTeam` is retained for type compatibility but
 * is `false` for every team now that the field is set.
 */

import type { Team, GroupId } from '@/types'

export const TEAMS: Record<string, Team> = {
  // ── Group A ──────────────────────────────────────────────────
  MEX: {
    id: 'MEX',
    name: 'Mexico',
    shortName: 'MEX',
    flag: '\u{1F1F2}\u{1F1FD}',
    confederation: 'CONCACAF',
    fifaRanking: 15,
    group: 'A',
    isPlayoffTeam: false,
  },
  RSA: {
    id: 'RSA',
    name: 'South Africa',
    shortName: 'RSA',
    flag: '\u{1F1FF}\u{1F1E6}',
    confederation: 'CAF',
    fifaRanking: 60,
    group: 'A',
    isPlayoffTeam: false,
  },
  KOR: {
    id: 'KOR',
    name: 'South Korea',
    shortName: 'KOR',
    flag: '\u{1F1F0}\u{1F1F7}',
    confederation: 'AFC',
    fifaRanking: 23,
    group: 'A',
    isPlayoffTeam: false,
  },
  CZE: {
    id: 'CZE',
    name: 'Czechia',
    shortName: 'CZE',
    flag: '\u{1F1E8}\u{1F1FF}',
    confederation: 'UEFA',
    fifaRanking: 37,
    group: 'A',
    isPlayoffTeam: false,
  },

  // ── Group B ──────────────────────────────────────────────────
  CAN: {
    id: 'CAN',
    name: 'Canada',
    shortName: 'CAN',
    flag: '\u{1F1E8}\u{1F1E6}',
    confederation: 'CONCACAF',
    fifaRanking: 43,
    group: 'B',
    isPlayoffTeam: false,
  },
  SUI: {
    id: 'SUI',
    name: 'Switzerland',
    shortName: 'SUI',
    flag: '\u{1F1E8}\u{1F1ED}',
    confederation: 'UEFA',
    fifaRanking: 19,
    group: 'B',
    isPlayoffTeam: false,
  },
  QAT: {
    id: 'QAT',
    name: 'Qatar',
    shortName: 'QAT',
    flag: '\u{1F1F6}\u{1F1E6}',
    confederation: 'AFC',
    fifaRanking: 35,
    group: 'B',
    isPlayoffTeam: false,
  },
  BIH: {
    id: 'BIH',
    name: 'Bosnia & Herzegovina',
    shortName: 'BIH',
    flag: '\u{1F1E7}\u{1F1E6}',
    confederation: 'UEFA',
    fifaRanking: 70,
    group: 'B',
    isPlayoffTeam: false,
  },

  // ── Group C ──────────────────────────────────────────────────
  BRA: {
    id: 'BRA',
    name: 'Brazil',
    shortName: 'BRA',
    flag: '\u{1F1E7}\u{1F1F7}',
    confederation: 'CONMEBOL',
    fifaRanking: 5,
    group: 'C',
    isPlayoffTeam: false,
  },
  MAR: {
    id: 'MAR',
    name: 'Morocco',
    shortName: 'MAR',
    flag: '\u{1F1F2}\u{1F1E6}',
    confederation: 'CAF',
    fifaRanking: 14,
    group: 'C',
    isPlayoffTeam: false,
  },
  SCO: {
    id: 'SCO',
    name: 'Scotland',
    shortName: 'SCO',
    flag: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}',
    confederation: 'UEFA',
    fifaRanking: 52,
    group: 'C',
    isPlayoffTeam: false,
  },
  HAI: {
    id: 'HAI',
    name: 'Haiti',
    shortName: 'HAI',
    flag: '\u{1F1ED}\u{1F1F9}',
    confederation: 'CONCACAF',
    fifaRanking: 82,
    group: 'C',
    isPlayoffTeam: false,
  },

  // ── Group D ──────────────────────────────────────────────────
  USA: {
    id: 'USA',
    name: 'United States',
    shortName: 'USA',
    flag: '\u{1F1FA}\u{1F1F8}',
    confederation: 'CONCACAF',
    fifaRanking: 11,
    group: 'D',
    isPlayoffTeam: false,
  },
  PAR: {
    id: 'PAR',
    name: 'Paraguay',
    shortName: 'PAR',
    flag: '\u{1F1F5}\u{1F1FE}',
    confederation: 'CONMEBOL',
    fifaRanking: 47,
    group: 'D',
    isPlayoffTeam: false,
  },
  AUS: {
    id: 'AUS',
    name: 'Australia',
    shortName: 'AUS',
    flag: '\u{1F1E6}\u{1F1FA}',
    confederation: 'AFC',
    fifaRanking: 24,
    group: 'D',
    isPlayoffTeam: false,
  },
  TUR: {
    id: 'TUR',
    name: 'Türkiye',
    shortName: 'TUR',
    flag: '\u{1F1F9}\u{1F1F7}',
    confederation: 'UEFA',
    fifaRanking: 26,
    group: 'D',
    isPlayoffTeam: false,
  },

  // ── Group E ──────────────────────────────────────────────────
  GER: {
    id: 'GER',
    name: 'Germany',
    shortName: 'GER',
    flag: '\u{1F1E9}\u{1F1EA}',
    confederation: 'UEFA',
    fifaRanking: 12,
    group: 'E',
    isPlayoffTeam: false,
  },
  CIV: {
    id: 'CIV',
    name: 'Ivory Coast',
    shortName: 'CIV',
    flag: '\u{1F1E8}\u{1F1EE}',
    confederation: 'CAF',
    fifaRanking: 45,
    group: 'E',
    isPlayoffTeam: false,
  },
  ECU: {
    id: 'ECU',
    name: 'Ecuador',
    shortName: 'ECU',
    flag: '\u{1F1EA}\u{1F1E8}',
    confederation: 'CONMEBOL',
    fifaRanking: 30,
    group: 'E',
    isPlayoffTeam: false,
  },
  CUW: {
    id: 'CUW',
    name: 'Cura\u00E7ao',
    shortName: 'CUW',
    flag: '\u{1F1E8}\u{1F1FC}',
    confederation: 'CONCACAF',
    fifaRanking: 84,
    group: 'E',
    isPlayoffTeam: false,
  },

  // ── Group F ──────────────────────────────────────────────────
  NED: {
    id: 'NED',
    name: 'Netherlands',
    shortName: 'NED',
    flag: '\u{1F1F3}\u{1F1F1}',
    confederation: 'UEFA',
    fifaRanking: 7,
    group: 'F',
    isPlayoffTeam: false,
  },
  JPN: {
    id: 'JPN',
    name: 'Japan',
    shortName: 'JPN',
    flag: '\u{1F1EF}\u{1F1F5}',
    confederation: 'AFC',
    fifaRanking: 18,
    group: 'F',
    isPlayoffTeam: false,
  },
  TUN: {
    id: 'TUN',
    name: 'Tunisia',
    shortName: 'TUN',
    flag: '\u{1F1F9}\u{1F1F3}',
    confederation: 'CAF',
    fifaRanking: 40,
    group: 'F',
    isPlayoffTeam: false,
  },
  SWE: {
    id: 'SWE',
    name: 'Sweden',
    shortName: 'SWE',
    flag: '\u{1F1F8}\u{1F1EA}',
    confederation: 'UEFA',
    fifaRanking: 33,
    group: 'F',
    isPlayoffTeam: false,
  },

  // ── Group G ──────────────────────────────────────────────────
  BEL: {
    id: 'BEL',
    name: 'Belgium',
    shortName: 'BEL',
    flag: '\u{1F1E7}\u{1F1EA}',
    confederation: 'UEFA',
    fifaRanking: 6,
    group: 'G',
    isPlayoffTeam: false,
  },
  EGY: {
    id: 'EGY',
    name: 'Egypt',
    shortName: 'EGY',
    flag: '\u{1F1EA}\u{1F1EC}',
    confederation: 'CAF',
    fifaRanking: 33,
    group: 'G',
    isPlayoffTeam: false,
  },
  IRN: {
    id: 'IRN',
    name: 'Iran',
    shortName: 'IRN',
    flag: '\u{1F1EE}\u{1F1F7}',
    confederation: 'AFC',
    fifaRanking: 22,
    group: 'G',
    isPlayoffTeam: false,
  },
  NZL: {
    id: 'NZL',
    name: 'New Zealand',
    shortName: 'NZL',
    flag: '\u{1F1F3}\u{1F1FF}',
    confederation: 'OFC',
    fifaRanking: 97,
    group: 'G',
    isPlayoffTeam: false,
  },

  // ── Group H ──────────────────────────────────────────────────
  ESP: {
    id: 'ESP',
    name: 'Spain',
    shortName: 'ESP',
    flag: '\u{1F1EA}\u{1F1F8}',
    confederation: 'UEFA',
    fifaRanking: 8,
    group: 'H',
    isPlayoffTeam: false,
  },
  CPV: {
    id: 'CPV',
    name: 'Cape Verde',
    shortName: 'CPV',
    flag: '\u{1F1E8}\u{1F1FB}',
    confederation: 'CAF',
    fifaRanking: 65,
    group: 'H',
    isPlayoffTeam: false,
  },
  KSA: {
    id: 'KSA',
    name: 'Saudi Arabia',
    shortName: 'KSA',
    flag: '\u{1F1F8}\u{1F1E6}',
    confederation: 'AFC',
    fifaRanking: 56,
    group: 'H',
    isPlayoffTeam: false,
  },
  URU: {
    id: 'URU',
    name: 'Uruguay',
    shortName: 'URU',
    flag: '\u{1F1FA}\u{1F1FE}',
    confederation: 'CONMEBOL',
    fifaRanking: 9,
    group: 'H',
    isPlayoffTeam: false,
  },

  // ── Group I ──────────────────────────────────────────────────
  FRA: {
    id: 'FRA',
    name: 'France',
    shortName: 'FRA',
    flag: '\u{1F1EB}\u{1F1F7}',
    confederation: 'UEFA',
    fifaRanking: 2,
    group: 'I',
    isPlayoffTeam: false,
  },
  SEN: {
    id: 'SEN',
    name: 'Senegal',
    shortName: 'SEN',
    flag: '\u{1F1F8}\u{1F1F3}',
    confederation: 'CAF',
    fifaRanking: 20,
    group: 'I',
    isPlayoffTeam: false,
  },
  NOR: {
    id: 'NOR',
    name: 'Norway',
    shortName: 'NOR',
    flag: '\u{1F1F3}\u{1F1F4}',
    confederation: 'UEFA',
    fifaRanking: 48,
    group: 'I',
    isPlayoffTeam: false,
  },
  IRQ: {
    id: 'IRQ',
    name: 'Iraq',
    shortName: 'IRQ',
    flag: '\u{1F1EE}\u{1F1F6}',
    confederation: 'AFC',
    fifaRanking: 58,
    group: 'I',
    isPlayoffTeam: false,
  },

  // ── Group J ──────────────────────────────────────────────────
  ARG: {
    id: 'ARG',
    name: 'Argentina',
    shortName: 'ARG',
    flag: '\u{1F1E6}\u{1F1F7}',
    confederation: 'CONMEBOL',
    fifaRanking: 1,
    group: 'J',
    isPlayoffTeam: false,
  },
  ALG: {
    id: 'ALG',
    name: 'Algeria',
    shortName: 'ALG',
    flag: '\u{1F1E9}\u{1F1FF}',
    confederation: 'CAF',
    fifaRanking: 37,
    group: 'J',
    isPlayoffTeam: false,
  },
  AUT: {
    id: 'AUT',
    name: 'Austria',
    shortName: 'AUT',
    flag: '\u{1F1E6}\u{1F1F9}',
    confederation: 'UEFA',
    fifaRanking: 25,
    group: 'J',
    isPlayoffTeam: false,
  },
  JOR: {
    id: 'JOR',
    name: 'Jordan',
    shortName: 'JOR',
    flag: '\u{1F1EF}\u{1F1F4}',
    confederation: 'AFC',
    fifaRanking: 68,
    group: 'J',
    isPlayoffTeam: false,
  },

  // ── Group K ──────────────────────────────────────────────────
  POR: {
    id: 'POR',
    name: 'Portugal',
    shortName: 'POR',
    flag: '\u{1F1F5}\u{1F1F9}',
    confederation: 'UEFA',
    fifaRanking: 4,
    group: 'K',
    isPlayoffTeam: false,
  },
  COL: {
    id: 'COL',
    name: 'Colombia',
    shortName: 'COL',
    flag: '\u{1F1E8}\u{1F1F4}',
    confederation: 'CONMEBOL',
    fifaRanking: 10,
    group: 'K',
    isPlayoffTeam: false,
  },
  UZB: {
    id: 'UZB',
    name: 'Uzbekistan',
    shortName: 'UZB',
    flag: '\u{1F1FA}\u{1F1FF}',
    confederation: 'AFC',
    fifaRanking: 62,
    group: 'K',
    isPlayoffTeam: false,
  },
  COD: {
    id: 'COD',
    name: 'DR Congo',
    shortName: 'COD',
    flag: '\u{1F1E8}\u{1F1E9}',
    confederation: 'CAF',
    fifaRanking: 58,
    group: 'K',
    isPlayoffTeam: false,
  },

  // ── Group L ──────────────────────────────────────────────────
  ENG: {
    id: 'ENG',
    name: 'England',
    shortName: 'ENG',
    flag: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}',
    confederation: 'UEFA',
    fifaRanking: 3,
    group: 'L',
    isPlayoffTeam: false,
  },
  CRO: {
    id: 'CRO',
    name: 'Croatia',
    shortName: 'CRO',
    flag: '\u{1F1ED}\u{1F1F7}',
    confederation: 'UEFA',
    fifaRanking: 16,
    group: 'L',
    isPlayoffTeam: false,
  },
  GHA: {
    id: 'GHA',
    name: 'Ghana',
    shortName: 'GHA',
    flag: '\u{1F1EC}\u{1F1ED}',
    confederation: 'CAF',
    fifaRanking: 61,
    group: 'L',
    isPlayoffTeam: false,
  },
  PAN: {
    id: 'PAN',
    name: 'Panama',
    shortName: 'PAN',
    flag: '\u{1F1F5}\u{1F1E6}',
    confederation: 'CONCACAF',
    fifaRanking: 50,
    group: 'L',
    isPlayoffTeam: false,
  },
}

/** All 48 teams as a flat array, useful for iteration. */
export const TEAM_LIST: Team[] = Object.values(TEAMS)

/**
 * Look up a team by its 3-letter id.
 * Throws if the id is not found (indicates a data bug).
 */
export function getTeam(id: string): Team {
  const team = TEAMS[id]
  if (!team) {
    throw new Error(`Unknown team id: "${id}"`)
  }
  return team
}

/**
 * Return the four teams assigned to a given group.
 */
export function getTeamsByGroup(groupId: GroupId): Team[] {
  return TEAM_LIST.filter((t) => t.group === groupId)
}
