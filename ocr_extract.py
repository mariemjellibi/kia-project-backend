#!/usr/bin/env python3
# ocr_extract.py - Extract data from Tunisian carte grise using EasyOCR

import sys
import json
import re
import cv2
import easyocr

def main():
    if len(sys.argv) != 2:
        print(json.dumps({"error": "Missing image path"}))
        sys.exit(1)

    image_path = sys.argv[1]

    # Initialize EasyOCR reader (Arabic, French, English)
    reader = easyocr.Reader(['ar', 'fr', 'en'], gpu=False)

    # Read the image
    img = cv2.imread(image_path)
    if img is None:
        print(json.dumps({"error": "Cannot read image"}))
        sys.exit(1)

    # Perform OCR with rotation detection (0, 90, 180, 270 degrees)
    # This will capture text written vertically or upside down
    results = reader.readtext(img, paragraph=False, detail=0, rotation_info=[0, 90, 180, 270])

    # Join all recognized text into a single string
    full_text = ' '.join(results)

    # Debug: print raw text to console (optional)
    print(f"DEBUG raw text: {full_text}", file=sys.stderr)

    # --- Extract fields using regex ---
    immatriculation = None
    chassis_number = None

    # Tunisian plate pattern: numbers, then "تونس" or "TUN", then more numbers
    # Also accept a plain number at the beginning (fallback)
    immat_match = re.search(r'(\d{1,4})\s*(تونس|TUN)\s*(\d{3,4})', full_text, re.IGNORECASE)
    if immat_match:
        immatriculation = f"{immat_match.group(1)} {immat_match.group(2)} {immat_match.group(3)}"
    else:
        # Fallback: just a number at the very top (e.g., "8033")
        plain_match = re.search(r'^(\d{3,4})', full_text, re.MULTILINE)
        if plain_match:
            immatriculation = plain_match.group(1)

    # VIN: 17 alphanumeric (excluding I, O, Q)
    vin_match = re.search(r'\b([A-HJ-NPR-Z0-9]{17})\b', full_text)
    if vin_match:
        chassis_number = vin_match.group(1)

    # Build result JSON
    result = {
        "immatriculation": immatriculation,
        "chassisNumber": chassis_number,
        "rawPlateText": full_text,
        "rawVinText": full_text
    }
    print(json.dumps(result, ensure_ascii=False))

if __name__ == "__main__":
    main()