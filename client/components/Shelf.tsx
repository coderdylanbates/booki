import { useAuth0 } from '@auth0/auth0-react'
import { Link } from 'react-router'

import { useBooks } from '../hooks/useBooks.ts'

export default function Shelf() {
  const { isAuthenticated, isLoading } = useAuth0()
  const { data: books, isPending, isError } = useBooks()

  if (isLoading || (isAuthenticated && isPending)) {
    return <p>Loading</p>
  }

  if (isError) {
    return <p>Something went wrong</p>
  }

  return (
    <>
      <h1>Shelf</h1>
      {!books || books.length === 0 ? (
        <p>Nothing here yet.</p>
      ) : (
        <ul>
          {books.map((book) => (
            <li key={book.id}>
              <Link to={`/books/${book.id}`}>{book.title}</Link>
              <span> {book.author}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
