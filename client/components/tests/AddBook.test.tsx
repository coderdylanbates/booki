// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import AddBook from '../AddBook.tsx'
import { useAddBook } from '../../hooks/useAddBook.ts'

const mutate = vi.fn()

vi.mock('../../hooks/useAddBook.ts', () => ({
  useAddBook: vi.fn(),
}))

afterEach(() => {
  cleanup()
  mutate.mockReset()
})

function mockAddBook(overrides: Record<string, unknown> = {}) {
  vi.mocked(useAddBook).mockReturnValue({
    mutate,
    isPending: false,
    isError: false,
    ...overrides,
  } as unknown as ReturnType<typeof useAddBook>)
}

function renderAddBook() {
  render(
    <MemoryRouter>
      <AddBook />
    </MemoryRouter>,
  )
}

describe('AddBook', () => {
  it('shows the title and author fields', () => {
    mockAddBook()
    renderAddBook()

    expect(
      screen.getByRole('heading', { name: 'A book for the shelf' }),
    ).toBeTruthy()
    expect(screen.getByLabelText('Title')).toBeTruthy()
    expect(screen.getByLabelText('Author')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Add to shelf' })).toBeTruthy()
  })

  it('shows the database error when the book is not added', () => {
    mockAddBook({ isError: true })
    renderAddBook()

    expect(screen.getByText('Database error. Book was not added.')).toBeTruthy()
  })

  it('submits the title and author', async () => {
    mockAddBook()
    renderAddBook()

    await userEvent.type(screen.getByLabelText('Title'), 'Winnie the Pooh')
    await userEvent.type(screen.getByLabelText('Author'), 'A. A. Milne')
    await userEvent.click(screen.getByRole('button', { name: 'Add to shelf' }))

    expect(mutate).toHaveBeenCalledWith(
      { title: 'Winnie the Pooh', author: 'A. A. Milne' },
      expect.any(Object),
    )
  })
})
