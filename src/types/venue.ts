/**
 * Venue type definitions for the 2026 FIFA World Cup simulator.
 *
 * The 2026 tournament is jointly hosted by the United States, Canada,
 * and Mexico across multiple stadiums in all three countries.
 */

/**
 * ISO-style abbreviation for the three co-hosting nations.
 */
export type HostCountry = 'USA' | 'CAN' | 'MEX'

/**
 * A stadium hosting one or more World Cup matches.
 */
export interface Venue {
  /**
   * Unique identifier for the venue (e.g. `'dallas'`, `'metlife'`).
   * Used as a foreign key in {@link Match.venueId}.
   */
  id: string

  /**
   * The official FIFA-assigned name for the venue during the tournament
   * (e.g. `'Dallas Stadium'`). This may differ from the commercial
   * stadium name due to FIFA's clean-venue policy.
   */
  fifaName: string

  /**
   * The real commercial name of the stadium
   * (e.g. `'AT&T Stadium'`, `'MetLife Stadium'`).
   */
  stadiumName: string

  /**
   * City and state/province where the venue is located
   * (e.g. `'Arlington, TX'`, `'Toronto, ON'`).
   */
  city: string

  /** Which of the three host countries the venue is in. */
  country: HostCountry

  /** Seated capacity for World Cup configuration. */
  capacity: number

  /**
   * IANA timezone identifier for the venue's local time
   * (e.g. `'America/Chicago'`, `'America/Mexico_City'`).
   */
  timezone: string
}
