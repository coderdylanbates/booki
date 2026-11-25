import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'

import server from '../../server.ts'
import * as bookDb from '../../db/books.ts'
import * as userDb from '../../db/users.ts'

vi.mock('../../auth0.ts', () => ({
  default: (req, _res, next) => {
    req.auth = { sub: 'auth0|jane' }
    next()
  },
}))

vi.mock('../../db/books.ts')
vi.mock('../../db/users.ts')

beforeEach(() => {
  vi.resetAllMocks()
})

describe('GET /api/v1/books', () => {
  it("returns the signed-in person's books", async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue({
      id: 1,
      auth0_id: 'auth0|jane',
      name: 'Jane Doe',
      email: 'jane.doe@gmail.com',
    })
    vi.mocked(bookDb.getBooksByUserId).mockResolvedValue([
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
    ])

    const res = await request(server).get('/api/v1/books')

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].title).toBe('Protocols')
    expect(bookDb.getBooksByUserId).toHaveBeenCalledWith(1)
  })

  it('returns an empty list when the signed-in person has no users row', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(undefined)

    const res = await request(server).get('/api/v1/books')

    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
    expect(bookDb.getBooksByUserId).not.toHaveBeenCalled()
  })

  it('returns 500 when the database fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(userDb.getUserByAuth0Id).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server).get('/api/v1/books')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ message: 'Something went wrong' })
  })
})

describe('GET /api/v1/books/:id', () => {
  const book = {
    id: 1,
    user_id: 1,
    title: 'Protocols',
    author: 'Andrew Huberman',
    status: 'wishlist',
    current_page: null,
    total_pages: 688,
    rating: null,
    review: null,
  }

  it("returns the signed-in person's book", async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue({
      id: 1,
      auth0_id: 'auth0|jane',
      name: 'Jane Doe',
      email: 'jane.doe@gmail.com',
    })
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(book)

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Protocols')
    expect(bookDb.getBookForUser).toHaveBeenCalledWith(1, 1)
  })

  it('rejects an id that is not a number', async () => {
    const res = await request(server).get('/api/v1/books/abc')

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ message: 'Book id must be a number' })
    expect(bookDb.getBookForUser).not.toHaveBeenCalled()
  })

  it('returns 404 when the signed-in person has no users row', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(undefined)

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'User not found' })
    expect(bookDb.getBookForUser).not.toHaveBeenCalled()
  })

  it('returns 404 when that person does not have the book', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue({
      id: 1,
      auth0_id: 'auth0|jane',
      name: 'Jane Doe',
      email: 'jane.doe@gmail.com',
    })
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(undefined)

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'Book not found' })
  })

  it('returns 500 when the database fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(userDb.getUserByAuth0Id).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ message: 'Could not load the book' })
  })
})

describe('POST /api/v1/books', () => {
  it('adds a book to the shelf', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue({
      id: 1,
      auth0_id: 'auth0|jane',
      name: 'Jane Doe',
      email: 'jane.doe@gmail.com',
    })
    vi.mocked(bookDb.createBook).mockResolvedValue({
      id: 9,
      user_id: 1,
      title: 'Winnie the Pooh',
      author: 'A. A. Milne',
      status: 'wishlist',
      current_page: null,
      total_pages: null,
      rating: null,
      review: null,
    })

    const res = await request(server)
      .post('/api/v1/books')
      .send({ title: 'Winnie the Pooh', author: 'A. A. Milne' })

    expect(res.status).toBe(201)
    expect(res.body.title).toBe('Winnie the Pooh')
    expect(bookDb.createBook).toHaveBeenCalledWith(
      1,
      'Winnie the Pooh',
      'A. A. Milne',
    )
  })

  it('rejects a book with no title', async () => {
    const res = await request(server)
      .post('/api/v1/books')
      .send({ title: '   ', author: 'A. A. Milne' })

    expect(res.status).toBe(400)
    expect(bookDb.createBook).not.toHaveBeenCalled()
  })

  it('rejects a title longer than 200 characters', async () => {
    const res = await request(server)
      .post('/api/v1/books')
      .send({ title: 'a'.repeat(201), author: 'A. A. Milne' })

    expect(res.status).toBe(400)
    expect(bookDb.createBook).not.toHaveBeenCalled()
  })
})

describe('DELETE /api/v1/books/:id', () => {
  const user = {
    id: 1,
    auth0_id: 'auth0|jane',
    name: 'Jane Doe',
    email: 'jane.doe@gmail.com',
  }

  it('deletes a book from the shelf', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.deleteBook).mockResolvedValue(1)

    const res = await request(server).delete('/api/v1/books/1')

    expect(res.status).toBe(204)
    expect(bookDb.deleteBook).toHaveBeenCalledWith(1, 1)
  })

  it('returns 404 when the book is not found', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.deleteBook).mockResolvedValue(0)

    const res = await request(server).delete('/api/v1/books/999')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'Book not found' })
  })

  it('rejects an invalid book id', async () => {
    const res = await request(server).delete('/api/v1/books/abc')

    expect(res.status).toBe(400)
    expect(bookDb.deleteBook).not.toHaveBeenCalled()
  })

  it('returns 404 when the user does not exist', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(undefined)

    const res = await request(server).delete('/api/v1/books/1')

    expect(res.status).toBe(404)
    expect(bookDb.deleteBook).not.toHaveBeenCalled()
  })

  it('returns 500 when the database fails', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.deleteBook).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server).delete('/api/v1/books/1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Could not delete the book',
    })
  })
})
