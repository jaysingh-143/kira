
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.chat import router as chat_router

app = FastAPI(
    title="MyVoice AI",
    description="Personal AI Voice Assistant",
    version="1.0.0"
)

# Allow React frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(chat_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to MyVoice AI!"
    }


@app.get("/health")
def health():
    return {
        "status": "running",
        "assistant": "MyVoice AI"
    }
