from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.api import stories, chapters, settings, characters, novels, background
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="Story Base API",
    description="AI-powered story generation and management API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stories.router, prefix="/api/stories", tags=["stories"])
app.include_router(chapters.router, prefix="/api/chapters", tags=["chapters"])
app.include_router(settings.router, prefix="/api/settings", tags=["settings"])
app.include_router(characters.router, prefix="/api/characters", tags=["characters"])
app.include_router(novels.router, prefix="/api/novels", tags=["novels"])
app.include_router(background.router, prefix="/api", tags=["background"])

@app.get("/")
def read_root():
    return {"message": "Story Base API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}