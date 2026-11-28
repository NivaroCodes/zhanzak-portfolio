const FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// "2026-03-27" becomes "27 March 2026". An ISO date is midnight UTC, so the day never shifts.
export const formatEventDate = (iso: string) => FORMAT.format(new Date(iso));
