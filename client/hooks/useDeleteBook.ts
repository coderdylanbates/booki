import { useAuth0 } from '@auth0/auth0-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { deleteBook } from '../apis/books.ts'

const audience = 'https://booki/api'

export function useDeleteBook() {
  const { getAccessTokenSilently } = useAuth0()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience },
      })

      if (!token) {
        throw new Error('No access token')
      }

      return deleteBook(token, id)
    },
    onSuccess: async (_, id) => {
      queryClient.removeQueries({
        queryKey: ['book', id],
        exact: true,
      })

      await queryClient.invalidateQueries({
        queryKey: ['books'],
      })
    },
  })
}
