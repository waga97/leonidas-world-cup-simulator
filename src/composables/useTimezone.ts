/**
 * Vue composable for reactive timezone selection and formatting.
 *
 * Wraps the pure timezone utility functions with Vue reactivity so that
 * changing the selected timezone automatically re-renders any component
 * that calls the formatting helpers.
 *
 * Uses module-level state so that every call to `useTimezone()` shares
 * the same timezone selection (singleton pattern).
 */

import { ref, computed } from 'vue'
import {
  detectUserTimezone,
  TIMEZONE_OPTIONS,
  formatMatchTime,
  formatMatchDate,
  formatMatchDateTime,
  getMatchDay,
} from '@/utils/timezone'

// ---------------------------------------------------------------------------
// Module-level (singleton) state
// ---------------------------------------------------------------------------

const _selectedTimezone = ref(detectUserTimezone())

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

export function useTimezone() {
  /**
   * Update the globally-selected timezone.
   */
  function setTimezone(tz: string): void {
    _selectedTimezone.value = tz
  }

  /**
   * Format a UTC ISO string as a local time (e.g. `"15:00"`).
   * Reacts to timezone changes.
   */
  function time(utcISO: string): string {
    return formatMatchTime(utcISO, _selectedTimezone.value)
  }

  /**
   * Format a UTC ISO string as a local date (e.g. `"Wed, Jun 11"`).
   * Reacts to timezone changes.
   */
  function date(utcISO: string): string {
    return formatMatchDate(utcISO, _selectedTimezone.value)
  }

  /**
   * Format a UTC ISO string as a combined date and time
   * (e.g. `"Wed, Jun 11 · 15:00"`). Reacts to timezone changes.
   */
  function dateTime(utcISO: string): string {
    return formatMatchDateTime(utcISO, _selectedTimezone.value)
  }

  /**
   * Get the local calendar day for grouping (e.g. `"2026-06-11"`).
   * Reacts to timezone changes.
   */
  function day(utcISO: string): string {
    return getMatchDay(utcISO, _selectedTimezone.value)
  }

  return {
    /** The currently selected IANA timezone (read-only computed ref). */
    selectedTimezone: computed(() => _selectedTimezone.value),

    /** Update the selected timezone. */
    setTimezone,

    /** Available timezone options for a dropdown selector. */
    timezoneOptions: TIMEZONE_OPTIONS,

    /** Reactive time formatter. */
    time,

    /** Reactive date formatter. */
    date,

    /** Reactive date+time formatter. */
    dateTime,

    /** Reactive day grouper. */
    day,
  }
}
