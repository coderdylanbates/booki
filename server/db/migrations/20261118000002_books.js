/**
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  return knex.schema.createTable('books', (table) => {
    table.increments('id').primary()
    table.integer('user_id').references('users.id').onDelete('CASCADE')
    table.string('title')
    table.string('author')
    table.string('status')
    table.integer('current_page')
    table.integer('total_pages')
    table.integer('rating')
    table.string('review')
  })
}

export async function down(knex) {
  return knex.schema.dropTable('books')
}
