import db from './connection.ts'
import { Book } from '../../models/book.ts'

export async function getBooksByUserId(userId: number) {
  const books = await db('books').where({ user_id: userId }).select()
  return books as Book[]
}

export async function getBookForUser(bookId: number, userId: number) {
  const book = await db('books').where({ id: bookId, user_id: userId }).first()
  return book as Book | undefined
}

export async function createBook(
  userId: number,
  title: string,
  author: string,
) {
  const [insertedId] = await db('books').insert({
    user_id: userId,
    title,
    author,
    status: 'wishlist',
  })

  const book = await db('books')
    .where({ id: Number(insertedId) })
    .first()

  return book as Book
}

export async function deleteBook(bookId: number, userId: number) {
  return db('books')
    .where({
      id: bookId,
      user_id: userId,
    })
    .delete()
}
