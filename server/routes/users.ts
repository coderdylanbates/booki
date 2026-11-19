import { Router } from 'express'
import checkJwt, { type JwtRequest } from '../auth0.ts'
import { upsertUser } from '../db/users.ts'

const router = Router()

router.post('/', checkJwt, async (req: JwtRequest, res) => {
  try {
    const auth0Id = req.auth?.sub

    if (!auth0Id) {
      res.status(401).json({ error: 'Unauthorized' })
      return
    }

    const { name, email } = req.body

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      res.status(400).json({
        error: 'Valid name and email are required',
      })
      return
    }

    const user = await upsertUser({
      auth0_id: auth0Id,
      name: name.trim(),
      email: email.trim(),
    })

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Failed to save user',
    })
  }
})

export default router
