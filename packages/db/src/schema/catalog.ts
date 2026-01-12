import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import { outlets, categories, brands, suppliers } from './core';

// ===============================
// RAW MATERIALS (Bahan Baku)
// ===============================

export const rawMaterials = sqliteTable('raw_materials', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    sku: text('sku'),
    name: text('name').notNull(),
    unit: text('unit').notNull(),
    purchasePrice: real('purchase_price').notNull(),
    stockQty: real('stock_qty').default(0),
    minStock: real('min_stock').default(0),
    supplierId: text('supplier_id'),
    imageUrl: text('image_url'),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const rawMaterialsRelations = relations(rawMaterials, ({ one, many }) => ({
    outlet: one(outlets, { fields: [rawMaterials.outletId], references: [outlets.id] }),
    supplier: one(suppliers, { fields: [rawMaterials.supplierId], references: [suppliers.id] }),
    recipes: many(recipes),
}));

// ===============================
// PRODUCTS (Produk Jadi)
// ===============================

export const products = sqliteTable('products', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    sku: text('sku'),
    name: text('name').notNull(),
    description: text('description'),
    categoryId: text('category_id'),
    brandId: text('brand_id'),
    basePrice: real('base_price').notNull(),
    costPrice: real('cost_price'),
    stockQty: real('stock_qty').default(0),
    trackInventory: integer('track_inventory', { mode: 'boolean' }).default(true),
    hasRecipe: integer('has_recipe', { mode: 'boolean' }).default(false),
    imageUrl: text('image_url'),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const productsRelations = relations(products, ({ one, many }) => ({
    outlet: one(outlets, { fields: [products.outletId], references: [outlets.id] }),
    category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
    brand: one(brands, { fields: [products.brandId], references: [brands.id] }),
    recipes: many(recipes),
    prices: many(productPrices),
    bundleItems: many(bundleItems),
}));

// ===============================
// RECIPES (Resep Produksi / BOM)
// ===============================

export const recipes = sqliteTable('recipes', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    productId: text('product_id').notNull(),
    rawMaterialId: text('raw_material_id').notNull(),
    quantity: real('quantity').notNull(),
    unit: text('unit'),
    notes: text('notes'),
});

export const recipesRelations = relations(recipes, ({ one }) => ({
    product: one(products, { fields: [recipes.productId], references: [products.id] }),
    rawMaterial: one(rawMaterials, { fields: [recipes.rawMaterialId], references: [rawMaterials.id] }),
}));

// ===============================
// BUNDLES (Paket Promo)
// ===============================

export const bundles = sqliteTable('bundles', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    description: text('description'),
    bundlePrice: real('bundle_price').notNull(),
    originalPrice: real('original_price'),
    savings: real('savings'),
    startDate: integer('start_date', { mode: 'timestamp' }),
    endDate: integer('end_date', { mode: 'timestamp' }),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    imageUrl: text('image_url'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const bundlesRelations = relations(bundles, ({ one, many }) => ({
    outlet: one(outlets, { fields: [bundles.outletId], references: [outlets.id] }),
    items: many(bundleItems),
}));

export const bundleItems = sqliteTable('bundle_items', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    bundleId: text('bundle_id').notNull(),
    productId: text('product_id').notNull(),
    quantity: integer('quantity').notNull().default(1),
});

export const bundleItemsRelations = relations(bundleItems, ({ one }) => ({
    bundle: one(bundles, { fields: [bundleItems.bundleId], references: [bundles.id] }),
    product: one(products, { fields: [bundleItems.productId], references: [products.id] }),
}));

// ===============================
// PRICE LEVELS (Multi-Level Pricing)
// ===============================

export const priceLevels = sqliteTable('price_levels', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    outletId: text('outlet_id').notNull(),
    name: text('name').notNull(),
    levelOrder: integer('level_order').notNull(),
    minPoints: integer('min_points').default(0),
    discountPct: real('discount_pct').default(0),
    description: text('description'),
    color: text('color'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const priceLevelsRelations = relations(priceLevels, ({ one, many }) => ({
    outlet: one(outlets, { fields: [priceLevels.outletId], references: [outlets.id] }),
    productPrices: many(productPrices),
}));

// ===============================
// PRODUCT PRICES PER LEVEL
// ===============================

export const productPrices = sqliteTable('product_prices', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    productId: text('product_id').notNull(),
    levelId: text('level_id').notNull(),
    price: real('price').notNull(),
});

export const productPricesRelations = relations(productPrices, ({ one }) => ({
    product: one(products, { fields: [productPrices.productId], references: [products.id] }),
    level: one(priceLevels, { fields: [productPrices.levelId], references: [priceLevels.id] }),
}));
