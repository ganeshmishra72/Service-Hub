from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from contextlib import asynccontextmanager
from app.api.routes import health, analysis
from app.core.config import settings
from app.services.image_service import ImageProcessingError
from app.exceptions.handlers import image_processing_exception_handler


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Preloads and warms up CNN model into memory at startup."""
    try:
        from app.ml.model_loader import service_model_loader
        service_model_loader.load()
    except Exception as e:
        pass
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI Diagnostic Microservice for Service HUB platform powered by Gemini.",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Enable CORS for cross-origin frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register custom exception handlers
app.add_exception_handler(ImageProcessingError, image_processing_exception_handler)

# Register API routers
app.include_router(health.router)
app.include_router(analysis.router)

# Locate and serve Frontend static web UI
frontend_dir = Path(__file__).resolve().parent.parent / "frontend"

if frontend_dir.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dir), html=True), name="frontend")
else:
    @app.get("/", tags=["Root"])
    def root():
        return {
            "service": settings.app_name,
            "version": settings.app_version,
            "status": "online",
            "documentation": "/docs",
        }