from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.endpoints import predictions, system, interventions
from app.db.session import engine, Base
import app.models.models # Ensure models are loaded

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart Education DSS API",
    description="Backend API for the Smart Education Decision Support System",
    version="1.0.0"
)

# Include Routers
app.include_router(predictions.router, prefix="/api/v1", tags=["Predictions"])
app.include_router(system.router, prefix="/api/v1/system", tags=["System"])
app.include_router(interventions.router, prefix="/api/v1", tags=["Interventions"])

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to Smart Education DSS API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
