
import os
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("OPENWEATHER_API_KEY")

BASE_URL = "https://api.openweathermap.org/data/2.5/weather"
GEO_URL = "https://api.openweathermap.org/geo/1.0/direct"


def get_weather(lat, lon):
    if not API_KEY:
        print("OpenWeather API key is missing.")
        return None

    try:
        response = requests.get(
            BASE_URL,
            params={
                "lat": lat,
                "lon": lon,
                "appid": API_KEY,
                "units": "metric"
            },
            timeout=10
        )

        if response.status_code != 200:
            print("Weather API Error:", response.text)
            return None

        data = response.json()

        return {
            "city": data["name"],
            "country": data["sys"]["country"],
            "temperature": data["main"]["temp"],
            "humidity": data["main"]["humidity"],
            "wind": data["wind"]["speed"],
            "condition": data["weather"][0]["main"],
            "description": data["weather"][0]["description"],
            "icon": data["weather"][0]["icon"]
        }

    except Exception as error:
        print("Weather Error:", error)
        return None


def get_weather_for_city(city):
    if not API_KEY:
        print("OpenWeather API key is missing.")
        return None

    try:
        geo_response = requests.get(
            GEO_URL,
            params={
                "q": city,
                "limit": 1,
                "appid": API_KEY
            },
            timeout=10
        )

        if geo_response.status_code != 200:
            print("Geocoding Error:", geo_response.text)
            return None

        locations = geo_response.json()

        if not locations:
            print("Location not found:", city)
            return None

        lat = locations[0]["lat"]
        lon = locations[0]["lon"]

        return get_weather(lat, lon)

    except requests.RequestException as error:
        print("Geocoding Request Failed:", error)
        return None
