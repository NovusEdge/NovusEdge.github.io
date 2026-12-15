import type { Db } from './index.ts'

// Compile-time proof that the runtime's D1Database satisfies the Db interface index.ts depends on.
export const _db: Db = {} as D1Database
