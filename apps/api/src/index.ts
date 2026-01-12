import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { createDb } from '@mpi/db';

// Import routes
import { createAuthRoutes } from './routes/auth';
import { createProductsRoutes } from './routes/products';
import { createRawMaterialsRoutes } from './routes/raw-materials';
import { createCustomersRoutes } from './routes/customers';
import { createPriceLevelsRoutes } from './routes/price-levels';
import { createBundlesRoutes } from './routes/bundles';
import { createRecipesRoutes } from './routes/recipes';
import { createTransactionsRoutes } from './routes/transactions';
import { createReportsRoutes } from './routes/reports';

// Environment type definitions for Cloudflare Workers
export type Env = {
    DB: D1Database;
    R2: R2Bucket;
    JWT_SECRET: string;
    ENVIRONMENT: string;
};

// Variables type (extends context with db instance)
export type Variables = {
    db: ReturnType<typeof createDb>;
};

const app = new Hono<{ Bindings: Env; Variables: Variables }>();

// Middleware
app.use('*', logger());
app.use('*', cors({
    origin: '*',
    credentials: true,
}));

// Inject database instance into context
app.use('*', async (c, next) => {
    const db = createDb(c.env.DB);
    c.set('db', db);
    await next();
});

// Health check
app.get('/', (c) => c.json({
    status: 'ok',
    name: 'MPI API',
    version: '1.0.0',
    mode: c.env.ENVIRONMENT || 'production',
    runtime: 'Cloudflare Workers',
    timestamp: new Date().toISOString()
}));

app.get('/api/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Mount routes
app.route('/api/auth', createAuthRoutes());
app.route('/api/products', createProductsRoutes());
app.route('/api/raw-materials', createRawMaterialsRoutes());
app.route('/api/customers', createCustomersRoutes());
app.route('/api/price-levels', createPriceLevelsRoutes());
app.route('/api/bundles', createBundlesRoutes());
app.route('/api/recipes', createRecipesRoutes());
app.route('/api/transactions', createTransactionsRoutes());
app.route('/api/reports', createReportsRoutes());

// 404 handler
app.notFound((c) => c.json({ error: 'Not Found' }, 404));

// Error handler
app.onError((err, c) => {
    console.error('Error:', err);
    return c.json({ error: err.message || 'Internal Server Error' }, 500);
});

// Export for Cloudflare Workers
export default app;
