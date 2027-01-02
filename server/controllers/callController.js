import mongoose from 'mongoose'
import CallLog from '../models/CallLog.js'
import Application from '../models/Application.js'
import { checkMessage } from '../utils/scamRules.js'
import { maskSensitive } from '../utils/maskSensitive.js'

function fail(res, error) {
  console.error('Call log error:', error.message)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

export async function createCall(req, res) {
  try {
    const { company, phone = '', callDate, notes = '', askedMoney, askedDocs, applicationId } = req.body || {}
    if (typeof company !== 'string' || !company.trim() || company.length > 100) {
      return res.status(400).json({ message: 'Enter the company name.' })
    }
    if (typeof callDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(callDate)) {
      return res.status(400).json({ message: 'Choose the call date.' })
    }
    if (typeof notes !== 'string' || notes.length > 2000 || typeof phone !== 'string' || phone.length > 20) {
      return res.status(400).json({ message: 'Notes or phone number is too long.' })
    }
    if (applicationId) {
      const owned =
        mongoose.isValidObjectId(applicationId) &&
        (await Application.exists({ _id: applicationId, userId: req.userId }))
      if (!owned) return res.status(404).json({ message: 'Application not found.' })
    }

    // Score: rules on the notes, plus the tick boxes (no double counting)
    const { findings } = checkMessage(notes)
    const points = Object.fromEntries(findings.map((f) => [f.ruleId, f.points]))
    if (askedMoney) points.FEE_DEMAND = 50
    if (askedDocs) points.EARLY_ID = 30
    const score = Math.min(100, Object.values(points).reduce((a, b) => a + b, 0))

    const call = await CallLog.create({
      userId: req.userId,
      applicationId: applicationId || null,
      company: company.trim(),
      phone: phone.trim() ? `******${phone.replace(/\D/g, '').slice(-4)}` : '',
      callDate,
      notes: maskSensitive(notes.trim()),
      score,
      level: score >= 50 ? 'High' : score >= 25 ? 'Medium' : 'Low',
    })
    res.status(201).json(call)
  } catch (error) {
    fail(res, error)
  }
}

export async function getCalls(req, res) {
  try {
    res.json(await CallLog.find({ userId: req.userId }).sort({ callDate: -1 }))
  } catch (error) {
    fail(res, error)
  }
}

export async function deleteCall(req, res) {
  try {
    const call =
      mongoose.isValidObjectId(req.params.id) &&
      (await CallLog.findOneAndDelete({ _id: req.params.id, userId: req.userId }))
    if (!call) return res.status(404).json({ message: 'Call not found.' })
    res.json({ message: 'Call deleted.' })
  } catch (error) {
    fail(res, error)
  }
}