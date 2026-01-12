import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import { outlets, users } from './core';

// ===============================
// CHART OF ACCOUNTS (COA)
// ===============================

export const accounts = sqliteTable('accounts', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    code: text('code').notNull(),
    name: text('name').notNull(),
    type: text('type', { enum: ['asset', 'liability', 'equity', 'revenue', 'expense'] }).notNull(),
    parentId: text('parent_id'),
    isSystem: integer('is_system', { mode: 'boolean' }).default(false),
    balance: real('balance').default(0),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const accountsRelations = relations(accounts, ({ one }) => ({
    outlet: one(outlets, { fields: [accounts.outletId], references: [outlets.id] }),
}));

// ===============================
// JOURNAL ENTRIES
// ===============================

export const journalEntries = sqliteTable('journal_entries', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    entryDate: text('entry_date').notNull(), // ISO date string YYYY-MM-DD
    reference: text('reference'),
    description: text('description'),
    createdBy: text('created_by'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const journalEntriesRelations = relations(journalEntries, ({ one, many }) => ({
    outlet: one(outlets, { fields: [journalEntries.outletId], references: [outlets.id] }),
    createdByUser: one(users, { fields: [journalEntries.createdBy], references: [users.id] }),
    lines: many(journalLines),
}));

// ===============================
// JOURNAL LINES
// ===============================

export const journalLines = sqliteTable('journal_lines', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    entryId: text('entry_id').notNull(),
    accountId: text('account_id').notNull(),
    debit: real('debit').default(0),
    credit: real('credit').default(0),
});

export const journalLinesRelations = relations(journalLines, ({ one }) => ({
    entry: one(journalEntries, { fields: [journalLines.entryId], references: [journalEntries.id] }),
    account: one(accounts, { fields: [journalLines.accountId], references: [accounts.id] }),
}));

// ===============================
// REPORT SNAPSHOTS (for Excel Export)
// ===============================

export const reportSnapshots = sqliteTable('report_snapshots', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    reportType: text('report_type', { enum: ['balance_sheet', 'profit_loss'] }).notNull(),
    periodStart: text('period_start').notNull(), // ISO date string YYYY-MM-DD
    periodEnd: text('period_end').notNull(), // ISO date string YYYY-MM-DD
    data: text('data', { mode: 'json' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const reportSnapshotsRelations = relations(reportSnapshots, ({ one }) => ({
    outlet: one(outlets, { fields: [reportSnapshots.outletId], references: [outlets.id] }),
}));
