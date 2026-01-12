import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import { outlets } from './core';
import { priceLevels } from './catalog';

// ===============================
// CUSTOMERS
// ===============================

export const customers = sqliteTable('customers', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    phone: text('phone'),
    email: text('email'),
    address: text('address'),
    levelId: text('level_id'),
    totalPoints: integer('total_points').default(0),
    lifetimeSpent: real('lifetime_spent').default(0),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const customersRelations = relations(customers, ({ one, many }) => ({
    outlet: one(outlets, { fields: [customers.outletId], references: [outlets.id] }),
    level: one(priceLevels, { fields: [customers.levelId], references: [priceLevels.id] }),
    pointsHistory: many(pointsHistory),
}));

// ===============================
// POINTS CONFIGURATION
// ===============================

export const pointsConfig = sqliteTable('points_config', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').unique().notNull(),
    pointsPerAmount: real('points_per_amount').default(10000),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// ===============================
// POINTS HISTORY
// ===============================

export const pointsHistory = sqliteTable('points_history', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    customerId: text('customer_id').notNull(),
    transactionId: text('transaction_id'),
    pointsEarned: integer('points_earned').default(0),
    pointsRedeemed: integer('points_redeemed').default(0),
    balanceAfter: integer('balance_after').default(0),
    description: text('description'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const pointsHistoryRelations = relations(pointsHistory, ({ one }) => ({
    customer: one(customers, { fields: [pointsHistory.customerId], references: [customers.id] }),
}));
