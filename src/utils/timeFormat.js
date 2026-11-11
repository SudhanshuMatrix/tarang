/**
 * TARANG 4.0 - Timezone & Date Formatting Utilities
 * Provides support for Indian Standard Time (IST, UTC+5:30) and multi-timezone display
 * across Admin and Jersey orders interfaces.
 */

export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata', label: 'India (IST - UTC+5:30)', short: 'IST' },
  { value: 'UTC', label: 'UTC (Universal Coordinated Time)', short: 'UTC' },
  { value: 'local', label: 'Device / Local Time', short: 'Local' },
  { value: 'Asia/Dubai', label: 'Gulf (GST - UTC+4)', short: 'GST' },
  { value: 'America/New_York', label: 'US Eastern (EST/EDT)', short: 'ET' },
  { value: 'Europe/London', label: 'London (GMT/BST)', short: 'UK' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT - UTC+8)', short: 'SGT' },
];

/**
 * Parses any date format present in the database or localStorage:
 * - ISO 8601 strings (e.g. 2026-11-10T01:35:46.000Z)
 * - Indian locale strings (e.g. "28/10/2026, 04:30:15 PM" or "10/11/2026, 07:05:46 AM (IST)")
 * - Standard Date-parsable strings
 */
export function parseAnyDate(rawTimestamp, rawCreatedAt) {
  if (rawCreatedAt) {
    const d = new Date(rawCreatedAt);
    if (!isNaN(d.getTime())) return d;
  }
  if (!rawTimestamp) return null;

  // Clean trailing timezone annotations like "(IST)" or "(UTC)"
  const clean = String(rawTimestamp).replace(/\s*\([A-Za-z0-9_+\- ]+\)\s*$/i, '').trim();

  // Try matching DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[,\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?(?:\s*(AM|PM))?)?/i);
  if (dmyMatch) {
    let [_, day, month, year, hours, minutes, seconds, ampm] = dmyMatch;
    let h = hours ? parseInt(hours, 10) : 0;
    const m = minutes ? parseInt(minutes, 10) : 0;
    const s = seconds ? parseInt(seconds, 10) : 0;
    if (ampm) {
      if (ampm.toUpperCase() === 'PM' && h < 12) h += 12;
      if (ampm.toUpperCase() === 'AM' && h === 12) h = 0;
    }
    // Unqualified date from the Indian portal represents IST (UTC+5:30)
    const utcMs = Date.UTC(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10), h, m, s) - (5.5 * 60 * 60 * 1000);
    return new Date(utcMs);
  }

  // Standard date parser fallback
  const direct = new Date(clean);
  if (!isNaN(direct.getTime())) return direct;

  return null;
}

/**
 * Format timestamp into Indian Time (IST) or chosen timezone with timezone badge.
 * e.g. "10 Nov 2026, 07:05:46 am (IST)"
 */
export function formatJerseyTime(rawTimestamp, rawCreatedAt, timezone = 'Asia/Kolkata', options = {}) {
  const date = parseAnyDate(rawTimestamp, rawCreatedAt);
  if (!date) return rawTimestamp || rawCreatedAt || 'N/A';

  const selectedTz = TIMEZONE_OPTIONS.find(t => t.value === timezone);
  const tzShort = selectedTz ? selectedTz.short : (timezone === 'local' ? 'Local' : timezone.split('/').pop());

  const defaultFormatOptions = {
    day: '2-digit',
    month: options.month || 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: options.includeSeconds !== false ? '2-digit' : undefined,
    hour12: true,
  };

  if (timezone && timezone !== 'local') {
    defaultFormatOptions.timeZone = timezone;
  }

  try {
    const formatted = new Intl.DateTimeFormat('en-IN', defaultFormatOptions).format(date);
    return options.hideBadge ? formatted : `${formatted} (${tzShort})`;
  } catch (err) {
    return date.toLocaleString();
  }
}

/**
 * Returns YYYY-MM-DD string in target timezone for exact matching with HTML5 <input type="date">
 */
export function getDateKey(rawTimestamp, rawCreatedAt, timezone = 'Asia/Kolkata') {
  const d = parseAnyDate(rawTimestamp, rawCreatedAt);
  if (!d) return '';
  try {
    const opts = { year: 'numeric', month: '2-digit', day: '2-digit' };
    if (timezone && timezone !== 'local') opts.timeZone = timezone;
    // 'en-CA' gives standard ISO YYYY-MM-DD
    return new Intl.DateTimeFormat('en-CA', opts).format(d);
  } catch (e) {
    try {
      return d.toISOString().split('T')[0];
    } catch (err) {
      return '';
    }
  }
}

/**
 * Formats YYYY-MM-DD string into a human-readable display label (e.g. "28 Oct 2026")
 */
export function formatDateFilterLabel(dateKey) {
  if (!dateKey) return '';
  try {
    const [year, month, day] = dateKey.split('-').map(Number);
    if (!year || !month || !day) return dateKey;
    const d = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch (e) {
    return dateKey;
  }
}

/**
 * Returns today's YYYY-MM-DD string in target timezone
 */
export function getTodayKey(timezone = 'Asia/Kolkata') {
  const now = new Date();
  try {
    const opts = { year: 'numeric', month: '2-digit', day: '2-digit' };
    if (timezone && timezone !== 'local') opts.timeZone = timezone;
    return new Intl.DateTimeFormat('en-CA', opts).format(now);
  } catch (e) {
    return now.toISOString().split('T')[0];
  }
}

/**
 * Returns the current date formatted in IST with (IST) label
 */
export function getNowInIST() {
  const now = new Date();
  const istString = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  return `${istString} (IST)`;
}
