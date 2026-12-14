# AGENTS.md

## Project workflow

- Address David in British English. Explain non-obvious TypeScript and NestJS concepts using relevant Java/Spring comparisons.
- Follow the agreed learning workflow: present one manageable step, explain how to verify it, and wait for confirmation before moving on. Edit files directly when requested, as with this guidance update.
- Read the relevant implementation, tests, configuration and Git status before changes. Preserve existing conventions and user-authored work.
- Keep changes focused. Do not add dependencies, upgrade versions, commit, push or create branches unless required and authorised by the task.

## SOLID and architecture

Apply SOLID to concrete responsibilities and contracts. Prefer composition and the smallest useful abstraction; do not introduce an interface for every class, speculative extension points or unnecessary layers.

- **Single responsibility:** controllers translate HTTP requests and responses; application services coordinate use cases; domain classes own cart invariants, pricing and offer rules; storage adapters own persistence. Keep business calculations out of controllers and infrastructure code.
- **Open/closed:** when a real variation appears, such as a new offer or storage implementation, introduce a focused contract and compose implementations where this reduces changes to unrelated code. Do not build a generic rules engine or plugin framework for hypothetical needs. Adding a new requirement may still require deliberate changes to orchestration and composition.
- **Liskov substitution:** implementations of a shared contract must preserve its observable behaviour, including missing-cart handling, ownership checks, monetary precision, mutation semantics and asynchronous return types. Avoid unsupported-operation methods and stronger implementation-specific preconditions. Use shared behavioural tests when multiple adapters implement the same contract.
- **Interface segregation:** define small ports around the operations their consumers need. Keep unrelated concerns, such as authentication and cart storage, in separate contracts. Do not force a consumer to depend on methods it never uses.
- **Dependency inversion:** domain and application code must not depend on NestJS, HTTP request objects, Keycloak SDKs or concrete storage adapters. Put external capabilities behind application-owned ports when needed, implement them in adapters, and wire them through Nest modules. Because TypeScript interfaces disappear at runtime, use an explicit injection token (for example, an exported Symbol) when binding an interface-based port. Keep framework injection decorators in the composition or adapter layer; plain domain and application classes can be constructed with factory providers.

### Applying these principles to the cart

- Pass a verified owner value into application use cases; keep JWT verification and claim extraction at the authentication/HTTP boundary. Enforce per-user access for every cart use case so another adapter cannot bypass ownership checks.
- Validate request shape at the HTTP boundary and business invariants in the domain. TypeScript types do not validate incoming JSON at runtime.
- Keep decimal arithmetic and rounding policies explicit and consistent with the agreed Kotlin behaviour. Avoid binary floating-point arithmetic for monetary calculations.
- Test domain behaviour independently of NestJS. Test application orchestration through focused port substitutes, and verify HTTP mapping, validation and authentication at the adapter boundary.
- During review, check dependency direction, contract compatibility, error handling and state consistency. Treat SOLID as design guidance, not a reason to expand the agreed scope or refactor unrelated code.

## NestJS

This app's version of NestJS is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.

Nest has first-party packages for these, so check them before adding another library or writing your own:

- Databases: [`@nestjs/typeorm`](https://docs.nestjs.com/data/typeorm.md), [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle.md), [`@nestjs/mongoose`](https://docs.nestjs.com/data/mongodb.md), [`@nestjs/sequelize`](https://docs.nestjs.com/data/sequelize.md).
- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Microservices: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Sign-in: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Permissions: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Rate limiting: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Configuration: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md). Caching: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Health checks: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). Events inside the app: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Email: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Files, S3 included: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Translations: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Retries, timeouts and circuit breakers: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md).
- Idempotency keys: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Transactional outbox: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Sending and receiving webhooks: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Queues: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Scheduled jobs: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md).
- Running a scheduled job on one instance, and locks: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Processes that take days: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Language models, tools and agents: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP servers: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

Validation works with Zod, Valibot, ArkType or any other Standard Schema library, with no classes or decorator metadata: `StandardSchemaValidationPipe` with `@Body({ schema })` or `@Param('id', { schema })` (https://docs.nestjs.com/application/validation.md). `class-validator` still works, through `ValidationPipe`.

`NodeAdapter` from `@nestjs/platform-node` is the fastest HTTP adapter, ahead of Fastify (https://docs.nestjs.com/http/performance.md).

A route handler can return a web `Response`, a `ReadableStream` or an async generator, and Nest streams it as it's produced (https://docs.nestjs.com/http/streaming-responses.md).

Nest's packages are ESM only, and this project is ESM too: relative imports end in `.js`, `__dirname` doesn't exist (use `import.meta.dirname`), and tests run on Vitest, so mocks are `vi.fn()`, not `jest.fn()`.

In this project, `src/main.ts` creates the app and listens on `PORT` (3000 by default), `src/app.module.ts` is the root module that imports the others, and `AppController` and `AppService` are samples. Unit tests sit beside the code as `*.spec.ts` and the e2e test is in `test/`; Vitest runs them (`npm test`, `npm run test:e2e`).

When a task says how to test, follow it. When it says nothing, cover the behaviour you change with focused tests rather than adding broad e2e suites.

## Production data: NestJS Observe

This app's production telemetry - traces, errors, logs and metrics - goes to [NestJS Observe](https://observe.nestjs.com). Until `ObserveModule` is registered in `src/app.module.ts`, nothing is sent: `npx @nestjs/observe link` sets it up in one step - it installs `@nestjs/observe`, wires it into the app, and writes the key pair (`OBSERVE_APP_KEY`, `OBSERVE_APP_SECRET`) to `.env`.

When a task depends on how the app behaves in production - an error users hit, a slow endpoint, a failing job, whether a release made things worse - work from that data, not from the code alone:

- The Observe MCP server answers those questions directly: errors with their traces and logs, slow operations, jobs, and what a release changed (`find_regressions`, `diff_release`). It is included on the Pro plan and above. In Claude Code: `claude mcp add observe --transport http https://observe-api.nestjs.com/mcp`, and the client opens a browser to approve. Other clients: https://www.observe.nestjs.com/documentation/mcp
- Without it, the user can open the request or error in the Observe dashboard and click **Copy agent prompt**, which hands over that page's trace, stack and logs as text.
