import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import { outlets, employees } from './core';
import { priceLevels, products, bundles } from './catalog';

// ===============================
// PAYMENT METHODS
// ===============================

export const paymentMethods = sqliteTable('payment_methods', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    type: text('type'),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// ===============================
// SHIFTS
// ===============================

export const shifts = sqliteTable('shifts', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    employeeId: text('employee_id').notNull(),
    startTime: integer('start_time', { mode: 'timestamp' }).notNull(),
    endTime: integer('end_time', { mode: 'timestamp' }),
    cashStart: real('cash_start').default(0),
    cashEnd: real('cash_end'),
    notes: text('notes'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// ===============================
// TRANSACTIONS
// ===============================

export const transactions = sqliteTable('transactions', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    employeeId: text('employee_id'),
    customerId: text('customer_id'),
    shiftId: text('shift_id'),

    orderNumber: text('order_number'),

    subtotal: real('subtotal').notNull(),
    taxAmount: real('tax_amount').default(0),
    discountAmount: real('discount_amount').default(0),
    total: real('total').notNull(),

    appliedLevelId: text('applied_level_id'),
    pointsEarned: integer('points_earned').default(0),

    paymentMethodId: text('payment_method_id'),
    paymentStatus: text('payment_status', { enum: ['pending', 'paid', 'refunded'] }).default('pending'),
    paidAmount: real('paid_amount'),
    changeAmount: real('change_amount'),

    notes: text('notes'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
    outlet: one(outlets, { fields: [transactions.outletId], references: [outlets.id] }),
    employee: one(employees, { fields: [transactions.employeeId], references: [employees.id] }),
    appliedLevel: one(priceLevels, { fields: [transactions.appliedLevelId], references: [priceLevels.id] }),
    paymentMethod: one(paymentMethods, { fields: [transactions.paymentMethodId], references: [paymentMethods.id] }),
    items: many(transactionItems),
}));

// ===============================
// TRANSACTION ITEMS
// ===============================

export const transactionItems = sqliteTable('transaction_items', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    transactionId: text('transaction_id').notNull(),
    productId: text('product_id'),
    bundleId: text('bundle_id'),
    quantity: real('quantity').notNull(),
    unitPrice: real('unit_price').notNull(),
    subtotal: real('subtotal').notNull(),
    costPrice: real('cost_price'),
    notes: text('notes'),
});

export const transactionItemsRelations = relations(transactionItems, ({ one }) => ({
    transaction: one(transactions, { fields: [transactionItems.transactionId], references: [transactions.id] }),
    product: one(products, { fields: [transactionItems.productId], references: [products.id] }),
    bundle: one(bundles, { fields: [transactionItems.bundleId], references: [bundles.id] }),
}));
