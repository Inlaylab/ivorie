export interface Invoice {
  id: string
  customer: string
  plan: 'Team' | 'Scale' | 'Enterprise'
  /** `YYYY-MM-DD`. */
  issued: string
  due: string
  amount: number
  status: 'Paid' | 'Open' | 'Overdue'
}

const invoice = (n: number, customer: string, plan: Invoice['plan'], issued: string, due: string, amount: number, status: Invoice['status']): Invoice => ({
  id: `INV-${n}`,
  customer,
  plan,
  issued,
  due,
  amount,
  status,
})

/** Newest first. Today in this data is 2026-11-23. */
export const invoices: Invoice[] = [
  invoice(2048, 'Harbor Nine', 'Scale', '2026-11-20', '2026-12-04', 1240, 'Open'),
  invoice(2047, 'Tessel Works', 'Team', '2026-11-18', '2026-12-02', 290, 'Open'),
  invoice(2046, 'Quillon Labs', 'Enterprise', '2026-11-15', '2026-11-29', 6800, 'Open'),
  invoice(2045, 'Fernway', 'Team', '2026-11-12', '2026-11-26', 348.5, 'Paid'),
  invoice(2044, 'Brightmoor', 'Scale', '2026-11-09', '2026-11-23', 1575.5, 'Open'),
  invoice(2043, 'Kestrel Data', 'Scale', '2026-11-05', '2026-11-19', 990, 'Paid'),
  invoice(2042, 'Oakline', 'Team', '2026-11-03', '2026-11-17', 290, 'Overdue'),
  invoice(2041, 'Pinewatch', 'Enterprise', '2026-11-01', '2026-11-15', 5400, 'Paid'),
  invoice(2040, 'Harbor Nine', 'Scale', '2026-10-20', '2026-11-03', 1180, 'Paid'),
  invoice(2039, 'Tessel Works', 'Team', '2026-10-18', '2026-11-01', 290, 'Paid'),
  invoice(2038, 'Quillon Labs', 'Enterprise', '2026-10-15', '2026-10-29', 6800, 'Paid'),
  invoice(2037, 'Marlow Systems', 'Scale', '2026-10-12', '2026-10-26', 2130, 'Overdue'),
  invoice(2036, 'Fernway', 'Team', '2026-10-12', '2026-10-26', 312, 'Paid'),
  invoice(2035, 'Brightmoor', 'Scale', '2026-10-09', '2026-10-23', 1490, 'Paid'),
  invoice(2034, 'Kestrel Data', 'Scale', '2026-10-05', '2026-10-19', 940, 'Paid'),
  invoice(2033, 'Oakline', 'Team', '2026-10-03', '2026-10-17', 290, 'Overdue'),
  invoice(2032, 'Pinewatch', 'Enterprise', '2026-10-01', '2026-10-15', 5400, 'Paid'),
  invoice(2031, 'Harbor Nine', 'Scale', '2026-09-20', '2026-10-04', 1105.5, 'Paid'),
  invoice(2030, 'Tessel Works', 'Team', '2026-09-18', '2026-10-02', 290, 'Paid'),
  invoice(2029, 'Quillon Labs', 'Enterprise', '2026-09-15', '2026-09-29', 6200, 'Paid'),
]
