const mongoose = require('mongoose');

const { Schema } = mongoose;
const refreshTokenSchema = new Schema({
    refresh_token: {type: String, required: true, unique: true},
    client_id: {type: mongoose.Schema.Types.ObjectId, ref: 'Client' , required: true},
    user_id: {type: mongoose.Schema.Types.ObjectId, ref: 'User' , required: true},
    createdAt: {type: Date, default: Date.now},
});

// export model
const RefreshToken = mongoose.models.RefreshToken || mongoose.model('RefreshToken', refreshTokenSchema);

module.exports = RefreshToken;