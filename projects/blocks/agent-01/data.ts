export const task = 'Make the orders page load faster'

export const thought = 'The orders page filters by customer and date. Neither column is indexed, so each load reads the whole table.'

export const trace = [
  { title: 'Read the slow query log', detail: '1.8 s' },
  { title: 'Opened db/orders.sql', detail: '120 lines' },
]

export const diff = '+create index orders_customer_date\n+  on orders (customer_id, created_at);'

export const command = 'npm run migrate'
