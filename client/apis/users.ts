import request from 'superagent'

export interface UserProfile {
  name: string
  email: string
}

export async function saveUser(profile: UserProfile, token: string) {
  const response = await request
    .post('/api/v1/users')
    .set('Authorization', `Bearer ${token}`)
    .send(profile)

  return response.body
}
