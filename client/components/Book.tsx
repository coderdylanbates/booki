import { useParams } from 'react-router'

import { useBook } from '../hooks/useBooks.ts'
import BookNotFound from './BookNotFound.tsx'

const statusLabels: Record<string, string> = {
  wishlist: 'Wishlist',
  reading: 'Reading',
  finished: 'Finished',
}

export default function Book() {
  const { id } = useParams()
  const bookId = Number(id)
  const { data: book, isPending, isError } = useBook(bookId)

  if (!Number.isInteger(bookId)) {
    return <BookNotFound />
  }

  if (isPending) {
    return <p className="text-[22px] text-[#6b6357]">Loading...</p>
  }

  if (isError || !book) {
    return <BookNotFound />
  }

  const status = statusLabels[book.status] ?? book.status

  return (
    <article className="flex w-full flex-col gap-10 md:flex-row">
      <div className="w-[240px] shrink-0">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={`${book.title} cover`}
            className="w-full rounded-md object-contain shadow-md"
          />
        ) : (
          <div className="flex h-[350px] items-center justify-center rounded-md bg-[#e7e2da] text-[#6b6357]">
            No cover available
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[22px] tracking-[0.1em] text-[#3a342e]">{status}</p>

        <h1 className="mt-4 font-display text-[64px] leading-[1.05]">
          {book.title}
        </h1>

        <p className="mt-1 text-[36px] text-[#6b6357]">{book.author}</p>

        {book.total_pages ? (
          <p className="mt-8 text-[22px] text-[#3a342e]">
            {book.current_page ?? 0} / {book.total_pages} pages
          </p>
        ) : null}

        {book.rating ? (
          <p className="mt-4 text-[22px] text-[#3a342e]">
            Rated {book.rating} out of 5
          </p>
        ) : null}

        {book.review ? (
          <p className="mt-8 max-w-3xl text-[22px] leading-relaxed text-[#1c1a17]">
            {book.review}
          </p>
        ) : null}
      </div>
    </article>
  )
}
