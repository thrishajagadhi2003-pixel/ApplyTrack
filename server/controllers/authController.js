import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { rules, textError, passwordError } from '../utils/validators.js'

// Letters and numbers that are easy to read (no 0, O, 1, I)
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

// Example: K7M2-9QXA-4TBR-8WVD
function generateRecoveryCode() {
  let chars = ''
  for (let i = 0; i < 16; i += 1) {
    chars += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)]
  }
  return chars.match(/.{4}/g).join('-')
}

// Ignore dashes, spaces and small letters when the user types the code
function normalizeCode(value) {
  return String(value).toUpperCase().replace(/[^A-Z0-9]/g, '')
}

function isValidCodeFormat(normalized) {
  return normalized.length === 16 && [...normalized].every((c) => CODE_ALPHABET.includes(c))
}

function hashCode(normalized) {
  return crypto.createHash('sha256').update(normalized).digest('hex')
}

function hashesMatch(a, b) {
  const first = Buffer.from(a, 'hex')
  const second = Buffer.from(b, 'hex')
  return first.length === second.length && crypto.timingSafeEqual(first, second)
}

// The user details that are safe to send to the frontend (never the password)
function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    preferredLocation: user.preferredLocation || '',
    preferredRoles: user.preferredRoles || '',
  }
}

export async function register(req, res) {
  try {
    const { name, email, password } = req.body

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Name, email and password are required.' })
    }
    if (!name.trim() || !email.trim() || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' })
    }

    const nameProblem = textError(name, { label: 'Name', rule: rules.personName, required: true })
    if (nameProblem) {
      return res.status(400).json({ message: nameProblem })
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || email.trim().length > 254) {
      return res.status(400).json({ message: 'Enter a valid email address.' })
    }
    const passwordProblem = passwordError(password)
    if (passwordProblem) {
      return res.status(400).json({ message: passwordProblem })
    }

    const existing = await User.findOne({ email: email.trim().toLowerCase() })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const recoveryCode = generateRecoveryCode()
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      recoveryCodeHash: hashCode(normalizeCode(recoveryCode)),
    })

    // The recovery code is shown only now. We keep just its hash.
    res.status(201).json({
      token: createToken(user._id),
      user: publicUser(user),
      recoveryCode,
    })
  } catch (error) {
    console.error('Register error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() })
    const passwordMatches = user && (await bcrypt.compare(password, user.password))

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    res.json({ token: createToken(user._id), user: publicUser(user) })
  } catch (error) {
    console.error('Login error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}

// Forgot password: email + recovery code + new password
export async function resetWithRecoveryCode(req, res) {
  // Same message for a wrong email and a wrong code, so nobody can find out who is registered
  const failed = { message: 'Email or recovery code is incorrect.' }

  try {
    const { email, recoveryCode, newPassword } = req.body

    if (
      typeof email !== 'string' ||
      typeof recoveryCode !== 'string' ||
      typeof newPassword !== 'string' ||
      !email.trim() ||
      !recoveryCode.trim()
    ) {
      return res.status(400).json({ message: 'Enter your email, recovery code and a new password.' })
    }

    const passwordProblem = passwordError(newPassword)
    if (passwordProblem) {
      return res.status(400).json({ message: passwordProblem })
    }

    const normalized = normalizeCode(recoveryCode)
    if (!isValidCodeFormat(normalized)) {
      return res.status(400).json(failed)
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+recoveryCodeHash')
    const savedHash = user?.recoveryCodeHash

    if (!savedHash || !hashesMatch(savedHash, hashCode(normalized))) {
      return res.status(400).json(failed)
    }

    // The old code stops working the moment the password changes, and a new code is issued
    const newCode = generateRecoveryCode()
    const updated = await User.findOneAndUpdate(
      { _id: user._id, recoveryCodeHash: savedHash },
      {
        password: await bcrypt.hash(newPassword, 10),
        recoveryCodeHash: hashCode(normalizeCode(newCode)),
      },
      { new: true }
    )

    // If two requests used the same code at the same moment, only one wins
    if (!updated) {
      return res.status(400).json(failed)
    }

    res.json({
      message: 'Password reset successfully. Save your new recovery code.',
      recoveryCode: newCode,
    })
  } catch (error) {
    console.error('Reset with recovery code error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}

// Settings: create a new recovery code (needs the current password)
export async function createRecoveryCode(req, res) {
  try {
    const { currentPassword } = req.body

    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ message: 'Enter your current password.' })
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    const matches = await bcrypt.compare(currentPassword, user.password)
    if (!matches) {
      return res.status(400).json({ message: 'Current password is incorrect.' })
    }

    const recoveryCode = generateRecoveryCode()
    await User.updateOne(
      { _id: user._id },
      { recoveryCodeHash: hashCode(normalizeCode(recoveryCode)) }
    )

    res.json({ recoveryCode })
  } catch (error) {
    console.error('Create recovery code error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}

export async function getProfile(req, res) {
  try {
    const user = await User.findById(req.userId).select('+recoveryCodeHash')
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }
    res.json({ ...publicUser(user), hasRecoveryCode: Boolean(user.recoveryCodeHash) })
  } catch (error) {
    console.error('Profile error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}

export async function updateProfile(req, res) {
  try {
    const { name, preferredLocation, preferredRoles } = req.body

    const problem =
      textError(name, { label: 'Name', rule: rules.personName, required: true }) ||
      textError(preferredLocation, { label: 'Preferred locations', rule: rules.location, max: 200 }) ||
      textError(preferredRoles, { label: 'Preferred roles', rule: rules.roleList, max: 200 })
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const update = { name: name.trim() }
    if (typeof preferredLocation === 'string') update.preferredLocation = preferredLocation.trim()
    if (typeof preferredRoles === 'string') update.preferredRoles = preferredRoles.trim()

    const user = await User.findByIdAndUpdate(req.userId, update, { new: true })
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }
    res.json({ user: publicUser(user) })
  } catch (error) {
    console.error('Update profile error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ message: 'Enter your current password and a new password.' })
    }
    const passwordProblem = passwordError(newPassword)
    if (passwordProblem) {
      return res.status(400).json({ message: passwordProblem })
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({ message: 'New password must be different from your current password.' })
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    const matches = await bcrypt.compare(currentPassword, user.password)
    if (!matches) {
      return res.status(400).json({ message: 'Current password is incorrect.' })
    }

    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()

    res.json({ message: 'Password changed successfully.' })
  } catch (error) {
    console.error('Change password error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}