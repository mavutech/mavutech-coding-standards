import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { verify } from './verify.mjs'

const sample = () => JSON.parse(readFileSync(new URL('./example.json', import.meta.url), 'utf8'))
test('the full example covers all six sets of outcomes', () => {
  assert.equal(verify(sample()).cases, 32)
})
for (const key of Object.keys(sample().results)) {
  test(key + ' must have an explicit decision and exact protected effects', () => {
    const report = sample()
    report.results[key].effects++
    assert.throws(() => verify(report), new RegExp(key))
    report.results[key] = { decision: 'skipped', effects: sample().results[key].effects }
    assert.throws(() => verify(report), new RegExp(key))
    delete report.results[key]
    assert.throws(() => verify(report), /results/)
  })
}
test('a partial run cannot certify the full contract', () => {
  const report = sample()
  report.results = Object.fromEntries(Object.entries(report.results).slice(5, 11))
  assert.equal(verify(report, 'proof').cases, 6)
  assert.throws(() => verify(report), /results/)
  assert.throws(() => verify(report, 'proof,proof'), /selection/)
  assert.throws(() => verify(report, '__proto__'), /selection/)
})
test('rejects unexpected evidence, unknown versions and absent provenance', () => {
  const report = sample()
  assert.throws(() => verify({ ...report, schema: 2 }))
  assert.throws(() => verify({ ...report, revision: '' }))
  assert.throws(() => verify({ ...report, notes: 'extra' }))
  report.results.signedOut.raw = 'extra'
  assert.throws(() => verify(report))
})
