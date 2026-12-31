/** Whole minutes to show, or null when the duration is unknown. */
export const toMinutes = (seconds: number | null): number | null =>
  seconds === null ? null : Math.round(seconds / 60);
