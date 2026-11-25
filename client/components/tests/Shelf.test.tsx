// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import Shelf from '../Shelf.tsx'
import { useBooks } from '../../hooks/useBooks.ts'
import { useDeleteBook } from '../../hooks/useDeleteBook.ts'
import type { Book } from '../../../models/book.ts'

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isAuthenticated: true,
    isLoading: false,
  }),
}))

vi.mock('../../hooks/useBooks.ts', () => ({
  useBooks: vi.fn(),
}))

vi.mock('../../hooks/useDeleteBook.ts', () => ({
  useDeleteBook: vi.fn(),
}))

const mockDeleteBook = vi.fn()

const mockBook: Book = {
  id: 1,
  user_id: 1,
  title: 'Protocols',
  author: 'Andrew Huberman',
  status: 'wishlist',
  current_page: null,
  total_pages: 688,
  rating: null,
  review: null,
}

beforeEach(() => {
  mockDeleteBook.mockReset()

  vi.mocked(useDeleteBook).mockReturnValue({
    mutate: mockDeleteBook,
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useDeleteBook>)

  vi.mocked(useBooks).mockReturnValue({
    data: [mockBook],
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useBooks>)
})

afterEach(() => {
  cleanup()
})

describe('Shelf', () => {
  it("shows the signed-in person's books", () => {
    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', {
      name: 'Protocols',
    })

    expect(link.getAttribute('href')).toBe('/books/1')
    expect(screen.getByText('Andrew Huberman')).toBeTruthy()
  })

  it('shows an empty shelf when the person has no books', () => {
    vi.mocked(useBooks).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useBooks>)

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    expect(screen.getByText('Nothing here yet.')).toBeTruthy()
  })

  it('calls the delete mutation for the selected book', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    const deleteButton = screen.getByRole('button', {
      name: 'Delete Protocols',
    })

    expect(deleteButton).toBeTruthy()
    expect(deleteButton.getAttribute('title')).toBe('Delete book')

    await user.click(deleteButton)

    expect(mockDeleteBook).toHaveBeenCalledWith(1)
    expect(mockDeleteBook).toHaveBeenCalledTimes(1)
  })
})
