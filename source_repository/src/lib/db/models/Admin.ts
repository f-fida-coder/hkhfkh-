import mongoose from 'mongoose';

const AdminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

const AdminActionLogSchema = new mongoose.Schema({
    adminUsername: { type: String, required: true },
    action: { type: String, required: true },
    details: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now },
});

export const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
export const AdminActionLog =
    mongoose.models.AdminActionLog || mongoose.model('AdminActionLog', AdminActionLogSchema);
