
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Literal

from app.services.ai_services import generate_response

router = APIRouter(prefix="/api", tags=["Chat"])


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []


@router.post("/chat")
def chat(request: ChatRequest):

    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    try:
        history = [
            item.model_dump()
            for item in request.history
        ]

        reply = generate_response(
            request.message,
            history
        )

        return {
            "user_message": request.message,
            "reply": reply
        }

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )
