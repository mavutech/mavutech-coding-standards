import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// Expected effects are cumulative per isolated scenario. Each row starts afresh.
// "effects" counts protected reads or mutations, never security logs or refusal metrics.
const groups = {
  identity: {
    signedIn: ['allow', 1], signedOut: ['deny', 0], expired: ['deny', 0], revoked: ['deny', 0],
    identityUnavailable: ['unavailable', 0],
  },
  proof: {
    approvedApp: ['allow', 1], missingProof: ['deny', 0], wrongApp: ['deny', 0],
    expiredProof: ['deny', 0], invalidProof: ['deny', 0], proofUnavailable: ['unavailable', 0],
  },
  permissions: {
    assigned: ['allow', 1], wrongRole: ['deny', 0], wrongOwner: ['deny', 0],
    wrongTenant: ['deny', 0], restricted: ['deny', 0], forbiddenField: ['deny', 0],
  },
  limits: {
    atLimit: ['allow', 1], aboveLimit: ['limit', 0], afterCooldown: ['allow', 1],
    unrelatedCaller: ['allow', 1],
  },
  writes: {
    firstWrite: ['allow', 1], sameRetry: ['replay', 1], conflictingRetry: ['deny', 1],
    concurrentRetry: ['replay', 1], revokedRetry: ['deny', 1], invalidInput: ['deny', 0],
  },
  recovery: {
    authorizedRelease: ['allow', 1], unauthorizedRelease: ['deny', 0],
    staleRelease: ['deny', 0], auditUnavailable: ['unavailable', 0],
    otherHold: ['deny', 0],
  },
}

function exactKeys(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new Error('Missing or unexpected fields in ' + label)
  }
}

/** Compare isolated boundary results against a scope selected by the caller, never by the evidence. */
export function verify(report, scope = 'all') {
  const names = scope === 'all' ? Object.keys(groups) : scope.split(',')
  if (new Set(names).size !== names.length || names.some(name => !Object.hasOwn(groups, name))) {
    throw new Error('Invalid control selection')
  }
  exactKeys(report, ['schema', 'profile', 'revision', 'results'], 'report')
  if (report.schema !== 1 || ![report.profile, report.revision].every(value =>
    typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(value))) {
    throw new Error('Expected schema 1 with a profile and revision')
  }
  const expected = Object.assign({}, ...names.map(name => groups[name]))
  exactKeys(report.results, Object.keys(expected), 'results')
  for (const [key, [decision, effects]] of Object.entries(expected)) {
    const actual = report.results[key]
    exactKeys(actual, ['decision', 'effects'], key)
    if (actual.decision !== decision || actual.effects !== effects) {
      throw new Error(key + ' expected ' + decision + ' with ' + effects + ' protected effect(s)')
    }
  }
  return { groups: names, cases: Object.keys(expected).length }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const [, , path, scope, ...extra] = process.argv
    if (!path || extra.length) throw new Error('Expected one report and an optional group list')
    const report = JSON.parse(readFileSync(path, 'utf8'))
    const result = verify(report, scope)
    console.log(result.cases + ' recorded outcomes matched for ' + result.groups.join(', '))
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'Invalid report JSON' : error.message)
    process.exitCode = 1
  }
}
