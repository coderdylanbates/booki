// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import Shelf from '../Shelf.tsx'
import { useBooks } from '../../hooks/useBooks.ts'

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({ isAuthenticated: true, isLoading: false }),
}))

vi.mock('../../hooks/useBooks.ts', () => ({
  useBooks: vi.fn(),
}))

afterEach(() => {
  cleanup()
})

describe('Shelf', () => {
  it("shows the signed-in person's books", () => {
    vi.mocked(useBooks).mockReturnValue({
      data: [
        {
          id: 1,
          user_id: 1,
          title: 'Protocols',
          author: 'Andrew Huberman',
          status: 'wishlist',
          current_page: null,
          total_pages: 688,
          rating: null,
          review: null,
        },
      ],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useBooks>)

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: 'Protocols' })

    expect(link.getAttribute('href')).toBe('/books/1')
    expect(screen.getByText('Andrew Huberman')).toBeTruthy()
  })

  it('shows an empty shelf when the person has no books', () => {
    vi.mocked(useBooks).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useBooks>)

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    expect(screen.getByText('Nothing here yet.')).toBeTruthy()
  })
})
