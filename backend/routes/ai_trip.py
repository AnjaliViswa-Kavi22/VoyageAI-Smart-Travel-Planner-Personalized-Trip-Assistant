from flask import Blueprint, request, jsonify

from services.groq_service import generate_trip

ai_trip_bp = Blueprint("ai_trip", __name__)


@ai_trip_bp.route("/generate-trip", methods=["POST"])
def generate():

    try:

        data = request.get_json()

        ai_trip = generate_trip(data)

        return jsonify(ai_trip)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500