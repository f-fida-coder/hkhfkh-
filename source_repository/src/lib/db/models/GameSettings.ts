import mongoose from 'mongoose';

const GameSettingsSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedAt: { type: Date, default: Date.now },
});

export const GameSettings =
    mongoose.models.GameSettings || mongoose.model('GameSettings', GameSettingsSchema);
export default GameSettings;
