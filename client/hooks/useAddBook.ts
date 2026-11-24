import { useAuth0 } from '@auth0/auth0-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createBook } from '../apis/books.ts'

const audience = 'https://booki/api'

export function useAddBook() {
  const { getAccessTokenSilently } = useAuth0()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (book: { title: string; author: string }) => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience },
      })
      if (!token) {
        throw new Error('No access token')
      }
      return createBook(token, book)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
    },
  })
}
