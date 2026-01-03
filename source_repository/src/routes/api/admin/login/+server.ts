import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { generateToken } from '$lib/auth/jwt';

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { username, password } = await request.json();

        const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

        console.log('Login attempt:', username);
        console.log('Expected:', ADMIN_USERNAME);

        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            const token = generateToken(username);

            return json({
                success: true,
                token,
                username,
            });
        }

        return json({ error: 'Invalid credentials' }, { status: 401 });
    } catch (error) {
        console.error('Login error:', error);
        return json({ error: 'Login failed' }, { status: 500 });
    }
};
