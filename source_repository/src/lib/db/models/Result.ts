import mongoose from 'mongoose';

const ResultSchema = new mongoose.Schema({
    anonId: { type: String, required: true, index: true },
    outcome: { type: String, enum: ['win', 'loss'], required: true },
    multiplier: { type: Number, required: true },
    rows: { type: Number, required: true },
    risk: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    betAmount: { type: Number, required: true },
    profitDelta: { type: Number, required: true },
    ip: { type: String },
    userAgent: { type: String },
    createdAt: { type: Date, default: Date.now, index: true },
});

export const Result = mongoose.models.Result || mongoose.model('Result', ResultSchema);
export default Result;
