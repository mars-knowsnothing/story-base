from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.api import stories, chapters, settings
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
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stories.router, prefix="/api/stories", tags=["stories"])
app.include_router(chapters.router, prefix="/api/chapters", tags=["chapters"])
app.include_router(settings.router, prefix="/api/settings", tags=["settings"])

@app.get("/")
def read_root():
    return {"message": "Story Base API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}