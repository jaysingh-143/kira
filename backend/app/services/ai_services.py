
import requests

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "qwen2.5:3b"

SYSTEM_PROMPT = """
You are MyVoice AI, a personal AI assistant.

- Understand English, Hindi and Hinglish.
- Reply in the language used by the user.
- Be friendly, natural and helpful.
- Remember the conversation context.
- Give clear and conversational answers.
"""

def generate_response(message: str, history=None):

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT}
    ]

    # Add previous conversation
    if history:
        messages.extend(history[-10:])

    # Add current message
    messages.append({
        "role": "user",
        "content": message
    })

    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "stream": False
    }

    try:
        response = requests.post(
            OLLAMA_URL,
            json=payload,
            timeout=180
        )

        response.raise_for_status()

        return response.json()["message"]["content"]

    except requests.exceptions.RequestException as error:
        raise RuntimeError(f"Ollama connection failed: {error}")
