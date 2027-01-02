import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toDomain, compareDomains } from './domains.js'

test('reads the domain from a link or email', () => {
  assert.equal(toDomain('https://www.Acme.com/careers'), 'acme.com')
  assert.equal(toDomain('hr@acme.com'), 'acme.com')
})

test('a lookalike domain does not match', () => {
  assert.match(compareDomains('acme.com', 'acme-careers.com'), /do not match/)
  assert.match(compareDomains('acme.com', 'fakeacme.com'), /do not match/)
  assert.match(compareDomains('acme.com', 'jobs.acme.com'), /Domains match/)
})