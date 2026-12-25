
from flask import Blueprint, jsonify
from services.weather_service import get_weather_for_city

weather_bp = Blueprint("weather", __name__)

@weather_bp.route("/weather/<path:city>", methods=["GET"])
def weather(city):

    data = get_weather_for_city(city)

    if not data:
        return jsonify({
            "success": False,
            "error": "Unable to retrieve weather for this destination."
        }), 404

    return jsonify({
        "success": True,
        "weather": data
    })
