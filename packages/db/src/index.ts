import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import * as schema from './schema';

// Factory function to create database instance with D1 binding
export function createDb(d1: D1Database) {
    return drizzleD1(d1, { schema });
}

// Export schema
export * from './schema';

// Export types
export type Database = ReturnType<typeof createDb>;
