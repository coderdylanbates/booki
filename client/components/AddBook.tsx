import type { FormEvent } from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router'

import type { GoogleBook } from '../../models/book.ts'
import { useAddBook } from '../hooks/useAddBook.ts'
import { useSearchBooks } from '../hooks/useSearchBooks.ts'
import { useDebounce } from '../hooks/useDebounce.ts'

const inputClass =
  'w-full rounded-md border border-[#a8a29a] bg-transparent px-5 py-4 text-[24px] text-[#1c1a17] outline-none focus:border-[#6d28d9]'

export default function AddBook() {
  const [query, setQuery] = useState('')
  const [selectedBook, setSelectedBook] = useState<GoogleBook | null>(null)

  const debouncedQuery = useDebounce(query)
  const {
    data: books,
    isFetching,
    isError,
  } = useSearchBooks(selectedBook ? '' : debouncedQuery)

  const addBook = useAddBook()
  const navigate = useNavigate()

  const showResults =
    !selectedBook && query.trim().length >= 2 && query === debouncedQuery

  function handleSelect(book: GoogleBook) {
    setSelectedBook(book)
    setQuery(book.title)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedBook) return

    addBook.mutate(
      {
        google_books_id: selectedBook.google_books_id,
      },
      { onSuccess: () => navigate('/shelf') },
    )
  }

  return (
    <section className="w-full">
      {addBook.isError && (
        <p className="mb-4 text-[24px] text-[#b91c1c]">
          Database error. Book was not added.
        </p>
      )}

      <h1 className="font-display text-[60px] font-bold">
        A book for the shelf
      </h1>

      <form
        className="mt-7 flex max-w-[760px] flex-col gap-6"
        onSubmit={handleSubmit}
      >
        <div className="relative">
          <label htmlFor="book-search" className="mb-4 block text-[24px]">
            Search for a book
          </label>

          <input
            id="book-search"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelectedBook(null)
            }}
            placeholder="Search by title or author..."
            className={inputClass}
          />

          {showResults && (
            <div className="absolute z-10 mt-2 max-h-96 w-full overflow-y-auto rounded-md border border-[#a8a29a] bg-white shadow-lg">
              {isFetching ? (
                <p className="p-4">Searching...</p>
              ) : isError ? (
                <p className="p-4 text-red-600">Unable to search for books.</p>
              ) : books?.length === 0 ? (
                <p className="p-4">No books found.</p>
              ) : (
                books?.map((book) => (
                  <button
                    key={book.google_books_id}
                    type="button"
                    onClick={() => handleSelect(book)}
                    className="flex w-full items-center gap-4 border-b p-4 text-left hover:bg-purple-50"
                  >
                    {book.cover_url ? (
                      <img
                        src={book.cover_url}
                        alt={`${book.title} cover`}
                        className="h-20 w-14 rounded object-contain"
                      />
                    ) : (
                      <div className="flex h-20 w-14 items-center justify-center rounded bg-gray-200 text-xs">
                        No cover
                      </div>
                    )}

                    <div>
                      <p className="font-semibold">{book.title}</p>
                      <p className="text-sm text-gray-600">{book.author}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {selectedBook && (
          <div className="flex items-center gap-6 rounded-md border p-5">
            {selectedBook.cover_url && (
              <img
                src={selectedBook.cover_url}
                alt={`${selectedBook.title} cover`}
                className="h-40 w-28 object-contain"
              />
            )}

            <div>
              <h2 className="text-2xl font-bold">{selectedBook.title}</h2>
              <p>{selectedBook.author}</p>
              {selectedBook.total_pages !== null && (
                <p>{selectedBook.total_pages} pages</p>
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={!selectedBook || addBook.isPending}
          className="mt-10 w-fit rounded-full bg-[#6631d7] px-10 py-4 text-[24px] font-medium text-white transition-colors hover:bg-[#5b21b6] disabled:opacity-60"
        >
          {addBook.isPending ? 'Adding...' : 'Add to shelf'}
        </button>
      </form>
    </section>
  )
}
