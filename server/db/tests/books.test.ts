import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest'

import connection from '../connection.ts'
import { getBooksByUserId } from '../books.ts'

beforeAll(async () => {
  await connection.migrate.latest()
})

beforeEach(async () => {
  await connection.seed.run()
})

afterAll(async () => {
  await connection.destroy()
})

describe('getBooksByUserId', () => {
  it('returns the books for that person', async () => {
    const books = await getBooksByUserId(1)

    expect(books).toHaveLength(3)
    expect(books.map((book) => book.title)).toEqual([
      'Protocols',
      'The Calamity Club',
      'The Selfish Gene',
    ])
  })
})
