import { useAuth0 } from '@auth0/auth0-react'
import { useQuery } from '@tanstack/react-query'

import { getBook, getBooks } from '../apis/books.ts'

const audience = 'https://booki/api'

export function useBooks() {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0()

  return useQuery({
    queryKey: ['books'],
    enabled: isAuthenticated,
    queryFn: async () => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience },
      })
      if (!token) {
        throw new Error('Access token is missing')
      }

      return getBooks(token)
    },
  })
}

export function useBook(id: number) {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0()

  return useQuery({
    queryKey: ['book', id],
    enabled: isAuthenticated && Number.isInteger(id),
    queryFn: async () => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience },
      })
      if (!token) {
        throw new Error('Access token is missing')
      }

      return getBook(token, id)
    },
  })
}
