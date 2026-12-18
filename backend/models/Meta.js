const { Schema, model } = require('mongoose');

// Remembers which version of the starter data has been loaded
module.exports = model('Meta', new Schema({ key: { type: String, unique: true }, value: Number }));
