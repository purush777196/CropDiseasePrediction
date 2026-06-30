import shutil
from pathlib import Path
import os
import time

path = Path("ml/input/PlantDiseaseClassificationDataset")

def remove_readonly(func, path, excinfo):
    os.chmod(path, 0o777)
    func(path)

if path.exists():
    print(f"Deleting {path}...")
    try:
        shutil.rmtree(path, onerror=remove_readonly)
        print("Dataset directory deleted.")
    except Exception as e:
        print(f"Error deleting directory: {e}")
        # Try waiting and retrying
        time.sleep(1)
        try:
             shutil.rmtree(path, ignore_errors=True)
             print("Retried with ignore_errors=True")
        except Exception as e2:
             print(f"Retry failed: {e2}")

if path.exists():
    print("WARNING: Directory still exists!")
    # list children
    print(f"Children: {[p.name for p in path.iterdir()]}")
else:
    print("Verified: Directory is gone.")
