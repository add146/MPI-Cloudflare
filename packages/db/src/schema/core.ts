import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { relations, sql } from 'drizzle-orm';

// ===============================
// USERS & AUTHENTICATION
// ===============================

export const users = sqliteTable('users', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    email: text('email').unique().notNull(),
    phone: text('phone'),
    passwordHash: text('password_hash').notNull(),
    name: text('name'),
    role: text('role', { enum: ['owner', 'admin', 'staff'] }).default('owner'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const usersRelations = relations(users, ({ many }) => ({
    outlets: many(outlets),
}));

// ===============================
// OUTLETS (Multi-Outlet Support)
// ===============================

export const outlets = sqliteTable('outlets', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    ownerId: text('owner_id').notNull(),
    name: text('name').notNull(),
    address: text('address'),
    phone: text('phone'),
    settings: text('settings', { mode: 'json' }).default('{}'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const outletsRelations = relations(outlets, ({ one, many }) => ({
    owner: one(users, { fields: [outlets.ownerId], references: [users.id] }),
    employees: many(employees),
    categories: many(categories),
    brands: many(brands),
}));

// ===============================
// EMPLOYEES
// ===============================

export const employees = sqliteTable('employees', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    email: text('email'),
    pinCode: text('pin_code'),
    role: text('role'),
    commissionPct: real('commission_pct').default(0),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const employeesRelations = relations(employees, ({ one }) => ({
    outlet: one(outlets, { fields: [employees.outletId], references: [outlets.id] }),
}));

// ===============================
// CATEGORIES & BRANDS
// ===============================

export const categories = sqliteTable('categories', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    parentId: text('parent_id'),
    sortOrder: integer('sort_order').default(0),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const brands = sqliteTable('brands', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    logoUrl: text('logo_url'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// ===============================
// SUPPLIERS
// ===============================

export const suppliers = sqliteTable('suppliers', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    contact: text('contact'),
    phone: text('phone'),
    email: text('email'),
    address: text('address'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});
