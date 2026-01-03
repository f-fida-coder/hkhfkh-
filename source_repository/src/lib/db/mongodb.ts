import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || '';

declare global {
    var mongoose:
        | {
            conn: typeof import('mongoose') | null;
            promise: Promise<typeof import('mongoose')> | null;
        }
        | undefined;
}

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    if (!MONGODB_URI) {
        console.warn('MONGODB_URI not defined, skipping database connection');
        throw new Error('MONGODB_URI is not defined');
    }

    const currentCached = cached!;

    if (currentCached.conn) {
        return currentCached.conn;
    }

    if (!currentCached.promise) {
        const opts = {
            bufferCommands: false,
        };

        currentCached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            return mongoose;
        });
    }

    try {
        currentCached.conn = await currentCached.promise;
    } catch (e) {
        currentCached.promise = null;
        throw e;
    }

    return currentCached.conn;
}

export default dbConnect;
