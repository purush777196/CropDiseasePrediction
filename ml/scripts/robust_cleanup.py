import shutil
from pathlib import Path
import os
import time
import datetime

def robust_cleanup():
    target = Path("ml/input/PlantDiseaseClassificationDataset")
    if target.exists():
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        trash = target.parent / f"trash_{timestamp}"
        print(f"Renaming {target} to {trash} to clear the way...")
        try:
            target.rename(trash)
            print("Rename successful.")
        except Exception as e:
            print(f"Rename failed: {e}. Trying deletion directly.")
            # Fallback
            pass
            
        # Try to delete trash in background (best effort)
        if trash.exists():
             try:
                 shutil.rmtree(trash, ignore_errors=True)
                 print("Trash deleted.")
             except:
                 print("Could not delete trash immediately, ignoring.")

if __name__ == "__main__":
    robust_cleanup()
