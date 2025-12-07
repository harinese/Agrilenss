import cv2
import numpy as np
from PIL import Image

def process_image(filepath):
    # Preprocess: resize, denoise
    img = cv2.imread(filepath)
    img = cv2.resize(img, (224, 224))
    img = cv2.medianBlur(img, 5)  # Denoise
    
    # Segment lesion (simple: threshold green channel variance)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    green_mask = cv2.inRange(hsv, (40, 40, 40), (80, 255, 255))
    lesion_area = np.sum(green_mask > 0) / (224 * 224)  # % affected
    
    # Stub classifier: based on area + color
    diagnoses = {
        'healthy': 0.9 if lesion_area < 0.05 else 0.2,
        'fungal_spot': 0.6 if 0.05 <= lesion_area < 0.2 else 0.1,
        'pest_damage': 0.4 if lesion_area > 0.2 else 0.1,
        'nutrient_def': 0.3
    }
    # Normalize to sum ~1
    total = sum(diagnoses.values())
    diagnoses = {k: v / total for k, v in diagnoses.items()}
    
    return diagnoses, diagnoses  # Confidence same for MVP