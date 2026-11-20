import { Router } from 'express'
import { StatusCodes } from 'http-status-codes'

import checkJwt, { JwtRequest } from '../auth0.ts'
import * as bookDb from '../db/books.ts'
import * as userDb from '../db/users.ts'

const router = Router()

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
    res.status(StatusCodes.BAD_REQUEST).json({ message: 'Book id must be a number' })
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

export default router
