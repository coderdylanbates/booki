// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

import LandingPage from '../LandingPage.tsx'

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isLoading: false,
    loginWithRedirect: vi.fn(),
  }),
}))

afterEach(() => {
  cleanup()
})

describe('LandingPage', () => {
  it('shows the heading, the body line, and the log in and sign up buttons', () => {
    render(<LandingPage />)

    // console.log(document.body.innerHTML)
    // console.log(screen.getByRole('heading').textContent)

    expect(
      screen.getByRole('heading', { name: 'A home for all your books' }),
    ).toBeTruthy()
    expect(
      screen.getByText(
        'Books you own, stories you’ve loved, and adventures yet to come.',
      ),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Log in' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign up' })).toBeTruthy()
  })
})
