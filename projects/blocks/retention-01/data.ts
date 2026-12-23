/** Teams that signed up in one month. Replace with rows from your warehouse. */
export interface Cohort {
  label: string
  size: number
  /** Percent still deploying, one value per month since sign-up. */
  retention: number[]
  /** Of `size`: created a project, deployed, invited a teammate, paid. */
  funnel: [number, number, number, number]
}

const MONTHS = ['Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026']
const SIZES = [412, 468, 455, 521, 497, 540, 506, 489, 575, 612, 598, 641]
/** The average share left after each month; newer cohorts hold a little better. */
const CURVE = [100, 68, 57, 51, 47, 44, 42, 40, 39, 38, 37, 36]

export const cohorts: Cohort[] = MONTHS.map((label, i) => {
  const size = SIZES[i]
  const share = (part: number) => Math.round(size * part)
  const lift = i - 6 + ((i * 5) % 4) - 1
  return {
    label,
    size,
    retention: CURVE.slice(0, MONTHS.length - i).map((v, month) => (month ? v + Math.round(lift / 2) : v)),
    funnel: [share(0.66 + (i % 3) * 0.02), share(0.49 + (i % 4) * 0.01), share(0.23 + (i % 2) * 0.02), share(0.11 + (i % 5) * 0.005)],
  }
})

export const funnelSteps = ['Signed up', 'New project', 'Deployed', 'Invited team', 'Paid']
