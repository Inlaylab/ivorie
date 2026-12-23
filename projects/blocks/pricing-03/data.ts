export const rate = {
  /** Dollars per seat per month. */
  seat: 20,
  maxSeats: 10,
  /** Build minutes a month the team shares at no extra cost. */
  includedMinutes: 3000,
  /** Dollars per started thousand of extra minutes. */
  extraThousand: 8,
  maxMinutes: 15000,
}

/** One month on the plan, in whole dollars. Your billing system has the last word. */
export function estimate(seats: number, minutes: number): { seats: number; extra: number; total: number } {
  const forSeats = seats * rate.seat
  const extra = Math.ceil(Math.max(0, minutes - rate.includedMinutes) / 1000) * rate.extraThousand
  return { seats: forSeats, extra, total: forSeats + extra }
}
