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
