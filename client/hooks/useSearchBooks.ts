import { useAuth0 } from '@auth0/auth0-react'
import { useQuery } from '@tanstack/react-query'

import { searchBooks } from '../apis/books.ts'

const audience = 'https://booki/api'

export function useSearchBooks(query: string) {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0()

  return useQuery({
    queryKey: ['searchBooks', query],
    enabled: isAuthenticated && query.trim().length >= 2,
    queryFn: async () => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience },
      })

      if (!token) {
        throw new Error('Access token is missing')
      }

      return searchBooks(token, query.trim())
    },
    staleTime: 1000 * 60 * 5,
  })
}
