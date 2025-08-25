# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

Story Base is a full-stack AI-powered story creation platform that helps users write and expand story content using Google's Gemini AI models.

**Tech Stack:**
- Frontend: Next.js 15 + TypeScript + Tailwind CSS
- Backend: FastAPI + SQLAlchemy + SQLite
- AI: Google Gemini Pro API

## Common Development Commands

### Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python init_db.py  # Initialize database
uvicorn main:app --reload
```

### Frontend (Next.js)
```bash
cd frontend  
npm install
npm run dev
```

### Full Stack
```bash
./start.sh  # Starts both frontend and backend
```

## Architecture Overview

### Backend Structure
- `app/models/` - SQLAlchemy database models
- `app/schemas/` - Pydantic request/response schemas  
- `app/api/` - FastAPI route handlers
- `app/services/` - Business logic (AI generation service)
- `main.py` - FastAPI app configuration and CORS

### Frontend Structure
- `src/app/` - Next.js App Router pages
- `src/components/` - Reusable UI components
- `src/lib/` - API client and utilities
- `src/types/` - TypeScript type definitions

### Key Features
- Story settings management with customizable genres, styles, themes
- AI-powered chapter generation using Gemini Pro
- Chapter editing, regeneration, and persistence
- Full CRUD operations for stories and settings

## Development Environment

### Required Environment Variables
Create `backend/.env` file:
```
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=sqlite:///./story_base.db
```

### Database Schema
- `story_settings` - Story configuration (genre, style, theme, etc.)
- `stories` - Individual stories linked to settings
- `chapters` - Story chapters with content and ordering

## Testing and Validation

- Backend API docs available at: http://localhost:8000/docs
- Frontend dev server: http://localhost:3000
- All endpoints support CORS for frontend integration

## Common Issues

1. **CORS errors**: Backend configured for localhost:3000 origin
2. **Database**: Run `python init_db.py` to create tables
3. **API Keys**: Ensure GEMINI_API_KEY is set in backend/.env
4. **Dependencies**: Run install commands for both frontend/backend