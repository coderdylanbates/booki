/**
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  return knex.schema.alterTable('books', (table) => {
    table.string('google_books_id').nullable()
    table.string('cover_url').nullable()
  })
}

export async function down(knex) {
  return knex.schema.alterTable('books', (table) => {
    table.dropColumn('google_books_id')
    table.dropColumn('cover_url')
  })
}
