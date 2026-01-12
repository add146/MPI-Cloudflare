import { Hono } from 'hono';
import { z } from 'zod';
import { priceLevels } from '@mpi/db';
import { eq, and } from 'drizzle-orm';
import type { Env, Variables } from '../index';

const createPriceLevelSchema = z.object({
    outletId: z.string().uuid(),
    name: z.string().min(1),
    levelOrder: z.number().int().min(1).max(10),
    minPoints: z.number().int().optional(),
    discountPct: z.number().optional(),
    description: z.string().optional(),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export function createPriceLevelsRoutes() {
    const app = new Hono<{ Bindings: Env; Variables: Variables }>();

    // GET /api/price-levels
    app.get('/', async (c) => {
        const db = c.get('db');
        const outletId = c.req.query('outletId');

        if (!outletId) {
            return c.json({ error: 'outletId is required' }, 400);
        }

        const result = await db.query.priceLevels.findMany({
            where: eq(priceLevels.outletId, outletId),
            orderBy: (priceLevels, { asc }) => [asc(priceLevels.levelOrder)],
        });

        return c.json(result);
    });

    // GET /api/price-levels/:id
    app.get('/:id', async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');

        const level = await db.query.priceLevels.findFirst({
            where: eq(priceLevels.id, id),
        });

        if (!level) {
            return c.json({ error: 'Price level not found' }, 404);
        }

        return c.json(level);
    });

    // POST /api/price-levels
    app.post('/', async (c) => {
        try {
            const db = c.get('db');
            const body = await c.req.json();
            const data = createPriceLevelSchema.parse(body);

            // Check if level order already exists
            const existing = await db.query.priceLevels.findFirst({
                where: and(
                    eq(priceLevels.outletId, data.outletId),
                    eq(priceLevels.levelOrder, data.levelOrder)
                ),
            });

            if (existing) {
                return c.json({ error: 'Level order already exists for this outlet' }, 400);
            }

            const levelId = crypto.randomUUID();

            await db.insert(priceLevels).values({
                id: levelId,
                ...data,
                discountPct: data.discountPct,
            });

            const level = await db.query.priceLevels.findFirst({
                where: eq(priceLevels.id, levelId),
            });

            return c.json(level, 201);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return c.json({ error: 'Validation failed', details: error.errors }, 400);
            }
            throw error;
        }
    });

    // PUT /api/price-levels/:id
    app.put('/:id', async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');
        const body = await c.req.json();

        const existing = await db.query.priceLevels.findFirst({
            where: eq(priceLevels.id, id),
        });

        if (!existing) {
            return c.json({ error: 'Price level not found' }, 404);
        }

        await db.update(priceLevels)
            .set({
                ...body,
                discountPct: body.discountPct,
            })
            .where(eq(priceLevels.id, id));

        const updated = await db.query.priceLevels.findFirst({
            where: eq(priceLevels.id, id),
        });

        return c.json(updated);
    });

    // DELETE /api/price-levels/:id
    app.delete('/:id', async (c) => {
        const db = c.get('db');
        const id = c.req.param('id');

        const existing = await db.query.priceLevels.findFirst({
            where: eq(priceLevels.id, id),
        });

        if (!existing) {
            return c.json({ error: 'Price level not found' }, 404);
        }

        await db.delete(priceLevels).where(eq(priceLevels.id, id));

        return c.json({ success: true });
    });

    return app;
}
