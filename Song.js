const mongoose = require("mongoose");
const songSchema = new mongoose.Schema({
    title: {type: String, required: true},
    artist: {type: String, required: true},
    mood: {type: String, required: true},
    year: {type: Number, required: true},
    date: {type: Date, default: Date.now}
})

const Song = mongoose.model("Song", songSchema);
module.exports = Song;