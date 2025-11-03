const mongoose = require('mongoose');

const { Schema } = mongoose;

const authCodeSchema = new Schema({
  code: { type: String, required: true, unique: true },
  client_id: { type: String, required: true },
  user_id: { type: String, required: true },
  redirect_uri: { type: String, required: true },
  code_challenge: { type: String },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Avoid model overwrite issues in serverless / hot-reload environments
const AuthCode = mongoose.models.AuthCode || mongoose.model('AuthCode', authCodeSchema);

module.exports = AuthCode;
