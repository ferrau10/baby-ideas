const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad = (n: number) => String(n).padStart(2, "0");
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Tuesday, 15 Dec" */
export function formatToday(now: Date): string {
  return `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]}`;
}

/** "15 Dec" */
export function formatShortDate(now: Date): string {
  return `${now.getDate()} ${MONTHS[now.getMonth()]}`;
}

/** "Today, 16:10", "Yesterday, 16:10" or "Tue, 15 Dec, 16:10" */
export function formatWhen(then: Date, now: Date): string {
  const time = `${pad(then.getHours())}:${pad(then.getMinutes())}`;
  const days = Math.round((startOfDay(now) - startOfDay(then)) / 86_400_000);
  if (days <= 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return `${DAYS[then.getDay()].slice(0, 3)}, ${then.getDate()} ${MONTHS[then.getMonth()]}, ${time}`;
}

export function pluralMonths(n: number): string {
  return n === 1 ? "1 month" : `${n} months`;
}
