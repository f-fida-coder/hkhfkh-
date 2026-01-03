import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import dbConnect from '$lib/db/mongodb';
import { Result } from '$lib/db/models/Result';

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { anonId, outcome, multiplier, rows, risk, betAmount, profitDelta } = await request.json();

        if (!anonId) {
            return json({ error: 'Missing anonId' }, { status: 400 });
        }

        await dbConnect();

        const result = await Result.create({
            anonId,
            outcome,
            multiplier,
            rows,
            risk,
            betAmount,
            profitDelta,
            createdAt: new Date(),
        });

        return json({ success: true, id: result._id });
    } catch (error) {
        console.error('Error saving result:', error);
        return json({ error: 'Failed to save result' }, { status: 500 });
    }
};
