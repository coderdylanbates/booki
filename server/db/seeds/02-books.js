export async function seed(knex) {
  await knex('books').del()

  await knex('books').insert([
    {
      id: 1,
      user_id: 1,
      title: 'Protocols',
      author: 'Andrew Huberman',
      status: 'wishlist',
      current_page: null,
      total_pages: 688,
      rating: null,
      review: null,
    },
    {
      id: 2,
      user_id: 1,
      title: 'The Calamity Club',
      author: 'Kathryn Stockett',
      status: 'reading',
      current_page: 120,
      total_pages: 656,
      rating: null,
      review: null,
    },
    {
      id: 3,
      user_id: 1,
      title: 'The Selfish Gene',
      author: 'Richard Dawkins',
      status: 'finished',
      current_page: null,
      total_pages: 544,
      rating: 5,
      review: 'The gene’s-eye view of evolution, fifty years on.',
    },
  ])
}
