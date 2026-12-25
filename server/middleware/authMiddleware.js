import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export default async function protect(req, res, next) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized. Please log in.' })
  }

  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET)
    const user = await User.findById(decoded.id).select('_id')

    if (!user) {
      return res.status(401).json({ message: 'Not authorized. Please log in.' })
    }

    req.userId = user._id
    next()
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again.' })
  }
}