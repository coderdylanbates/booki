import type { FormEvent } from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router'

import { useAddBook } from '../hooks/useAddBook.ts'

const inputClass =
  'w-full rounded-md border border-[#a8a29a] bg-transparent px-5 py-4 text-[24px] text-[#1c1a17] outline-none focus:border-[#6d28d9]'

export default function AddBook() {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const addBook = useAddBook()
  const navigate = useNavigate()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    addBook.mutate(
      { title: title.trim(), author: author.trim() },
      { onSuccess: () => navigate('/shelf') },
    )
  }

  return (
    <section className="w-full">
      {addBook.isError ? (
        <p className="mb-4 text-[24px] tracking-[0.02em] text-[#b91c1c]">
          Database error. Book was not added.
        </p>
      ) : null}

      <h1 className="font-display text-[60px] font-bold">
        A book for the shelf
      </h1>

      <form
        className="mt-7 flex max-w-[760px] flex-col gap-10"
        onSubmit={handleSubmit}
      >
        <label className="flex flex-col gap-4">
          <span className="text-[24px] tracking-[0.02em] text-[#3a342e]">
            Title
          </span>
          <input
            required
            name="title"
            autoComplete="off"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Winnie the Pooh"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-4">
          <span className="text-[24px] tracking-[0.02em] text-[#3a342e]">
            Author
          </span>
          <input
            required
            name="author"
            autoComplete="off"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="A. A. Milne"
            className={inputClass}
          />
        </label>

        <button
          type="submit"
          disabled={addBook.isPending}
          className="mt-10 w-fit rounded-full bg-[#6631d7] px-10 py-4 text-[24px] font-medium text-white transition-colors hover:bg-[#5b21b6] disabled:opacity-60"
        >
          Add to shelf
        </button>
      </form>
    </section>
  )
}
