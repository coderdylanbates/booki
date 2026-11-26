import { searchBooks, getGoogleBook } from '../Services/googleBooks.ts'
import { Router } from 'express'
import { StatusCodes } from 'http-status-codes'

import checkJwt, { JwtRequest } from '../auth0.ts'
import * as bookDb from '../db/books.ts'
import * as userDb from '../db/users.ts'

const router = Router()

// Search Google Books
router.get('/search', checkJwt, async (req: JwtRequest, res) => {
  const query = req.query.q

  if (typeof query !== 'string' || query.trim().length < 2) {
    res.status(StatusCodes.BAD_REQUEST).json({
      message: 'Search query must be at least 2 characters',
    })
    return
  }

  try {
    const books = await searchBooks(query.trim())
    res.json(books)
  } catch {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: 'Could not search Google Books',
    })
  }
})

// Get all books on the user's shelf
router.get('/', checkJwt, async (req: JwtRequest, res) => {
  const auth0Id = req.auth?.sub

  if (!auth0Id) {
    res.sendStatus(StatusCodes.UNAUTHORIZED)
    return
  }

  try {
    const user = await userDb.getUserByAuth0Id(auth0Id)

    if (!user) {
      res.json([])
      return
    }

    const books = await bookDb.getBooksByUserId(user.id)
    res.json(books)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Something went wrong' })
  }
})

// Get a single book
router.get('/:id', checkJwt, async (req: JwtRequest, res) => {
  const auth0Id = req.auth?.sub

  if (!auth0Id) {
    res.sendStatus(StatusCodes.UNAUTHORIZED)
    return
  }

  const bookId = Number(req.params.id)

  if (!Number.isInteger(bookId)) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: 'Book id must be a number' })
    return
  }

  try {
    const user = await userDb.getUserByAuth0Id(auth0Id)

    if (!user) {
      res.status(StatusCodes.NOT_FOUND).json({
        message: 'User not found',
      })
      return
    }

    const book = await bookDb.getBookForUser(bookId, user.id)

    if (!book) {
      res.status(StatusCodes.NOT_FOUND).json({
        message: 'Book not found',
      })
      return
    }

    res.json(book)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Could not load the book' })
  }
})

// Add a Google book to the user's shelf
router.post('/', checkJwt, async (req: JwtRequest, res) => {
  const auth0Id = req.auth?.sub

  if (!auth0Id) {
    res.sendStatus(StatusCodes.UNAUTHORIZED)
    return
  }

  const { google_books_id } = req.body ?? {}

  if (typeof google_books_id !== 'string' || !google_books_id.trim()) {
    res.status(StatusCodes.BAD_REQUEST).json({
      message: 'Google Books ID is required',
    })
    return
  }

  try {
    const user = await userDb.getUserByAuth0Id(auth0Id)

    if (!user) {
      res.status(StatusCodes.UNAUTHORIZED).json({
        message: 'No user for this account',
      })
      return
    }

    const googleBook = await getGoogleBook(google_books_id.trim())

    const book = await bookDb.createBook(user.id, googleBook)

    res.status(StatusCodes.CREATED).json(book)
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 404) {
      res.status(StatusCodes.NOT_FOUND).json({
        message: 'Book not found in Google Books',
      })
      return
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: 'Could not add the book to your shelf',
    })
  }
})

// Delete a book from the user's shelf
router.delete('/:id', checkJwt, async (req: JwtRequest, res) => {
  const auth0Id = req.auth?.sub

  if (!auth0Id) {
    res.sendStatus(StatusCodes.UNAUTHORIZED)
    return
  }

  const bookId = Number(req.params.id)

  if (!Number.isInteger(bookId) || bookId <= 0) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: 'Book id must be a positive integer' })
    return
  }

  try {
    const user = await userDb.getUserByAuth0Id(auth0Id)

    if (!user) {
      res.status(StatusCodes.NOT_FOUND).json({
        message: 'User not found',
      })
      return
    }

    const deleted = await bookDb.deleteBook(bookId, user.id)

    if (deleted === 0) {
      res.status(StatusCodes.NOT_FOUND).json({
        message: 'Book not found',
      })
      return
    }

    res.sendStatus(StatusCodes.NO_CONTENT)
  } catch (error) {
    console.log(error)
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: 'Could not delete the book',
    })
  }
})

export default router
