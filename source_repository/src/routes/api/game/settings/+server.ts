import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import dbConnect from '$lib/db/mongodb';
import { GameSettings } from '$lib/db/models/GameSettings';

export const GET: RequestHandler = async () => {
    try {
        await dbConnect();

        let forceFixedMode = false;
        const setting = await GameSettings.findOne({ key: 'forceFixedMode' });
        if (setting) {
            forceFixedMode = setting.value;
        }

        return json({ forceFixedMode });
    } catch (error) {
        console.error('Game settings error:', error);
        return json({ forceFixedMode: false });
    }
};
