import request from 'superagent'
import { GoogleBook } from '../../models/book.ts'

const BASE_URL = 'https://www.googleapis.com/books/v1/volumes'

interface GoogleVolume {
  id: string
  volumeInfo: {
    title: string
    authors?: string[]
    pageCount?: number
    imageLinks?: {
      thumbnail?: string
    }
  }
}

export async function searchBooks(query: string): Promise<GoogleBook[]> {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY

  if (!apiKey) {
    throw new Error('Google Books API key is missing')
  }

  const response = await request.get(BASE_URL).query({
    q: query,
    key: apiKey,
    maxResults: 8,
    orderBy: 'relevance',
    printType: 'books',
  })

  const books: GoogleVolume[] = response.body.items ?? []

  return books.map((book) => ({
    google_books_id: book.id,
    title: book.volumeInfo.title,
    author: book.volumeInfo.authors?.join(', ') || 'Unknown author',
    cover_url:
      book.volumeInfo.imageLinks?.thumbnail?.replace('http://', 'https://') ??
      null,
    total_pages: book.volumeInfo.pageCount ?? null,
  }))
}

export async function getGoogleBook(id: string): Promise<GoogleBook> {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY

  if (!apiKey) {
    throw new Error('Google Books API key is missing')
  }

  const response = await request
    .get(`${BASE_URL}/${encodeURIComponent(id)}`)
    .query({ key: apiKey })

  const book: GoogleVolume = response.body

  return {
    google_books_id: book.id,
    title: book.volumeInfo.title,
    author: book.volumeInfo.authors?.join(', ') || 'Unknown author',
    cover_url:
      book.volumeInfo.imageLinks?.thumbnail?.replace('http://', 'https://') ??
      null,
    total_pages: book.volumeInfo.pageCount ?? null,
  }
}
