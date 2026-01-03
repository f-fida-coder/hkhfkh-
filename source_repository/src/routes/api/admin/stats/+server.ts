import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import dbConnect from '$lib/db/mongodb';
import { Result } from '$lib/db/models/Result';
import { verifyToken } from '$lib/auth/jwt';

export const GET: RequestHandler = async ({ request }) => {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token || !verifyToken(token)) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const results = await Result.find({});

        const uniqueUsers = new Set(results.map((r) => r.anonId)).size;
        const totalBets = results.length;
        const wins = results.filter((r) => r.outcome === 'win').length;
        const losses = results.filter((r) => r.outcome === 'loss').length;
        const totalWagered = results.reduce((sum, r) => sum + (r.betAmount || 0), 0);
        const totalProfit = results.reduce((sum, r) => sum + (r.profitDelta || 0), 0);
        const winRate = totalBets > 0 ? (wins / totalBets) * 100 : 0;

        return json({
            totalUsers: uniqueUsers,
            totalBets,
            totalWins: wins,
            totalLosses: losses,
            totalWagered: totalWagered.toFixed(2),
            totalProfit: totalProfit.toFixed(2),
            winRate: parseFloat(winRate.toFixed(2)),
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        return json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
};
