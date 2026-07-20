from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import get_settings
from app.routers import announcements, auth, challenges, labs, leaderboard, meta, submissions, writeups
from app.routers.admin import announcements as admin_announcements
from app.routers.admin import challenges as admin_challenges
from app.routers.admin import labs as admin_labs
from app.routers.admin import scoring as admin_scoring
from app.routers.admin import users as admin_users
from app.services.orchestrator.reaper import start_reaper, stop_reaper

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    start_reaper()
    yield
    stop_reaper()


app = FastAPI(title="VULNHAT LABS API", lifespan=lifespan)

app.include_router(auth.router)
app.include_router(challenges.router)
app.include_router(meta.router)
app.include_router(submissions.router)
app.include_router(labs.router)
app.include_router(leaderboard.router)
app.include_router(writeups.router)
app.include_router(announcements.router)
app.include_router(admin_challenges.router)
app.include_router(admin_labs.router)
app.include_router(admin_users.router)
app.include_router(admin_scoring.router)
app.include_router(admin_announcements.router)


@app.get("/healthz")
def healthz():
    return {"status": "ok", "auth_mode": settings.auth_mode}
