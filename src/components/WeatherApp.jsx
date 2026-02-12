import React, { useState, useEffect, useRef } from 'react';

import { Search, MapPin, Droplets, Wind, Eye, Gauge, Sunrise, Sunset } from 'lucide-react';
import './WeatherApp.css';

const WeatherApp = () => {
  const [searchInput, setSearchInput] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const searchRef = useRef(null);
  const itemRefs = useRef([]);

  const API_KEY = import.meta.env.VITE_API_KEY; // WeatherAPI.com key

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const fetchWeather = async (location) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}${API_KEY}&q=${location}&days=5&aqi=no`
      );
      
      if (!response.ok) throw new Error('City not found');
      
      const data = await response.json();
      setWeather(data);
      setForecast(data.forecast.forecastday);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    // Get user's location on component mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(`${latitude},${longitude}`);
        },
        (error) => {
          // If location access is denied, fallback to default location
          console.log('Location access denied:', error);
          fetchWeather('Chennai');
        }
      );
    } else {
      // Geolocation not supported, fallback to default location
      fetchWeather('Chennai');
    }
  }, []);

  // Fetch city suggestions as user types
  useEffect(() => {
    if (searchInput.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    
    const debounceTimer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${searchInput}`
        );
        
        const data = await res.json();
        setSuggestions(data);
        setShowSuggestions(true);
        setActiveIndex(data.length > 0 ? 0 : -1);
      } catch (err) {
        console.error(err);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(debounceTimer);
  }, [searchInput]);

  useEffect(() => {
    itemRefs.current = [];
  }, [suggestions]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
      itemRefs.current[activeIndex].scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [activeIndex]);

  const handleSearch = () => {
    if (searchInput.trim()) {
      fetchWeather(searchInput);
      setSearchInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (!showSuggestions) return;
    
    if (e.key === 'ArrowDown') {
      setActiveIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : prev
     );
    }
    
    if (e.key === 'ArrowUp') {
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
    }
    
    if (e.key === 'Enter' && activeIndex >= 0) {
      const selected = suggestions[activeIndex];
      fetchWeather(`${selected.lat},${selected.lon}`);
      setShowSuggestions(false);
      setSearchInput('');
      setActiveIndex(-1);
    }
  };

  const highlightMatch = (text) => {
    const regex = new RegExp(`(${searchInput})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) =>
      part.toLowerCase() === searchInput.toLowerCase() ? (
        <span key={i} style={{ fontWeight: 'bold' }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const formatTimeWithZone = (date, timeZone) => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  };

  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const cityTimeFormatted = weather
  ? formatTimeWithZone(currentTime, weather.location.tz_id)
  : '';
  const userTimeFormatted = formatTimeWithZone(currentTime, userTimeZone);
  const isSameDisplayedTime = cityTimeFormatted === userTimeFormatted;

  const getWeatherGradient = (condition) => {
    const cond = condition?.toLowerCase() || '';
    if (cond.includes('sunny') || cond.includes('clear')) {
      return 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #2563eb 100%)';
    } else if (cond.includes('cloud')) {
      return 'linear-gradient(135deg, #9ca3af 0%, #6b7280 50%, #4b5563 100%)';
    } else if (cond.includes('rain')) {
      return 'linear-gradient(135deg, #64748b 0%, #475569 50%, #334155 100%)';
    } else if (cond.includes('snow')) {
      return 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 50%, #60a5fa 100%)';
    }
    return 'linear-gradient(135deg, #60a5fa 0%, #a855f7 50%, #9333ea 100%)';
  };

  if (loading && !weather) {
    return (
      <div className="loading-container">
        <div className="loading-text">Loading...</div>
      </div>
    );
  }

  return (
    <div 
      className="weather-container"
      style={{
        background: weather ? getWeatherGradient(weather.current.condition.text) : 'linear-gradient(135deg, #60a5fa 0%, #9333ea 100%)',
      }}
    >
      <div className="weather-wrapper">
        {/* Search Bar */}
        <div className="search-section">
          <div className="search-container" ref={searchRef}>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Search for a city..."
              className="search-input"
            />
            <button
              onClick={handleSearch}
              className="search-button"
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.4)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'}
            >
              <Search color="white" size={20} />
            </button>

            {showSuggestions && (
              <div className="suggestions-dropdown">
                {suggestions.length > 0 ? (
                  suggestions.map((item, index) => (
                    <div
                      key={index}
                      ref={(el) => (itemRefs.current[index] = el)}
                      className={`suggestion-item ${
                        index === activeIndex ? 'active' : ''
                      }`}
                      onClick={() => {
                        fetchWeather(`${item.lat},${item.lon}`);
                        setSearchInput('');
                        setShowSuggestions(false);
                        setActiveIndex(-1);
                      }}
                    >
                      {highlightMatch(
                        [...new Set([item.name, item.region, item.country].filter(Boolean))]
                          .join(', ')
                      )}
                    </div>
                   ))
                 ) : (
                   <div className="suggestion-item not-found">
                     No results found
                   </div>
                 )}
              </div>
            )}
          </div>
        </div>

        {weather && (
          <div>
            {/* Main Weather Card */}
            <div className="glass-card main-weather-card">
              <div className="weather-header">
                <div>
                  <div className="location-info">
                    <MapPin size={20} />
                    <span>
                        {weather.location.name}, {weather.location.country}
                    </span>
                  </div>
                  <div className="time-info">
                    {isSameDisplayedTime ? (
                        <span>{cityTimeFormatted}</span>
                    ) : (
                      <>
                       <span>City: {cityTimeFormatted}</span>
                       <span> • </span>
                       <span>Your Time: {userTimeFormatted}</span>
                      </>
                    )}
                   </div>
                </div>
                <img 
                  src={`https:${weather.current.condition.icon}`} 
                  alt={weather.current.condition.text}
                  className="weather-icon"
                />
              </div>

              <div className="temperature-section">
                <div className={`temperature-value ${window.innerWidth < 768 ? 'mobile' : ''}`}>
                  {Math.round(weather.current.temp_c)}°
                </div>
                <div className="temperature-condition">
                  {weather.current.condition.text}
                </div>
              </div>

              <div className="weather-details-text">
                <span>Feels like {Math.round(weather.current.feelslike_c)}°</span>
                <span>•</span>
                <span>H: {Math.round(forecast[0].day.maxtemp_c)}°</span>
                <span>•</span>
                <span>L: {Math.round(forecast[0].day.mintemp_c)}°</span>
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className={`details-grid ${window.innerWidth < 768 ? 'mobile' : ''}`}>
              <div className="detail-card">
                <div className="detail-header">
                  <Wind color="rgba(255, 255, 255, 0.8)" size={24} />
                  <span className="detail-label">Wind</span>
                </div>
                <div className="detail-value">{weather.current.wind_kph} km/h</div>
                <div className="detail-subtext">{weather.current.wind_dir}</div>
              </div>

              <div className="detail-card">
                <div className="detail-header">
                  <Droplets color="rgba(255, 255, 255, 0.8)" size={24} />
                  <span className="detail-label">Humidity</span>
                </div>
                <div className="detail-value">{weather.current.humidity}%</div>
              </div>

              <div className="detail-card">
                <div className="detail-header">
                  <Eye color="rgba(255, 255, 255, 0.8)" size={24} />
                  <span className="detail-label">Visibility</span>
                </div>
                <div className="detail-value">{weather.current.vis_km} km</div>
              </div>

              <div className="detail-card">
                <div className="detail-header">
                  <Gauge color="rgba(255, 255, 255, 0.8)" size={24} />
                  <span className="detail-label">Pressure</span>
                </div>
                <div className="detail-value">{weather.current.pressure_mb} mb</div>
              </div>
            </div>

            {/* 5-Day Forecast */}
            <div className="glass-card forecast-section">
              <h3 className="forecast-title">5-Day Forecast</h3>
              <div className={`forecast-grid ${window.innerWidth < 768 ? 'mobile' : ''}`}>
                {forecast.map((day, index) => {
                  const date = new Date(day.date);
                  const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
                  
                  return (
                    <div 
                      key={day.date} 
                      className="forecast-card"
                      onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                      onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                    >
                      <div className="forecast-day">{dayName}</div>
                      <img 
                        src={`https:${day.day.condition.icon}`}
                        alt={day.day.condition.text}
                        className="forecast-icon"
                      />
                      <div className="forecast-temp-max">
                        {Math.round(day.day.maxtemp_c)}°
                      </div>
                      <div className="forecast-temp-min">
                        {Math.round(day.day.mintemp_c)}°
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sun Times */}
            <div className="sun-times-grid">
              <div className="sun-time-card">
                <div className="sun-time-header">
                  <Sunrise color="#fde047" size={24} />
                  <span className="sun-time-label">Sunrise</span>
                </div>
                <div className="sun-time-value">
                  {forecast[0].astro.sunrise}
                </div>
              </div>

              <div className="sun-time-card">
                <div className="sun-time-header">
                  <Sunset color="#fdba74" size={24} />
                  <span className="sun-time-label">Sunset</span>
                </div>
                <div className="sun-time-value">
                  {forecast[0].astro.sunset}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherApp;