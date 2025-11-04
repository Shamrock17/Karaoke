from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# YouTube API Key
YOUTUBE_API_KEY = os.environ.get('YOUTUBE_API_KEY', '')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    is_admin: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    name: str

class Song(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_name: str
    video_id: str
    video_title: str
    thumbnail: str
    status: str = "pending"  # pending, completed
    position: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SongCreate(BaseModel):
    user_name: str
    video_id: str
    video_title: str
    thumbnail: str

class YouTubeSearchResult(BaseModel):
    video_id: str
    title: str
    thumbnail: str
    channel: str

# Routes
@api_router.get("/")
async def root():
    return {"message": "The Shamrock Karaoke API"}

# User routes
@api_router.post("/users", response_model=User)
async def create_user(input: UserCreate):
    user_dict = input.model_dump()
    user_obj = User(**user_dict)
    
    doc = user_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    return user_obj

# Admin login
@api_router.post("/admin/login")
async def admin_login(input: UserCreate):
    # Simple name-based login
    if not input.name:
        raise HTTPException(status_code=400, detail="Name is required")
    
    return {"success": True, "name": input.name}

# YouTube search
@api_router.get("/youtube/search", response_model=List[YouTubeSearchResult])
async def search_youtube(q: str):
    if not q:
        raise HTTPException(status_code=400, detail="Query is required")
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                "https://www.googleapis.com/youtube/v3/search",
                params={
                    "part": "snippet",
                    "q": f"{q} karaoke",
                    "type": "video",
                    "maxResults": 10,
                    "key": YOUTUBE_API_KEY
                },
                timeout=10.0
            )
            response.raise_for_status()
            data = response.json()
            
            results = []
            for item in data.get('items', []):
                results.append(YouTubeSearchResult(
                    video_id=item['id']['videoId'],
                    title=item['snippet']['title'],
                    thumbnail=item['snippet']['thumbnails']['medium']['url'],
                    channel=item['snippet']['channelTitle']
                ))
            
            return results
        except httpx.HTTPError as e:
            logging.error(f"YouTube API error: {e}")
            raise HTTPException(status_code=500, detail="Error searching YouTube")

# Song queue routes
@api_router.post("/songs", response_model=Song)
async def add_song(input: SongCreate):
    # Get current max position
    last_song = await db.songs.find_one(
        {"status": "pending"},
        sort=[("position", -1)]
    )
    next_position = (last_song['position'] + 1) if last_song else 1
    
    song_dict = input.model_dump()
    song_dict['position'] = next_position
    song_obj = Song(**song_dict)
    
    doc = song_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.songs.insert_one(doc)
    return song_obj

@api_router.get("/songs", response_model=List[Song])
async def get_songs(status: Optional[str] = None):
    query = {}
    if status:
        query['status'] = status
    
    songs = await db.songs.find(query, {"_id": 0}).sort("position", 1).to_list(1000)
    
    for song in songs:
        if isinstance(song['created_at'], str):
            song['created_at'] = datetime.fromisoformat(song['created_at'])
    
    return songs

@api_router.patch("/songs/{song_id}/complete")
async def complete_song(song_id: str):
    result = await db.songs.update_one(
        {"id": song_id},
        {"$set": {"status": "completed"}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Song not found")
    
    return {"success": True}

@api_router.delete("/songs/{song_id}")
async def delete_song(song_id: str):
    result = await db.songs.delete_one({"id": song_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Song not found")
    
    return {"success": True}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()