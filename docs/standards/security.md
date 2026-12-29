# Security Standards
# Mavutech Engineering — docs/standards/security.md

For enterprise controls and verification evidence, use [Enterprise Security](enterprise-security.md). For build and operational controls, use [Enterprise DevOps](enterprise-devops.md).

---

## Posture

Security is evaluated on every task regardless of type. AI-assisted attacks, dependency
poisoning, prompt injection into AI-integrated features, and data exfiltration are active
and growing threats. Enterprise grade means secure by default — not secured after the fact.

---

## Authentication and Authorization

### Rules
- Every API endpoint is protected by auth middleware unless explicitly marked public
- Firebase Auth ID tokens verified server-side on every protected request — never trust client-side auth state for sensitive operations
- Role-based access control (RBAC) enforced at the service layer — not just the route
- Token expiry handled gracefully — expired tokens trigger re-auth, not silent failures
- Do not manually copy tokens into browser storage, Redux or logs. Document approved identity-SDK persistence and shared-device behavior; prefer a suitable server-session model where applicable. Server session cookies require HttpOnly, Secure and an appropriate SameSite/CSRF policy.

### Pattern — Server-Side Token Verification
```ts
// Every protected route runs through this middleware
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split('Bearer ')[1];
  if (!token) {
    return sendError(res, 'UNAUTHORIZED', 'Missing token.', requestId, 401);
  }
  try {
    req.user = await getAuth().verifyIdToken(token);
    next();
  } catch {
    return sendError(res, 'UNAUTHORIZED', 'Invalid or expired token.', requestId, 401);
  }
};
```

---

## Input Validation and Sanitization

### Rules
- Validate all inputs server-side regardless of client-side validation
- Validate input against its allowed schema; encode for the rendering context and sanitize permitted rich content with a vetted library. Do not blindly rewrite legal documents or other evidence.
- Whitelist expected values — never blacklist
- Reject requests that fail validation before they reach the service layer
- Never trust query params, headers, route params, or request body without validation

### Pattern — Validation Middleware (Express)
```ts
import Joi from 'joi';

/**
 * Validates request body against a Joi schema.
 * Rejects the request before it reaches the controller if validation fails.
 *
 * @param {Joi.Schema} schema - Validation schema
 */
export const validateBody = (schema: Joi.Schema) => (
  req: Request, res: Response, next: NextFunction
) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return sendError(
      res,
      'VALIDATION_ERROR',
      'Request validation failed.',
      req.headers['x-request-id'] as string,
      400,
      { fields: error.details.map(d => ({ field: d.path.join('.'), message: d.message })) }
    );
  }
  next();
};
```

---

## Data Exposure

### Rules
- Never return internal database IDs, stack traces, or system error messages to the client
- Strip sensitive fields before sending any response (passwords, tokens, internal flags)
- Use response DTOs (Data Transfer Objects) — never return raw database documents
- Never log PII (emails, phone numbers, names, addresses) in console or error tracking
- Paginate all list endpoints — never return unbounded datasets

### Pattern — Response DTO
```ts
/**
 * Strips sensitive fields and returns a safe public user representation.
 *
 * @param {UserDocument} user - Raw Firestore user document
 * @returns {PublicUser} Safe user shape for API responses
 */
const toPublicUser = (user: UserDocument): PublicUser => ({
  id: user.id,
  displayName: user.displayName,
  avatarUrl: user.avatarUrl,
  // passwordHash, internalFlags, adminNotes — never included
});
```

---

## XSS Prevention (Web)

- Never use `dangerouslySetInnerHTML` — if unavoidable, sanitize with DOMPurify first
- Never construct HTML strings from user input
- Never set `href`, `src`, or `action` attributes from unvalidated user data
- CSP headers configured at server or CDN level for all web responses

```ts
// If dangerouslySetInnerHTML is truly unavoidable:
import DOMPurify from 'dompurify';

const safeHtml = DOMPurify.sanitize(userSuppliedContent);
<div dangerouslySetInnerHTML={{ __html: safeHtml }} />
```

---

## Injection Prevention

### SQL / NoSQL Injection
- Never construct Firestore queries with raw string concatenation from user input
- Always use parameterized SDK calls — never string-built query paths

```ts
// Good
db.collection('users').doc(userId).get();

// Bad — never do this
db.collection(`users/${req.params.userId}`).get(); // if userId is unsanitized
```

### Command Injection
- Never pass user input to `exec`, `spawn`, `eval`, or `Function()` constructors
- Never use `eval` anywhere in the codebase

---

## Dependency Security

- Run `npm audit` before adding any new package
- Flag any package with zero community traction, no recent updates, or unknown maintainer
- Lock dependency versions in `package-lock.json` — never use `*` or loose ranges in production
- Never install packages suggested by AI without independently verifying the package exists on npmjs.com
  (AI package hallucination is an active attack vector — attackers register fake packages matching hallucinated names)
- Review `package.json` scripts before running in a new codebase — malicious `postinstall` scripts exist

---

## Environment and Secrets

- Keep secrets out of source and client bundles. Use ignored local environment files for development; prefer managed secrets and short-lived workload identities in deployed environments. Public client configuration is not a server credential.
- `.env` files always in `.gitignore` — never committed under any circumstance
- Maintain `.env.example` with placeholder values and comments
- Never hardcode any credential, key, or environment-specific URL in source code
- Rotate any secret that is accidentally committed immediately — assume it is compromised
- Use separate Firebase projects (and separate credential sets) for dev, staging, and production

---

## API Security (Express)

- Rate limiting on all public and auth endpoints (use `express-rate-limit`)
- Helmet.js applied globally for security headers
- CORS configured explicitly — never use `origin: '*'` in production
- Request size limits set — never accept unbounded request bodies
- All endpoints return only the standard response envelope — no raw Express error responses

```ts
// src/app.ts — apply globally
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';

app.use(helmet());
app.use(cors({ origin: CONFIG.ALLOWED_ORIGINS, credentials: true }));
app.use(express.json({ limit: '10kb' })); // reject oversized bodies
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
}));
```

---

## Firebase Security Rules

- Every collection has explicit, restrictive rules — no wildcards in production
- User data always scoped: `request.auth.uid == userId`
- Never deploy with `allow read, write: if true`
- Rules reviewed and tested before every production deployment

```
// Illustrative direct-client-write pattern only; not the API-owned-write default.
// Requires field/state restrictions before real use; see firebase-data-access.md.
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    // Every collection explicitly defined — no catch-all rules
  }
}
```

---

## AI-Specific Threat Vectors

As AI is increasingly integrated into features and development workflows, additional
attack surfaces must be considered:

- **Prompt Injection:** If any feature processes user input through an AI model, sanitize
  and bound the input before sending, but never treat sanitization as a reliable defense against prompt injection. Separate untrusted content from privileged instructions and enforce permissions at retrieval/tool boundaries. See [AI security](ai-security.md).

- **Data Exfiltration via AI:** Never include sensitive data (tokens, PII, internal configs)
  in prompts sent to external AI APIs.

- **Model Output Trust:** Never trust AI-generated content as authoritative without validation.
  Treat AI output like user input — sanitize before rendering or storing.

- **Supply Chain via AI Suggestions:** Always verify package names on npmjs.com before
  installing anything an AI recommends. AI models hallucinate package names, and attackers
  pre-register those names with malicious code.

---

## Security Refactor Checklist

When auditing any codebase for security, flag:

- [ ] Unprotected API endpoints (no auth middleware)
- [ ] User input used without validation or sanitization
- [ ] Sensitive data in Redux state, localStorage, or sessionStorage
- [ ] `dangerouslySetInnerHTML` without DOMPurify
- [ ] `eval` or dynamic `Function()` usage anywhere
- [ ] Secrets or credentials in source code
- [ ] `.env` files not in `.gitignore`
- [ ] CORS configured as `origin: '*'`
- [ ] No rate limiting on auth endpoints
- [ ] Helmet.js not applied
- [ ] PII in console logs or error tracking
- [ ] Raw database documents returned directly in API responses
- [ ] Unbounded list queries without pagination or limits
- [ ] Packages with `npm audit` vulnerabilities unaddressed
- [ ] Firebase rules not reviewed before deployment

## Security ownership and verification

Mandatory baseline, added 2026-12-25. Use this document for common requirements, the platform guides for enforcement details, and [Enterprise Security](enterprise-security.md) controls ES-01 through ES-08 for evidence and release decisions. Security is not a separate application or a client-side package that makes other layers trusted.

| Layer | Owns | Must not substitute for |
| --- | --- | --- |
| Web/mobile | Safe rendering, approved session persistence, app attestation where selected, request preparation and scoped subscription lifecycle | Server or database authorization |
| API | Verified identity, operation/record/tenant permissions, validation, abuse limits, duplicate-operation handling and audit events | Client validation or hidden controls |
| Database/storage | Access restrictions on every direct client path, separation of readable and privileged records | API middleware on a path that bypasses the API |
| AI/tool boundary | Retrieval scope, permitted actions, output validation and consequential-action approval | Instructions inside a prompt |
| Build/operations | Scoped credentials, required checks, monitoring, containment and recovery | A clean source-code scan alone |

### Required outcomes

- Deny protected access by default. Check current tenant/workspace and resource permissions for each operation. An authenticated user, valid App Check token or matching hostname is not authorization. Public endpoints and machine-to-machine callbacks require explicit route policies.
- Require MFA for privileged human accounts; define recovery, revocation and sensitive-action reauthentication. Apply credential-stuffing and recovery-abuse controls without enabling easy account-lockout denial of service.
- Bound requests, uploads, queries, subscriptions and expensive jobs. Choose limits by user/action and appropriate network signals; apply distributed enforcement when multiple instances serve requests. Do not blindly trust forwarded IP headers. Protect direct SDK paths separately from API paths. Budget alerts are not hard spending caps.
- Validate allowed fields and state transitions, including ownership and permission changes. For retryable mutations, bind an operation identity to the authorized actor, scope and payload; reject conflicting reuse. Recheck authorization before returning saved results. Record ambiguous external outcomes for reconciliation, not blind retry.
- Restrict upload types and sizes, inspect actual content, scan and quarantine untrusted files before privileged processing, and isolate parsers. Authorize both file access and derived content; a signed download URL is an access capability to protect.
- Keep credentials server-side using managed secrets/workload identities where available; redact logs and audit sensitive changes. Define alert ownership, containment actions, session/credential revocation and tested restore procedures.

### Enforce through delivery

For security-relevant work, identify the protected asset, permitted actors, enforcing boundary and proof. Include permitted and denied cases: missing credentials, wrong role, wrong tenant, forbidden field changes, revoked access, duplicate writes and bounded resource use as applicable. Use the actual database rules and API boundary in tests, not only mocked UI checks.

Projects must configure applicable secret/dependency/code scanning and security checks in CI, with required checks on protected release refs. Record tool coverage and unresolved findings against the reviewed revision. Follow ES-08 for remediation/dated exceptions and [Enterprise DevOps](enterprise-devops.md) for release gates and recovery. A document or AI review does not install these controls or prove they passed. Live security tests require explicit scope and authorization.

See [Firebase data access](firebase-data-access.md) for selectable read/write patterns and [AI security](ai-security.md) for assistants and AI developers. Purely presentational changes need only relevant checks; do not manufacture security work unrelated to their effect.

For control ownership across applications, use the [security architecture standard](security-architecture.md) and [adoption worksheet](security-profile.md).
