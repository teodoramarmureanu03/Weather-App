const express = require('express');  //import cadrul de lucru (framework) care gestioneaza rutele si serverul HTTP
const mongoose = require('mongoose');  //gestioneaza structura datelor (scheme) 
const cors = require('cors'); //permite codului frontend care ruleaza in browser sa trimita cereri catre serverul Node.js

const app = express();
const PORT = 3000; 

// URI-UL DE CONECTARE LA MONGODB ATLAS
const MONGO_URI = "mongodb+srv://user333:parola123@weatherapp.ku3e3yw.mongodb.net/auroraWeatherDB?appName=WeatherApp"; 

mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectat la MongoDB cu succes!'))
    .catch(err => {
        console.error('Eroare de conectare MongoDB:', err.message);
        process.exit(1); 
    });

// SCHEMA DE DATE
const FavoriteSchema = new mongoose.Schema({
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    name: { type: String, required: true },
    country: String,
    timezone: String,
    admin1: String,
});

const UserFavoritesSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true }, 
    cities: [FavoriteSchema], 
});

const UserFavorites = mongoose.model('UserFavorites', UserFavoritesSchema);


app.use(cors()); 
app.use(express.json());


// endpoint-uri, metode prin care fac leg intre elem din front si din end

// GET: Preluarea favoritelor din baza de date
app.get('/api/favorites/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const user = await UserFavorites.findOne({ userId: userId });
        
        res.status(200).json(user ? user.cities : []);
    } catch (error) {
        console.error('Eroare la preluarea datelor:', error);
        res.status(500).json({ message: 'Eroare la preluarea datelor.' });
    }
});

// POST: Salvarea/Actualizarea listei
app.post('/api/favorites', async (req, res) => {  //defineste ruta pentru scriere (trimite date noi/actualizate la server).
    try {
        const { userId, favorites } = req.body;   //extrage ID-ul utilizatorului si lista completa de favorite
        
        if (!userId || !favorites) {
            return res.status(400).json({ message: 'UserId și Favorites sunt obligatorii.' });
        }
        
        const updatedUser = await UserFavorites.findOneAndUpdate(
            { userId: userId },
            { $set: { cities: favorites } },
            { new: true, upsert: true } 
        );

        res.status(200).json({ message: 'Favorite salvate cu succes', favorites: updatedUser.cities }); //mesaj de succes la frontend
    } catch (error) {
        console.error('Eroare la salvarea datelor:', error);
        res.status(500).json({ message: 'Eroare la salvarea datelor.' });
    }
});


// Porneste serverul Express
app.listen(PORT, () => {
    console.log(`Serverul Node.js rulează pe http://localhost:${PORT}`);
});