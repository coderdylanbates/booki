import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest'

import connection from '../connection.ts'
import { createBook, getBookForUser, getBooksByUserId } from '../books.ts'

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

  it('returns an empty list when that person has no books', async () => {
    const books = await getBooksByUserId(99)

    expect(books).toEqual([])
  })
})

describe('getBookForUser', () => {
  it("returns that person's book", async () => {
    const book = await getBookForUser(1, 1)

    expect(book?.title).toBe('Protocols')
    expect(book?.user_id).toBe(1)
  })

  it("does not return someone else's book", async () => {
    const book = await getBookForUser(1, 99)

    expect(book).toBeUndefined()
  })
})

describe('createBook', () => {
  it('adds the book to that person as a wishlist item', async () => {
    const book = await createBook(1, 'Winnie the Pooh', 'A. A. Milne')

    expect(book).toMatchObject({
      user_id: 1,
      title: 'Winnie the Pooh',
      author: 'A. A. Milne',
      status: 'wishlist',
    })
    expect(typeof book.id).toBe('number')

    const books = await getBooksByUserId(1)
    expect(books).toHaveLength(4)
  })
})
