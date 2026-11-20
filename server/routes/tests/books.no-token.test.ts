import { describe, expect, it } from 'vitest'
import request from 'supertest'

import server from '../../server.ts'

describe('GET /api/v1/books', () => {
  it('rejects a request with no token', async () => {
    const res = await request(server).get('/api/v1/books')

    expect(res.status).toBe(401)
  })
})
