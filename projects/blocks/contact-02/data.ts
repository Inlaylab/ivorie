export type Topic = 'sales' | 'support' | 'security'

export const topics: { value: Topic; label: string; note: string; reply: string }[] = [
  { value: 'sales', label: 'Sales', note: 'Pricing, contracts and a demo.', reply: 'one working day' },
  { value: 'support', label: 'Support', note: 'A problem with a project.', reply: '4 hours on working days' },
  { value: 'security', label: 'Security', note: 'Reviews and vulnerability reports.', reply: '24 hours, every day' },
]

export const teamSizes = ['1 to 10', '11 to 50', '51 to 200', 'More than 200']
