export async function seed(knex) {
  await knex('books').del()
  await knex('users').del()

  await knex('users').insert([
    {
      id: 1,
      auth0_id: 'auth0|jane',
      name: 'Jane Doe',
      email: 'jane.doe@gmail.com',
    },
  ])
}
