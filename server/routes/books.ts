import { searchBooks } from '../services/googleBooks.ts'
import { Router } from 'express'
import { StatusCodes } from 'http-status-codes'

import checkJwt, { JwtRequest } from '../auth0.ts'
import * as bookDb from '../db/books.ts'
import * as userDb from '../db/users.ts'

const router = Router()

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
      res.status(StatusCodes.NOT_FOUND).json({ message: 'User not found' })
      return
    }

    const book = await bookDb.getBookForUser(bookId, user.id)
    if (!book) {
      res.status(StatusCodes.NOT_FOUND).json({ message: 'Book not found' })
      return
    }

    res.json(book)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Could not load the book' })
  }
})

router.post('/', checkJwt, async (req: JwtRequest, res) => {
  const auth0Id = req.auth?.sub
  if (!auth0Id) {
    res.sendStatus(StatusCodes.UNAUTHORIZED)
    return
  }

  const { title, author } = req.body ?? {}
  const cleanTitle = typeof title === 'string' ? title.trim() : ''
  const cleanAuthor = typeof author === 'string' ? author.trim() : ''

  if (!cleanTitle || !cleanAuthor) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: 'Title and author are required' })
    return
  }

  if (cleanTitle.length > 200 || cleanAuthor.length > 200) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: 'Title and author must be 200 characters or fewer' })
    return
  }

  try {
    const user = await userDb.getUserByAuth0Id(auth0Id)
    if (!user) {
      res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: 'No user for this account' })
      return
    }

    const book = await bookDb.createBook(user.id, cleanTitle, cleanAuthor)
    res.status(StatusCodes.CREATED).json(book)
  } catch (error) {
    console.log(error)
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'Database error. Book was not added.' })
  }
})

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
      res.status(StatusCodes.NOT_FOUND).json({ message: 'User not found' })
      return
    }

    const deleted = await bookDb.deleteBook(bookId, user.id)

    if (deleted === 0) {
      res.status(StatusCodes.NOT_FOUND).json({ message: 'Book not found' })
      return
    }

    res.sendStatus(StatusCodes.NO_CONTENT)
  } catch (error) {
    console.log(error)
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: 'Could not delete the book' })
  }
})

export default router
