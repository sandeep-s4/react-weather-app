# Weather App

A modern, responsive weather application built with React and Vite that displays real-time weather information, a 5-day forecast, and sunrise/sunset times using the WeatherAPI.com service.

## Features

- Search weather by city name
- Automatic location detection using browser geolocation
- Current weather information
- 5-day weather forecast
- Sunrise and sunset times
- Dynamic background based on weather conditions
- Responsive layout for mobile and desktop

## Environment Variables

Create a `.env` file in the project root and add:

```env
VITE_API_KEY=your_weatherapi_key
VITE_API_URL=https://api.weatherapi.com/v1/forecast.json?key=
```

Create a free API key from https://www.weatherapi.com/

## Tech Stack

- React
- WeatherAPI
- Lucide React Icons