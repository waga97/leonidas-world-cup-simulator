/**
 * Timezone conversion utilities for the 2026 FIFA World Cup simulator.
 *
 * All functions use the built-in `Intl.DateTimeFormat` API for timezone
 * conversion -- no third-party date libraries required.
 */

/**
 * Common GMT offsets for the timezone selector dropdown.
 * Values are IANA timezone identifiers.
 */
export const TIMEZONE_OPTIONS: { label: string; value: string }[] = [
  { label: 'GMT-12 (Baker Island)', value: 'Etc/GMT+12' },
  { label: 'GMT-11 (Samoa)', value: 'Pacific/Pago_Pago' },
  { label: 'GMT-10 (Hawaii)', value: 'Pacific/Honolulu' },
  { label: 'GMT-9 (Alaska)', value: 'America/Anchorage' },
  { label: 'GMT-8 (Pacific)', value: 'America/Los_Angeles' },
  { label: 'GMT-7 (Mountain)', value: 'America/Denver' },
  { label: 'GMT-6 (Central)', value: 'America/Chicago' },
  { label: 'GMT-5 (Eastern)', value: 'America/New_York' },
  { label: 'GMT-4 (Atlantic)', value: 'America/Halifax' },
  { label: 'GMT-3 (Argentina)', value: 'America/Argentina/Buenos_Aires' },
  { label: 'GMT-2', value: 'Etc/GMT+2' },
  { label: 'GMT-1 (Azores)', value: 'Atlantic/Azores' },
  { label: 'GMT+0 (London)', value: 'Europe/London' },
  { label: 'GMT+1 (Paris)', value: 'Europe/Paris' },
  { label: 'GMT+2 (Cairo)', value: 'Africa/Cairo' },
  { label: 'GMT+3 (Moscow)', value: 'Europe/Moscow' },
  { label: 'GMT+3:30 (Tehran)', value: 'Asia/Tehran' },
  { label: 'GMT+4 (Dubai)', value: 'Asia/Dubai' },
  { label: 'GMT+5 (Karachi)', value: 'Asia/Karachi' },
  { label: 'GMT+5:30 (Mumbai)', value: 'Asia/Kolkata' },
  { label: 'GMT+6 (Dhaka)', value: 'Asia/Dhaka' },
  { label: 'GMT+7 (Bangkok)', value: 'Asia/Bangkok' },
  { label: 'GMT+8 (Singapore)', value: 'Asia/Singapore' },
  { label: 'GMT+9 (Tokyo)', value: 'Asia/Tokyo' },
  { label: 'GMT+10 (Sydney)', value: 'Australia/Sydney' },
  { label: 'GMT+11', value: 'Pacific/Noumea' },
  { label: 'GMT+12 (Auckland)', value: 'Pacific/Auckland' },
]

/**
 * Format a UTC ISO string as a local time in the given timezone.
 *
 * @returns A time string like `"15:00"`.
 */
export function formatMatchTime(utcISO: string, timezone: string): string {
  const date = new Date(utcISO)
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return formatter.format(date)
}

/**
 * Format a UTC ISO string as a local date in the given timezone.
 *
 * @returns A date string like `"Wed, Jun 11"`.
 */
export function formatMatchDate(utcISO: string, timezone: string): string {
  const date = new Date(utcISO)
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  return formatter.format(date)
}

/**
 * Format a UTC ISO string as a combined local date and time.
 *
 * @returns A string like `"Wed, Jun 11 · 15:00"`.
 */
export function formatMatchDateTime(utcISO: string, timezone: string): string {
  return `${formatMatchDate(utcISO, timezone)} \u00B7 ${formatMatchTime(utcISO, timezone)}`
}

/**
 * Return the local calendar date for a UTC ISO string in the given timezone.
 * Useful for grouping matches by day.
 *
 * @returns A date string in `"YYYY-MM-DD"` format (e.g. `"2026-06-11"`).
 */
export function getMatchDay(utcISO: string, timezone: string): string {
  const date = new Date(utcISO)
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  // en-CA locale formats as YYYY-MM-DD natively
  return formatter.format(date)
}

/**
 * Detect the user's local IANA timezone identifier.
 *
 * @returns An IANA timezone string (e.g. `"America/New_York"`).
 *          Falls back to `"America/New_York"` if detection fails.
 */
export function detectUserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return 'America/New_York'
  }
}
