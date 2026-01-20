const mainAppPage = document.getElementById('main-app-page'); // pagina principala a aplicatiei (vremea)
const loginPage = document.getElementById('login-page'); // pagina de logare
const signupPage = document.getElementById('signup-page'); // pagina de inregistrare
const authLinkBtn = document.getElementById('authLinkBtn'); // buton/link pentru autentificare (pentru invitati)

// elementele aplicatiei principale
const cityInput = document.getElementById('cityInput'); // input de cautare oras
const loadingOverlay = document.getElementById('loadingOverlay'); // overlay pentru incarcare
const errorMessage = document.getElementById('errorMessage'); // mesaj de eroare
const suggestionsContainer = document.getElementById('suggestionsContainer'); // container sugestii
const suggestionsList = document.getElementById('suggestionsList'); // lista sugestii
const favoriteToggleBtn = document.getElementById('favoriteToggleBtn'); // buton stea (favorit)
const favoriteIcon = document.getElementById('favoriteIcon'); // iconita stea
const favoritesList = document.getElementById('favoritesList'); // lista de favorite afisata
const favoritesEmptyState = document.getElementById('favoritesEmptyState'); // mesaj cand lista e goala

// elementele pentru Logare/Inregistrare
const logoutBtn = document.getElementById('logoutBtn'); // buton de deconectare
const authLoginBtn = document.getElementById('authLoginBtn'); // butonul "logare" din formular
const authSignupBtn = document.getElementById('authSignupBtn'); // butonul "inregistrare" din formular
const loginUsernameInput = document.getElementById('loginUsername'); // input username la logare
const loginPasswordInput = document.getElementById('loginPassword'); // input parola la logare
const signupUsernameInput = document.getElementById('signupUsername'); // input username la inregistrare
const signupPasswordInput = document.getElementById('signupPassword'); // input parola la inregistrare
const signupConfirmPasswordInput = document.getElementById('signupConfirmPassword'); // input confirmare parola

// link-uri de navigare (comutare formulare)
const switchToSignupLink = document.getElementById('switchToSignup'); // link catre pagina de inregistrare
const switchToLoginLink = document.getElementById('switchToLogin'); // link catre pagina de logare
const guestLoginLink = document.getElementById('guestLogin'); // link logare ca invitat (pe pagina de login)
const guestSignupLink = document.getElementById('guestSignup'); // link logare ca invitat (pe pagina de signup)

// variabile de stare
let debounceTimer; // timer pentru cautarea oraselor
let selectedIndex = -1;
let suggestions = [];
let currentCityData = null; // stocheaza datele orasului curent afisat

// leg cu backend
// adresa serverului Node.js/MongoDB (API-ul local)
const API_BASE_URL = 'http://localhost:3000/api/favorites'; 
// ID-ul utilizatorului curent (preluat din memoria locala)
let CURRENT_USER_ID = localStorage.getItem('currentUserId') || null; 


/* ascunde toate view-urile principale si afiseaza view-ul specificat.*/
function showView(viewElement) {
    // ascunde toate view-urile principale
    mainAppPage.classList.add('hidden');
    loginPage.classList.add('hidden');
    signupPage.classList.add('hidden');
    
    // afiseaza view-ul dorit
    viewElement.classList.remove('hidden');

    // logica pentru a controla vizibilitatea butonului de logout/iconitei de cont
    if (viewElement === mainAppPage) {
        if (CURRENT_USER_ID) {
            authLinkBtn.classList.add('hidden'); // ascunde link-ul de autentificare
            logoutBtn.classList.remove('hidden'); // arata butonul de logout
        } else {
            authLinkBtn.classList.remove('hidden'); // arata link-ul de autentificare (daca e invitat)
            logoutBtn.classList.add('hidden'); // ascunde logout
        }
    }
}


//Logica pt autentificare

/*obtine lista utilizatorilor (username/parola) din memoria locala (simulare bd).*/
function getUsers() {
    const usersData = localStorage.getItem('weatherAppUsers');
    return usersData ? JSON.parse(usersData) : {};
}

/*salveaza lista utilizatorilor actualizata in memoria locala.*/
function saveUsers(users) {
    localStorage.setItem('weatherAppUsers', JSON.stringify(users));
}

/*gestioneaza logarea.*/
function handleLogin() {
    const username = loginUsernameInput.value.trim();
    const password = loginPasswordInput.value.trim();

    // validare simpla a lungimii
    if (username.length < 3 || password.length < 3) {
        alert("numele de utilizator si parola trebuie sa contina minim 3 caractere.");
        return;
    }

    const users = getUsers();

    // verificarea existentei utilizatorului
    if (!users[username]) {
        alert("utilizatorul nu exista! va rugam sa va inregistrati mai intai.");
        return;
    }

    // verificarea parolei
    if (users[username].password !== password) {
        alert("parola incorecta!");
        return;
    }

    // login reusit: setarea starii de utilizator logat
    CURRENT_USER_ID = username;
    localStorage.setItem('currentUserId', CURRENT_USER_ID);

    // curatarea campurilor
    loginUsernameInput.value = '';
    loginPasswordInput.value = '';

    // pornirea aplicatiei
    startApplication();
}

/*gestioneaza inregistrarea*/
function handleSignup() {
    const username = signupUsernameInput.value.trim();
    const password = signupPasswordInput.value.trim();
    const confirmPassword = signupConfirmPasswordInput.value.trim();

    // validare lungime
    if (username.length < 3) {
        alert("numele de utilizator trebuie sa contina minim 3 caractere.");
        return;
    }

    if (password.length < 3) {
        alert("parola trebuie sa contina minim 3 caractere.");
        return;
    }

    // verificarea potrivirii parolelor
    if (password !== confirmPassword) {
        alert("parolele nu se potrivesc!");
        return;
    }

    const users = getUsers();

    // verificarea existentei contului
    if (users[username]) {
        alert("un cont cu acest nume de utilizator exista deja! va rugam sa va logati sau sa folositi alt nume.");
        return;
    }

    // crearea contului nou si salvarea in local storage
    users[username] = {
        password: password,
        createdAt: new Date().toISOString()
    };
    saveUsers(users);

    // login automat dupa inregistrare
    CURRENT_USER_ID = username;
    localStorage.setItem('currentUserId', CURRENT_USER_ID);

    // curatarea campurilor
    signupUsernameInput.value = '';
    signupPasswordInput.value = '';
    signupConfirmPasswordInput.value = '';

    alert("cont creat cu succes! bine ati venit!");
    startApplication();
}

/*wrapper pentru compatibilitate cu codul existent (dirijeaza actiunile).*/
function handleAuth(isLogin) {
    if (isLogin) {
        handleLogin();
    } else {
        handleSignup();
    }
}

/* gestioneaza deconectarea (logout)*/
function handleLogout() {
    // sterge id-ul utilizatorului din memoria locala
    localStorage.removeItem('currentUserId');
    CURRENT_USER_ID = null;

    // curatarea ui-ului principal (pentru a arata ca s-a delogat)
    document.getElementById('cityName').textContent = '--';
    document.getElementById('currentTime').textContent = '--';
    document.getElementById('temperature').textContent = '--';
    favoritesList.innerHTML = ''; 
    favoritesEmptyState.style.display = 'block';

    // afisarea paginii de logare
    showView(loginPage); 
}

/*gestioneaza logarea ca invitat*/
function handleGuestLogin() {
    // reseteaza starea de utilizator logat (devine invitat)
    CURRENT_USER_ID = null;
    localStorage.removeItem('currentUserId');
    // porneste aplicatia in modul invitat
    startApplication(); 
}


// --- LOGICA DE PORNIRE A APLICATIEI (Dupa Login/Invitat) ---
async function startApplication() {
    // afiseaza pagina principala a aplicatiei
    showView(mainAppPage); 

    // incarca favoritele doar daca utilizatorul este logat
    if (CURRENT_USER_ID) {
        renderFavorites(); 
    } else {
        // asigura-te ca lista de favorite e goala pentru invitati
        favoritesList.innerHTML = '';
        favoritesEmptyState.style.display = 'block';
    }

    // porneste geolocatia sau cauta orasul default
    if ('geolocation' in navigator) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                // logica de preluare a vremii bazata pe geolocatie
                try {
                    const { latitude, longitude } = position.coords;
                    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
                    
                    let locationName = 'locatia curenta';
                    if (timezone && timezone.includes('/')) {
                        locationName = timezone.split('/').pop().replace(/_/g, ' ');
                    }
                    
                    const weather = await getWeatherData(latitude, longitude, timezone);

                    currentCityData = {
                        lat: latitude,
                        lon: longitude,
                        name: locationName,
                        timezone: timezone
                    };
                    
                    updateUI(weather, currentCityData);
                    updateFavoriteToggleState(); // actualizeaza starea butonului favorite
                } catch (error) {
                    console.error('error:', error);
                    searchCity('bucuresti'); // fallback in caz de eroare
                } finally {
                    hideLoading();
                }
            },
            (error) => {
                console.log('geolocation denied, using default city');
                hideLoading();
                searchCity('bucuresti'); // fallback la refuzul geolocatiei
            },
            { timeout: 5000 }
        );
    } else {
        searchCity('bucuresti'); // fallback daca browserul nu suporta geolocatia
    }
}


// --- Functii de comunicare cu serverul Node.js/MongoDB ---
// responsabile cu preluarea si salvarea listei de favorite in baza de date.

async function fetchFavoritesFromServer(userId) {
    if (!userId) return []; // nu prelua daca nu exista id
    
    try {
        const response = await fetch(`${API_BASE_URL}/${userId}`);
        
        if (!response.ok) return [];
        
        return await response.json(); 
    } catch (error) {
        console.error('eroare retea la preluarea favoritelor:', error);
        return [];
    }
}

async function saveFavoritesToServer(userId, favorites) {
    if (!userId) return false; // nu salva daca nu exista id
    
    showLoading(); 
    try {
        const response = await fetch(`${API_BASE_URL}`, {
            method: 'post',
            headers: {
                'content-type': 'application/json',
            },
            body: JSON.stringify({ userId: userId, favorites: favorites })
        });

        if (!response.ok) {
            console.error('eroare la salvarea favoritelor pe server:', response.status);
            showError('eroare la salvarea favoritelor pe server.');
            return false;
        }
        console.log('favorite salvate pe server.');
        return true;

    } catch (error) {
        console.error('eroare de retea la salvare:', error);
        return false;
    } finally {
        hideLoading();
    }
}

// ----------------------------------------------------------------------

// Weather condition to emoji mapping
const weatherIcons = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️', 51: '🌧️', 53: '🌧️', 55: '🌧️',
    61: '🌧️', 63: '🌧️', 65: '🌧️', 71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️', 80: '🌦️',
    81: '🌦️', 82: '🌦️', 85: '🌨️', 86: '🌨️', 95: '⛈️', 96: '⛈️', 99: '⛈️',
};

// Weather condition descriptions (Romanian)
const weatherDescriptions = {
    0: 'cer senin', 1: 'predominant senin', 2: 'partial innorat', 3: 'innorat', 45: 'ceata', 48: 'ceata',
    51: 'burnita usoara', 53: 'burnita', 55: 'burnita densa', 61: 'ploaie usoara', 63: 'ploaie',
    65: 'ploaie puternica', 71: 'ninsoare usoara', 73: 'ninsoare', 75: 'ninsoare puternica',
    77: 'graunti de zapada', 80: 'averse usoare', 81: 'averse', 82: 'averse puternice',
    85: 'averse de zapada', 86: 'averse puternice de zapada', 95: 'furtuna',
    96: 'furtuna cu grindina', 99: 'furtuna severa',
};

// fetch city suggestions
async function fetchCitySuggestions(query) {
    if (query.length < 2) {
        hideSuggestions();
        return;
    }

    try {
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=ro&format=json`
        );
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            suggestions = data.results;
            showSuggestions(suggestions);
        } else {
            hideSuggestions();
        }
    } catch (error) {
        console.error('error fetching suggestions:', error);
        hideSuggestions();
    }
}

// show suggestions dropdown
function showSuggestions(cities) {
    suggestionsList.innerHTML = '';
    selectedIndex = -1;

    cities.forEach((city, index) => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.innerHTML = `
            <div class="city-icon">📍</div>
            <div class="city-info">
                <div class="city-name">${city.name}</div>
                <div class="city-country">${city.admin1 ? city.admin1 + ', ' : ''}${city.country}</div>
            </div>
        `;
        
        item.addEventListener('click', () => selectCity(city));
        item.addEventListener('mouseenter', () => {
            selectedIndex = index;
            updateSelectedSuggestion();
        });
        
        suggestionsList.appendChild(item);
    });

    suggestionsContainer.classList.add('active');
}

// hide suggestions
function hideSuggestions() {
    suggestionsContainer.classList.remove('active');
    suggestions = [];
    selectedIndex = -1;
}

// update selected suggestion highlight
function updateSelectedSuggestion() {
    const items = suggestionsList.querySelectorAll('.suggestion-item');
    items.forEach((item, index) => {
        item.classList.toggle('selected', index === selectedIndex);
    });
}

// select a city from suggestions
function selectCity(city) {
    cityInput.value = city.name;
    hideSuggestions();
    fetchWeatherForLocation(city);
}

// fetch weather for a specific location
async function fetchWeatherForLocation(location) {
    showLoading();
    try {
        const weather = await getWeatherData(location.latitude, location.longitude, location.timezone);
        
        // stocheaza datele complete ale orasului curent pentru favorite
        currentCityData = {
            lat: location.latitude,
            lon: location.longitude,
            name: location.name,
            country: location.country,
            timezone: location.timezone,
            admin1: location.admin1 || ''
        };
        
        updateUI(weather, currentCityData);
        updateFavoriteToggleState(); 
    } catch (error) {
        console.error('error:', error);
        showError('eroare la incarcarea datelor meteo.');
    } finally {
        hideLoading();
    }
}

// get city coordinates using geocoding api
async function getCityCoordinates(cityName) {
    const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=ro&format=json`
    );
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error('city not found');
    }

    return {
        lat: data.results[0].latitude,
        lon: data.results[0].longitude,
        name: data.results[0].name,
        country: data.results[0].country,
        timezone: data.results[0].timezone,
        admin1: data.results[0].admin1 || ''
    };
}

// fetch weather data from open-meteo api
async function getWeatherData(lat, lon, timezone) {
    const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&timezone=${timezone}&forecast_days=7`
    );
    return await response.json();
}

// update the ui with weather data
function updateUI(weather, location) {
    // update location
    document.getElementById('cityName').textContent = location.name;

    // update current time
    const now = new Date();
    const timeOptions = {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false,
        timeZone: location.timezone
    };
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('ro-ro', timeOptions);

    // current weather
    const current = weather.current;
    document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
    document.getElementById('condition').textContent = weatherDescriptions[current.weather_code] || 'necunoscut';
    document.getElementById('feelsLike').textContent = Math.round(current.apparent_temperature);
    document.getElementById('humidity').textContent = current.relative_humidity_2m;
    document.getElementById('windSpeed').textContent = Math.round(current.wind_speed_10m);
    document.getElementById('pressure').textContent = Math.round(current.pressure_msl);

    // uv index
    const uvIndex = Math.round(current.uv_index);
    document.getElementById('uvIndex').textContent = uvIndex;
    document.getElementById('uvLabel').textContent = getUVLabel(uvIndex);
    document.getElementById('uvProgress').style.left = `${Math.min(uvIndex * 8.33, 100)}%`;

    // wind direction
    const windDirection = current.wind_direction_10m;
    document.getElementById('windNeedle').style.transform = `rotate(${windDirection}deg)`;

    // calculate visibility (simulated based on weather code)
    const visibility = getVisibilityFromWeatherCode(current.weather_code);
    document.getElementById('visibility').textContent = visibility;
    document.getElementById('visibilityLabel').textContent = getVisibilityLabel(visibility);

    // feels like description
    const tempDiff = Math.round(current.apparent_temperature) - Math.round(current.temperature_2m);
    if (Math.abs(tempDiff) <= 2) {
        document.getElementById('feelsLikeLabel').textContent = 'similar cu temperatura actuala.';
    } else if (tempDiff > 0) {
        document.getElementById('feelsLikeLabel').textContent = 'umiditatea face sa para mai cald.';
    } else {
        document.getElementById('feelsLikeLabel').textContent = 'vantul face sa para mai rece.';
    }

    // humidity label
    document.getElementById('humidityLabel').textContent = `punct de roua: ${Math.round(current.temperature_2m - ((100 - current.relative_humidity_2m) / 5))}°`;

    // high/low temperatures for today
    document.getElementById('highTemp').textContent = Math.round(weather.daily.temperature_2m_max[0]);
    document.getElementById('lowTemp').textContent = Math.round(weather.daily.temperature_2m_min[0]);

    // update hourly forecast
    updateHourlyForecast(weather);

    // update daily forecast
    updateDailyForecast(weather);
}

// update hourly forecast
function updateHourlyForecast(weather) {
    const container = document.getElementById('hourlyForecast');
    container.innerHTML = '';

    const now = new Date();
    const currentHour = now.getHours();

    // show next 24 hours
    for (let i = 0; i < 24; i++) {
        const hourIndex = currentHour + i;
        if (hourIndex >= weather.hourly.time.length) break;

        const item = document.createElement('div');
        item.className = 'hourly-item';

        const time = i === 0 ? 'acum' : formatHour(weather.hourly.time[hourIndex]);
        const temp = Math.round(weather.hourly.temperature_2m[hourIndex]);
        const icon = weatherIcons[weather.hourly.weather_code[hourIndex]] || '☀️';

        item.innerHTML = `
            <span class="time">${time}</span>
            <span class="icon">${icon}</span>
            <span class="temp">${temp}°</span>
        `;

        container.appendChild(item);
    }
}

// update daily forecast
function updateDailyForecast(weather) {
    const container = document.getElementById('dailyForecast');
    container.innerHTML = '';

    const days = ['dum', 'lun', 'mar', 'mie', 'joi', 'vin', 'sam'];
    const today = new Date().getDay();

    // find min and max temps for the week for scaling
    const allTemps = [...weather.daily.temperature_2m_min, ...weather.daily.temperature_2m_max];
    const weekMin = Math.min(...allTemps);
    const weekMax = Math.max(...allTemps);
    const tempRange = weekMax - weekMin;

    for (let i = 0; i < 7; i++) {
        const item = document.createElement('div');
        item.className = 'daily-item';

        const dayName = i === 0 ? 'azi' : days[(today + i) % 7];
        const icon = weatherIcons[weather.daily.weather_code[i]] || '☀️';
        const low = Math.round(weather.daily.temperature_2m_min[i]);
        const high = Math.round(weather.daily.temperature_2m_max[i]);

        // calculate position of temp bar
        const leftPos = tempRange === 0 ? 0 : ((low - weekMin) / tempRange) * 100;
        const width = tempRange === 0 ? 100 : ((high - low) / tempRange) * 100;

        item.innerHTML = `
            <span class="day">${dayName}</span>
            <span class="icon">${icon}</span>
            <div class="temp-bar">
                <div class="temp-range-fill" style="left: ${leftPos}%; width: ${Math.max(width, 10)}%;"></div>
            </div>
            <div class="temps">
                <span class="high">${high}°</span>
            </div>
        `;

        container.appendChild(item);
    }
}

// format hour
function formatHour(timeString) {
    const date = new Date(timeString);
    const hours = date.getHours();
    return `${hours}:00`;
}

// get uv label (romanian)
function getUVLabel(index) {
    if (index <= 2) return 'scazut';
    if (index <= 5) return 'moderat';
    if (index <= 7) return 'ridicat';
    if (index <= 10) return 'foarte ridicat';
    return 'extrem';
}

// get visibility from weather code (simulated)
function getVisibilityFromWeatherCode(code) {
    if (code === 45 || code === 48) return 2; // fog
    if (code >= 51 && code <= 55) return 5; // drizzle
    if (code >= 61 && code <= 65) return 8; // rain
    if (code >= 71 && code <= 77) return 3; // snow
    if (code >= 95) return 6; // thunderstorm
    return 16; // clear/cloudy
}

// get visibility label (romanian)
function getVisibilityLabel(km) {
    if (km >= 16) return 'vedere perfecta.';
    if (km >= 10) return 'vizibilitate buna.';
    if (km >= 5) return 'vizibilitate moderata.';
    return 'vizibilitate redusa.';
}

// show loading
function showLoading() {
    loadingOverlay.classList.add('active');
}

// hide loading
function hideLoading() {
    loadingOverlay.classList.remove('active');
}

// show error
function showError(message) {
    errorMessage.querySelector('p').textContent = message;
    errorMessage.classList.add('active');
    setTimeout(() => {
        errorMessage.classList.remove('active');
    }, 3000);
}

// --- LOGICA FAVORITELOR ---

// check if current city is a favorite
async function isCurrentCityFavorite() {
    if (!currentCityData || !CURRENT_USER_ID) return false;
    const userFavorites = await fetchFavoritesFromServer(CURRENT_USER_ID);
    return userFavorites.some(city => 
        city.lat === currentCityData.lat && city.lon === currentCityData.lon
    );
}

// update favorite toggle button appearance
async function updateFavoriteToggleState() {
    const isFav = await isCurrentCityFavorite();
    if (isFav) {
        favoriteToggleBtn.classList.add('is-favorite');
        favoriteIcon.setAttribute('fill', 'currentColor');
    } else {
        favoriteToggleBtn.classList.remove('is-favorite');
        favoriteIcon.setAttribute('fill', 'none');
    }
}

// render the list of favorite cities
async function renderFavorites() {
    favoritesList.innerHTML = '';
    
    // preluare favorite de pe server
    const userFavorites = await fetchFavoritesFromServer(CURRENT_USER_ID);

    if (userFavorites.length === 0) {
        favoritesEmptyState.style.display = 'block';
        return;
    }
    
    favoritesEmptyState.style.display = 'none';

    userFavorites.forEach(city => {
        const item = document.createElement('div');
        item.className = 'favorite-item';
        
        const cityDisplay = `${city.name}${city.admin1 ? ', ' + city.admin1 : ''}`;
        
        item.innerHTML = `
            <span>${cityDisplay}</span>
            <button class="remove-favorite-btn" data-lat="${city.lat}" data-lon="${city.lon}">sterge</button>
        `;

        item.querySelector('span').addEventListener('click', () => {
            // reincarca vremea pentru orasul favorit
            fetchWeatherForLocation({
                latitude: city.lat,
                longitude: city.lon,
                name: city.name,
                country: city.country,
                timezone: city.timezone,
                admin1: city.admin1
            });
        });
        
        item.querySelector('.remove-favorite-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            removeFavorite(city.lat, city.lon);
        });

        favoritesList.appendChild(item);
    });
}

// add current city to favorites
async function addFavorite() {
    if (!currentCityData || !CURRENT_USER_ID || await isCurrentCityFavorite()) return;
    
    // preluare starea curenta de pe server
    let userFavorites = await fetchFavoritesFromServer(CURRENT_USER_ID);

    userFavorites.push(currentCityData); // adauga datele complete ale orasului
    
    // salvarea listei actualizate pe server
    await saveFavoritesToServer(CURRENT_USER_ID, userFavorites); 
    updateFavoriteToggleState();
    renderFavorites();
}

// remove city from favorites
async function removeFavorite(lat, lon) {
    if (!CURRENT_USER_ID) return;
    
    // preluare starea curenta de pe server
    let userFavorites = await fetchFavoritesFromServer(CURRENT_USER_ID);

    // filtreaza orasul de sters
    userFavorites = userFavorites.filter(city => 
        !(city.lat === lat && city.lon === lon)
    );
    
    // salvarea listei filtrate pe server
    await saveFavoritesToServer(CURRENT_USER_ID, userFavorites); 
    updateFavoriteToggleState();
    renderFavorites();
}

// toggle favorite status
favoriteToggleBtn.addEventListener('click', async () => {
    if (!currentCityData) return;
    
    if (await isCurrentCityFavorite()) {
        removeFavorite(currentCityData.lat, currentCityData.lon);
    } else {
        addFavorite();
    }
});

// main search function
async function searchCity(cityName) {
    if (!cityName.trim()) return;

    showLoading();
    hideSuggestions();

    try {
        const location = await getCityCoordinates(cityName);
        const weather = await getWeatherData(location.lat, location.lon, location.timezone);

        currentCityData = location;
        
        updateUI(weather, location);
        updateFavoriteToggleState();
        
    } catch (error) {
        console.error('error fetching weather:', error);
        showError('orasul nu a fost gasit. incercati din nou.');
    } finally {
        hideLoading();
    }
}

// event listeners pentru cautare
cityInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        fetchCitySuggestions(e.target.value);
    }, 300);
});

// restul event listenerilor pentru cityinput
cityInput.addEventListener('keydown', (e) => {
    if (!suggestionsContainer.classList.contains('active')) {
        if (e.key === 'enter') {
            searchCity(cityInput.value);
        }
        return;
    }

    switch (e.key) {
        case 'arrowdown':
            e.preventDefault();
            selectedIndex = Math.min(selectedIndex + 1, suggestions.length - 1);
            updateSelectedSuggestion();
            break;
        case 'arrowup':
            e.preventDefault();
            selectedIndex = Math.max(selectedIndex - 1, 0);
            updateSelectedSuggestion();
            break;
        case 'enter':
            e.preventDefault();
            if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                selectCity(suggestions[selectedIndex]);
            } else {
                searchCity(cityInput.value);
            }
            break;
        case 'escape':
            hideSuggestions();
            break;
    }
});

cityInput.addEventListener('focus', () => {
    if (cityInput.value.length >= 2) {
        fetchCitySuggestions(cityInput.value);
    }
});

// close suggestions when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
        hideSuggestions();
    }
});

// ------------------------------------------------------------------------------------
// --- LOGICĂ INITIALA SI ASCULTATORI DE EVENIMENTE PENTRU PAGINILE DEDICATE ---
// ------------------------------------------------------------------------------------

// 1. initializare la incarcarea paginii (verifica id-ul salvat)
if (CURRENT_USER_ID) {
    startApplication();
} else {
    showView(loginPage); // arata pagina de logare daca nu e logat
}

// 2. autentificare/inregistrare/guest events

// butoane principale de actiune (logare/inregistrare)
authLoginBtn.addEventListener('click', () => handleAuth(true)); // buton logare (islogin=true)
authSignupBtn.addEventListener('click', () => handleAuth(false)); // buton inregistrare (islogin=false)

// ascultatori pentru enter in campurile de login
loginUsernameInput.addEventListener('keydown', (e) => { if (e.key === 'enter') handleAuth(true); });
loginPasswordInput.addEventListener('keydown', (e) => { if (e.key === 'enter') handleAuth(true); });

// ascultatori pentru enter in campurile de signup
signupUsernameInput.addEventListener('keydown', (e) => { if (e.key === 'enter') handleAuth(false); });
signupPasswordInput.addEventListener('keydown', (e) => { if (e.key === 'enter') handleAuth(false); });
signupConfirmPasswordInput.addEventListener('keydown', (e) => { if (e.key === 'enter') handleAuth(false); });

// 3. navigare intre login/signup/invitat (click pe link-uri)
switchToSignupLink.addEventListener('click', (e) => { e.preventDefault(); showView(signupPage); }); // trece la inregistrare
switchToLoginLink.addEventListener('click', (e) => { e.preventDefault(); showView(loginPage); }); // trece la logare
guestLoginLink.addEventListener('click', (e) => { e.preventDefault(); handleGuestLogin(); }); // logare invitat
guestSignupLink.addEventListener('click', (e) => { e.preventDefault(); handleGuestLogin(); }); // inregistrare invitat
authLinkBtn.addEventListener('click', (e) => { e.preventDefault(); showView(loginPage); }); // click pe iconita cont

// 4. logout
logoutBtn.addEventListener('click', handleLogout); 

// 5. actualizare ora
setInterval(() => {
    const now = new Date();
    const timeOptions = {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false
    };
    const timeElement = document.getElementById('currentTime');
    // actualizeaza ora doar daca o locatie este incarcata
    if (timeElement && timeElement.textContent !== '--') {
        timeElement.textContent = now.toLocaleTimeString('ro-ro', timeOptions);
    }
}, 60000);