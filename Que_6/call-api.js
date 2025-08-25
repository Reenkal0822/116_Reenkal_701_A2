const express = require('express');
const request = require('request');
const path = require('path');


const app = express();
app.use(express.static(path.join(__dirname, 'public')));


const apikey = '39bd5375df581d9fe1178b7844a0a7d9'; // keep your key here


app.get('/weather', function (req, res) {
    // Read city from query string; default to 'surat' if not provided
    const city = (req.query.city || 'surat').trim();


    if (!city) {
        res.status(400).send('Please provide a city name as query ?city=cityname');
        return;
    }


    const url = `http://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apikey}`;
    console.log('Request URL:', url);


    request(url, function (error, response, body) {
        if (error) {
            console.error('Request error:', error);
            res.status(500).send('Error fetching weather: ' + error.message);
            return;
        }

        let weather;
        try {
            weather = JSON.parse(body);
        } catch (e) {
            console.error('JSON parse error:', e, 'body:', body);
            res.status(500).send('Error parsing response from weather API');
            return;
        }


        // If API returns an error code (like 404), weather.cod will be number or string
        if (weather.cod && Number(weather.cod) !== 200) {
            const msg = weather.message || 'Unknown API error';
            res.status(400).send(`API Error: ${msg}`);
            return;
        }


        // Build a friendly response
        const temp = weather.main && weather.main.temp;
        const name = weather.name || city;
        const desc = (weather.weather && weather.weather[0] && weather.weather[0].description) || '';


        const t = `Temperature is ${temp}°C in ${name}${desc ? ' — ' + desc : ''}.`;
        console.log('Weather result:', t);


        res.send(t);
    });
});


app.listen(3000, () => {
    console.log("Server is running at 3000");
});