const mongoose = require('mongoose');

const { Schema } = mongoose;

const ClientSchema = new Schema({
  name: { type: String, required: true },
  client_id: { type: String, required: true, unique: true },
  client_secret: { type: String, required: true },
  redirect_uris: [{ type: String, required: true }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Avoid model overwrite issues in serverless / hot-reload environments
const Client = mongoose.models.Client || mongoose.model('Client', ClientSchema);

module.exports = Client;
