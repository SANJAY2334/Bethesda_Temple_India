import assert from 'node:assert/strict'
import test from 'node:test'
import { revokeToken, isTokenRevoked } from '../services/tokenRevocationService.js'

test('Token Revocation: revokeToken stores token in revocation list', async () => {
  const testToken = 'real-test-token-123'
  const revoked = await revokeToken(testToken)
  assert.equal(revoked, true, 'Should return true')
  assert.equal(
    await isTokenRevoked(testToken),
    true,
    'Token should be in revocation list',
  )
})

test('Token Revocation: isTokenRevoked returns false for non-revoked token', async () => {
  const testToken = 'fresh-token-456'
  const revoked = await isTokenRevoked(testToken)
  assert.equal(revoked, false, 'Should return false for non-revoked token')
})

test('Token Revocation: revoked token cannot be reused', async () => {
  const testToken = 'logout-token-789'

  // Verify not revoked initially
  assert.equal(await isTokenRevoked(testToken), false, 'Should not be revoked initially')

  // Revoke token
  await revokeToken(testToken)

  // Verify token is now revoked
  assert.equal(await isTokenRevoked(testToken), true, 'Should be revoked after logout')
})

test('Token Revocation: multiple tokens managed independently', async () => {
  const token1 = 'token-user-1'
  const token2 = 'token-user-2'

  await revokeToken(token1)

  assert.equal(await isTokenRevoked(token1), true, 'Token 1 should be revoked')
  assert.equal(await isTokenRevoked(token2), false, 'Token 2 should not be revoked')
})
