from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import time
import random

app = FastAPI(title="Plant Disease Prediction API")

# Configure CORS so the frontend can communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development, allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mocked diseases array and confidence generation
DISEASES = [
    "Healthy",
    "Tomato: Early Blight",
    "Tomato: Late Blight",
    "Potato: Late Blight",
    "Apple: Cedar Apple Rust",
    "Corn: Common Rust",
    "Pepper Bell: Bacterial Spot",
    "Grape: Black Rot",
    "Strawberry: Leaf Scorch"
]

@app.get("/")
def read_root():
    return {"status": "Backend API is running"}

@app.post("/predict")
async def predict_disease(image: UploadFile = File(...)):
    if not image.filename.lower().endswith(('.png', '.jpg', '.jpeg')):
        raise HTTPException(status_code=400, detail="Only PNG, JPG, and JPEG images are supported")
    
    # Read the file contents (simulate processing time)
    content = await image.read()
    
    # Simulate ML model inference delay
    time.sleep(1.5 + random.random() * 1.5) 
    
    # Generate mock prediction
    predicted_disease = random.choice(DISEASES)
    # Confidence weight slightly towards higher values if "Healthy", else random
    confidence = random.uniform(0.70, 0.99)
    if predicted_disease == "Healthy":
        confidence = random.uniform(0.85, 0.99)
        
    return {
        "disease": predicted_disease,
        "confidence": round(confidence, 4),
        "filename": image.filename
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
