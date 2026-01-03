import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import dbConnect from '$lib/db/mongodb';
import { GameSettings } from '$lib/db/models/GameSettings';
import { verifyToken } from '$lib/auth/jwt';

export const GET: RequestHandler = async ({ request }) => {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token || !verifyToken(token)) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        let forceFixedMode = false;
        const setting = await GameSettings.findOne({ key: 'forceFixedMode' });
        if (setting) {
            forceFixedMode = setting.value;
        }

        return json({
            forceFixedMode,
        });
    } catch (error) {
        console.error('Config get error:', error);
        return json({ error: 'Failed to fetch config' }, { status: 500 });
    }
};

export const POST: RequestHandler = async ({ request }) => {
    try {
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token || !verifyToken(token)) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { forceFixedMode } = await request.json();

        if (typeof forceFixedMode !== 'boolean') {
            return json({ error: 'forceFixedMode must be a boolean' }, { status: 400 });
        }

        await dbConnect();

        await GameSettings.findOneAndUpdate(
            { key: 'forceFixedMode' },
            { value: forceFixedMode, updatedAt: new Date() },
            { upsert: true, new: true }
        );

        return json({ success: true, forceFixedMode });
    } catch (error) {
        console.error('Config update error:', error);
        return json({ error: 'Failed to update config' }, { status: 500 });
    }
};
