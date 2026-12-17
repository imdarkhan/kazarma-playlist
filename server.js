const express = require('express');
const app = express();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
app.use(express.json());

const Song = require("./Song");
const Playlist = require("./Playlist");
const User = require("./User");


// dotenv для подключения переменных окружения из файла .env
const dotenv = require("dotenv");
// cors для подключения к серверу с другого домена
const cors = require("cors");
app.use(cors());
// mongoose для подключения к базе данных MongoDB
const mongoose = require("mongoose");
// подключение к базе данных MongoDB
dotenv.config();
const PORT = process.env.PORT || 5000;

// Регистрация

app.post("/api/register", async(req, res) => {
    const {email, password} = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({email, password: hashedPassword});
    await user.save();
    res.json({message: 'Пользователь зарегистрирован'});
});

// Регистрация


// Логин

app.post('/api/login', async(req, res) => {
    const {email, password} = req.body;
    const user = await User.findOne({email});
    if(!user){
        return res.status(400).json({message: 'User not found'});
    }
    const isOk = await bcrypt.compare(password, user.password);
    if(!isOk){
        return res.status(400).json({message: 'Wrong password'});
    }

    const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '1h'});
    res.json({message: "User logged in successfully", token});
});

// Логин

// ЗАЩИЩЕННЫЕ РОУТЫ

// next - функция, которая передает управление следующему middleware
function checkToken(req, res, next){
    const authHeader = req.headers.authorization;
    if(!authHeader){
        return res.json({message: 'Стой! Кто идёт?'});
    }

    const token = authHeader.split(" ")[1];
    if(!token){
        return res.json({message: 'Стой! Кто идёт?'});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }catch{
        return res.json('Пропуск поддельный! Ты не пройдёшь!');
    }
}

// ЗАЩИЩЕННЫЕ РОУТЫ

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.log(err));


app.get("/api/hello", (req, res) => {
    res.json({message: 'Kazarma playlist zhivoy!'});
})

app.get("/api/songs", checkToken, async(req, res) => {
    const songs = await Song.find();
    res.json(songs);
});

app.post("/api/songs", checkToken, async(req, res) => {
    const newSong = new Song(req.body);
    await newSong.save();
    console.log("Added song:", req.body);
    res.json({message: "Song added"});
});

app.get('/api/playlists', checkToken, async(req, res) => {
    const playlists = await Playlist.find();
    res.json(playlists);
});

app.post('/api/playlists', checkToken, async(req, res) => {
    const newPlaylist = new Playlist(req.body);
    await newPlaylist.save();
    console.log("Added playlist:", req.body);
    res.json({message: "Playlist added"});
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});