import json

from groq import Groq

from config import GROQ_API_KEY
from prompts.trip_prompt import build_trip_prompt

client = Groq(api_key=GROQ_API_KEY)



def generate_trip(data):

    prompt = build_trip_prompt(data)

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.7,
        response_format={"type": "json_object"}
    )

    return json.loads(response.choices[0].message.content)
