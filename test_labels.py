import json

with open("ml/Models/labels.json") as f:
    labels = json.load(f)

print(len(labels))
print(labels)
