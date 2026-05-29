const monthFormatterCache = new Map<string, Intl.DateTimeFormat>();

function monthFormatter(timezone: string): Intl.DateTimeFormat {
  const existing = monthFormatterCache.get(timezone);
  if (existing) {
    return existing;
  }

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit"
  });
  monthFormatterCache.set(timezone, formatter);
  return formatter;
}

export function billingMonthKey(date: Date, timezone: string): string {
  const parts = monthFormatter(timezone).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;

  if (!year || !month) {
    throw new Error(`Unable to format billing month for timezone ${timezone}`);
  }

  return `${year}-${month}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function addMonthsUtc(date: Date, months: number): Date {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
}

export function daysBetween(start: Date, end: Date): number {
  return Math.max(0, (end.getTime() - start.getTime()) / 86_400_000);
}
