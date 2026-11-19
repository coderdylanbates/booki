import db from './connection.ts'

export interface NewUser {
  auth0_id: string
  name: string
  email: string
}

export async function upsertUser(user: NewUser) {
  await db('users').insert(user).onConflict('auth0_id').merge({
    name: user.name,
    email: user.email,
  })

  return db('users').where('auth0_id', user.auth0_id).first()
}
