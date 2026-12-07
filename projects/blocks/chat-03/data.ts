export const messages: { role: 'user' | 'assistant'; text: string }[] = [
  { role: 'user', text: 'Write a function that formats cents as dollars.' },
  { role: 'assistant', text: 'I put it in format-money.ts. It uses Intl.NumberFormat, so it handles thousands.' },
]

export const artifact = {
  name: 'format-money.ts',
  language: 'ts',
  code: `const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatMoney = (cents: number): string => dollars.format(cents / 100)`,
}
