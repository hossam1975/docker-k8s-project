const express = require('express');
const app = express();
const axios = require('axios');

const BACKEND_URL = process.env.BACKEND_URL || 'http://backend-service:4000';

app.set('view engine', 'ejs');
app.use(express.static('public'));

app.get('/', async (req, res) => {
    try {
        const response = await axios.get(`${BACKEND_URL}/votes`);
        res.render('index', { votes: response.data });
    } catch (error) {
        res.render('index', { votes: [], error: "Backend unavailable" });
    }
});

app.post('/vote/:option', async (req, res) => {
    try {
        await axios.post(`${BACKEND_URL}/vote/${req.params.option}`);
        res.redirect('/');
    } catch (error) {
        res.redirect('/');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Frontend running on port ${PORT}`);
});
