import requests
import json

url = 'http://127.0.0.1:5001/predict'
data = {'lang': 'en'}
files = {'image': open('ml/input/PlantDiseaseClassificationDataset/test/Wheat___Brown_Rust/29499.jpg', 'rb')}

response = requests.post(url, data=data, files=files)
print(json.dumps(response.json(), indent=2))
