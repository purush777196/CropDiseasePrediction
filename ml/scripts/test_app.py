"""Quick test script to verify the application works"""
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import numpy as np
from PIL import Image

# Test imports
print("1. Testing imports...")
try:
    from service.predict import workflow
    print("   ✓ Service imports successful")
except Exception as e:
    print(f"   ✗ Import error: {e}")
    sys.exit(1)

# Test with a dummy image
print("\n2. Testing prediction with dummy image...")
try:
    # Create a simple test image (224x224 RGB) - workflow expects PIL Image
    test_image = Image.new('RGB', (224, 224), color=(73, 109, 137))
    result, remedy = workflow(test_image)
    print(f"   ✓ Prediction successful!")
    print(f"   Disease: {result['disease']}")
    print(f"   Confidence: {result['confidence']:.2%}")
    print(f"   Remedy available: {len(remedy) > 0}")
except Exception as e:
    print(f"   ✗ Prediction error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

print("\n" + "="*50)
print("✓ ALL TESTS PASSED!")
print("="*50)
print("\nApplication is ready to use.")
