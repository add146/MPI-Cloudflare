import { Hono } from 'hono';
import { z } from 'zod';
import { rawMaterials } from '@mpi/db';
import { eq } from 'drizzle-orm';
import type { Env, Variables } from '../index';

const createRawMaterialSchema = z.object({
    outletId: z.string().uuid(),
    sku: z.string().optional(),
    name: z.string().min(1),
    unit: z.string().min(1),
    purchasePrice: z.number().positive(),
    stockQty: z.number().optional(),
    minStock: z.number().optional(),
    supplierId: z.string().uuid().optional(),
    imageUrl: z.string().url().optional(),
});

export function createRawMaterialsRoutes() {
    const app = new Hono<{ Bindings: Env; Variables: Variables }>();

    // GET /api/raw-materials
    app.get('/', async (c) => {
        const db = c.get('db');
        const outletId = c.req.query('outletId');

        if (!outletId) {
            return c.json({ error: 'outletId is required' }, 400);
        }

        const result = await db.query.rawMaterials.findMany({
            where: eq(rawMaterials.outletId, outletId),
            with: {
                supplier: true,
            },
            orderBy: (rawMaterials, { desc }) => [desc(rawMaterials.createdAt)],
        });

        return c.json(result);
    });

    // GET /api/raw-materials/:id
    app.get('/:id', async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');

        const material = await db.query.rawMaterials.findFirst({
            where: eq(rawMaterials.id, id),
            with: {
                supplier: true,
                recipes: {
                    with: {
                        product: true,
                    },
                },
            },
        });

        if (!material) {
            return c.json({ error: 'Raw material not found' }, 404);
        }

        return c.json(material);
    });

    // POST /api/raw-materials
    app.post('/', async (c) => {
        try {
            const db = c.get('db');
            const body = await c.req.json();
            const data = createRawMaterialSchema.parse(body);

            const materialId = crypto.randomUUID();

            await db.insert(rawMaterials).values({
                id: materialId,
                ...data,
                purchasePrice: data.purchasePrice,
                stockQty: data.stockQty || 0,
                minStock: data.minStock || 0,
            });

            const material = await db.query.rawMaterials.findFirst({
                where: eq(rawMaterials.id, materialId),
                with: { supplier: true },
            });

            return c.json(material, 201);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return c.json({ error: 'Validation failed', details: error.errors }, 400);
            }
            throw error;
        }
    });

    // PUT /api/raw-materials/:id
    app.put('/:id', async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');
        const body = await c.req.json();

        const existing = await db.query.rawMaterials.findFirst({
            where: eq(rawMaterials.id, id),
        });

        if (!existing) {
            return c.json({ error: 'Raw material not found' }, 404);
        }

        await db.update(rawMaterials)
            .set({
                ...body,
                purchasePrice: body.purchasePrice,
                stockQty: body.stockQty,
                minStock: body.minStock,
                updatedAt: new Date(),
            })
            .where(eq(rawMaterials.id, id));

        const updated = await db.query.rawMaterials.findFirst({
            where: eq(rawMaterials.id, id),
            with: { supplier: true },
        });

        return c.json(updated);
    });

    // DELETE /api/raw-materials/:id
    app.delete('/:id', async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');

        const existing = await db.query.rawMaterials.findFirst({
            where: eq(rawMaterials.id, id),
        });

        if (!existing) {
            return c.json({ error: 'Raw material not found' }, 404);
        }

        await db.delete(rawMaterials).where(eq(rawMaterials.id, id));

        return c.json({ success: true });
    });

    // GET /api/raw-materials/low-stock
    app.get('/alerts/low-stock', async (c) => {
        const db = c.get('db');
        const outletId = c.req.query('outletId');

        if (!outletId) {
            return c.json({ error: 'outletId is required' }, 400);
        }

        const materials = await db.query.rawMaterials.findMany({
            where: eq(rawMaterials.outletId, outletId),
        });

        // Filter materials where stockQty < minStock
        const lowStock = materials.filter((m) => {
            const stock = m.stockQty || 0;
            const min = m.minStock || 0;
            return stock < min;
        });

        return c.json(lowStock);
    });

    return app;
}
