import db from './connection.ts'

export interface User {
  id: number
  auth0_id: string
  name: string
  email: string
}

export async function getUserByAuth0Id(auth0Id: string) {
  const user = await db('users').where({ auth0_id: auth0Id }).first()
  return user as User | undefined
}
