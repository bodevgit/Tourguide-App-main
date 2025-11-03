// Weather functionality using Open-Meteo API
class WeatherService {
    constructor() {
        // Rotterdam coordinates as default
        this.defaultLat = 51.9225;
        this.defaultLon = 4.47917;
        this.apiBaseUrl = 'https://api.open-meteo.com/v1';
    }

    // Get current weather and forecast
    async getCurrentWeather(lat = this.defaultLat, lon = this.defaultLon) {
        try {
            const response = await fetch(
                `${this.apiBaseUrl}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,pressure_msl,surface_pressure,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant&timezone=Europe%2FBerlin`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching weather data:', error);
            throw error;
        }
    }

    // Get location name from coordinates using reverse geocoding
    async getLocationName(lat, lon) {
        try {
            const response = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&timezone=auto`
            );
            
            if (response.ok) {
                // For now, return Rotterdam as default since Open-Meteo doesn't provide city names
                // You could integrate with another geocoding service if needed
                return 'Rotterdam';
            }
            return 'Onbekende locatie';
        } catch (error) {
            console.error('Error getting location name:', error);
            return 'Onbekende locatie';
        }
    }

    // Convert weather code to description and icon
    getWeatherInfo(weatherCode, isDay = 1) {
        const weatherCodes = {
            0: { description: 'Helder', icon: isDay ? 'fa-sun' : 'fa-moon' },
            1: { description: 'Overwegend helder', icon: isDay ? 'fa-sun' : 'fa-moon' },
            2: { description: 'Gedeeltelijk bewolkt', icon: 'fa-cloud-sun' },
            3: { description: 'Bewolkt', icon: 'fa-cloud' },
            45: { description: 'Mist', icon: 'fa-smog' },
            48: { description: 'Rijp mist', icon: 'fa-smog' },
            51: { description: 'Lichte motregen', icon: 'fa-cloud-drizzle' },
            53: { description: 'Matige motregen', icon: 'fa-cloud-drizzle' },
            55: { description: 'Dichte motregen', icon: 'fa-cloud-drizzle' },
            56: { description: 'Lichte ijzel', icon: 'fa-cloud-drizzle' },
            57: { description: 'Dichte ijzel', icon: 'fa-cloud-drizzle' },
            61: { description: 'Lichte regen', icon: 'fa-cloud-rain' },
            63: { description: 'Matige regen', icon: 'fa-cloud-rain' },
            65: { description: 'Zware regen', icon: 'fa-cloud-showers-heavy' },
            66: { description: 'Lichte ijsregen', icon: 'fa-cloud-rain' },
            67: { description: 'Zware ijsregen', icon: 'fa-cloud-rain' },
            71: { description: 'Lichte sneeuw', icon: 'fa-snowflake' },
            73: { description: 'Matige sneeuw', icon: 'fa-snowflake' },
            75: { description: 'Zware sneeuw', icon: 'fa-snowflake' },
            77: { description: 'Sneeuwkorrels', icon: 'fa-snowflake' },
            80: { description: 'Lichte buien', icon: 'fa-cloud-rain' },
            81: { description: 'Matige buien', icon: 'fa-cloud-rain' },
            82: { description: 'Zware buien', icon: 'fa-cloud-showers-heavy' },
            85: { description: 'Lichte sneeuwbuien', icon: 'fa-snowflake' },
            86: { description: 'Zware sneeuwbuien', icon: 'fa-snowflake' },
            95: { description: 'Onweer', icon: 'fa-bolt' },
            96: { description: 'Onweer met hagel', icon: 'fa-bolt' },
            99: { description: 'Zwaar onweer met hagel', icon: 'fa-bolt' }
        };

        return weatherCodes[weatherCode] || { description: 'Onbekend', icon: 'fa-question' };
    }

    // Format time for hourly forecast
    formatTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleTimeString('nl-NL', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }
}

// Weather display controller
class WeatherDisplay {
    constructor() {
        this.weatherService = new WeatherService();
        this.init();
    }

    async init() {
        await this.loadWeatherData();
    }

    async loadWeatherData() {
        try {
            this.showLoading();
            
            // Try to get user's location
            const position = await this.getCurrentPosition();
            let lat, lon;
            
            if (position) {
                lat = position.coords.latitude;
                lon = position.coords.longitude;
            } else {
                // Fallback to Rotterdam coordinates
                lat = this.weatherService.defaultLat;
                lon = this.weatherService.defaultLon;
            }

            const weatherData = await this.weatherService.getCurrentWeather(lat, lon);
            const locationName = await this.weatherService.getLocationName(lat, lon);
            
            this.displayWeatherData(weatherData, locationName);
            this.hideLoading();
            
        } catch (error) {
            console.error('Error loading weather data:', error);
            this.showError();
        }
    }

    getCurrentPosition() {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                resolve(null);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => resolve(position),
                (error) => {
                    console.log('Geolocation error:', error);
                    resolve(null);
                },
                { timeout: 5000, enableHighAccuracy: false }
            );
        });
    }

    displayWeatherData(data, locationName) {
        const current = data.current;
        const hourly = data.hourly;
        
        // Update location
        document.getElementById('locationName').textContent = locationName;
        
        // Update current weather
        document.getElementById('currentTemp').textContent = Math.round(current.temperature_2m);
        
        const weatherInfo = this.weatherService.getWeatherInfo(current.weather_code, current.is_day);
        document.getElementById('weatherDescription').textContent = weatherInfo.description;
        document.getElementById('weatherIcon').className = `fa-solid ${weatherInfo.icon}`;
        
        // Update weather details
        document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
        document.getElementById('windSpeed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
        document.getElementById('pressure').textContent = `${Math.round(current.pressure_msl)} hPa`;
        document.getElementById('feelsLike').textContent = `${Math.round(current.apparent_temperature)}°C`;
        
        // Visibility (convert from meters to km)
        const visibility = hourly.visibility && hourly.visibility[0] ? 
            Math.round(hourly.visibility[0] / 1000) : '--';
        document.getElementById('visibility').textContent = `${visibility} km`;
        
        // UV Index
        const uvIndex = hourly.uv_index && hourly.uv_index[0] ? 
            Math.round(hourly.uv_index[0]) : '--';
        document.getElementById('uvIndex').textContent = uvIndex;
        
        // Update hourly forecast
        this.displayHourlyForecast(hourly);
    }

    displayHourlyForecast(hourly) {
        const container = document.getElementById('hourlyContainer');
        container.innerHTML = '';
        
        // Show next 12 hours
        for (let i = 1; i <= 12; i++) {
            if (i >= hourly.time.length) break;
            
            const time = this.weatherService.formatTime(hourly.time[i]);
            const temp = Math.round(hourly.temperature_2m[i]);
            const weatherCode = hourly.weather_code[i];
            const weatherInfo = this.weatherService.getWeatherInfo(weatherCode);
            
            const hourlyItem = document.createElement('div');
            hourlyItem.className = 'hourly-item';
            hourlyItem.innerHTML = `
                <div class="hourly-time">${time}</div>
                <div class="hourly-icon">
                    <i class="fa-solid ${weatherInfo.icon}"></i>
                </div>
                <div class="hourly-temp">${temp}°C</div>
            `;
            
            container.appendChild(hourlyItem);
        }
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
        document.getElementById('weatherContent').style.display = 'none';
        document.getElementById('errorMessage').style.display = 'none';
    }

    hideLoading() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('weatherContent').style.display = 'block';
        document.getElementById('errorMessage').style.display = 'none';
    }

    showError() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('weatherContent').style.display = 'none';
        document.getElementById('errorMessage').style.display = 'block';
    }
}

// Global function for refresh button
function refreshWeather() {
    if (window.weatherDisplay) {
        window.weatherDisplay.loadWeatherData();
    }
}

// Initialize weather display when page loads (only on weather page)
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if we're on the weather page (weer.html)
    if (document.getElementById('weatherContent')) {
        window.weatherDisplay = new WeatherDisplay();
    }
});