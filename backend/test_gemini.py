import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

respuesta = client.models.generate_content_stream(
    model=os.getenv("GEMINI_MODEL"),
    contents="Explicame qué es una API REST en tres líneas."
)

for fragmento in respuesta:
    if fragmento.text:
        print(fragmento.text, end="", flush=True)