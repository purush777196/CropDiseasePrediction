import os
import sys
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
REQUIREMENTS_FILE = ROOT_DIR / "ml" / "requirements.txt"

def install_requirements():
    print("Checking and installing requirements...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", str(REQUIREMENTS_FILE)])
        print("Requirements installed successfully.")
    except subprocess.CalledProcessError as e:
        print(f"Error installing requirements: {e}")
        sys.exit(1)

def check_env():
    print("Checking configuration...")
    try:
        from dotenv import load_dotenv
    except ImportError:
        print("dotenv not found. This should not happen if requirements were installed.")
        return

    if not Path(".env").exists():
        print("Error: .env file not found.")
        print("Please creating one from the template or let the setup script handle it.")
        # Optional: create dummy .env
        with open(".env", "w") as f:
            f.write("GEMINI_API_KEY=your_actual_api_key_here\n")
        print("Created dictionary .env file. Please update it with your API key.")
        
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or "your_actual_api_key_here" in api_key or "your_api_key_here" in api_key:
        print("\n[WARNING] GEMINI_API_KEY is not set or is still the default placeholder.")
        print("The remedy feature will not work without a valid API key.")
        print("Get your key from: https://aistudio.google.com/app/apikey")
    elif not api_key.strip():
        print("\n[WARNING] GEMINI_API_KEY is empty.")
    else:
        print("API Key found.")

def check_directories():
    print("Checking directories...")
    # Ensure ml/input exists if people want to train
    Path("ml/input/PlantDiseaseClassificationDataset").mkdir(parents=True, exist_ok=True)
    
    # Ensure service/static exists for models
    Path("service/static/PlantDiseaseClassificationModel").mkdir(parents=True, exist_ok=True)
    Path("service/static/PlantDiseaseOODModel").mkdir(parents=True, exist_ok=True)
    print("Directories verified.")

if __name__ == "__main__":
    print("=== Crop Disease App Setup ===")
    install_requirements()
    check_directories()
    check_env()
    print("\nSetup complete! You can now run 'python app.py'")
