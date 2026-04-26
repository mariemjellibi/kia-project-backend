import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GeminiOcrService {
  private genAI: GoogleGenerativeAI;

  constructor(private config: ConfigService) {
    const apiKey = this.config.get('GEMINI_API_KEY');
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async extractFromImage(imageBuffer: Buffer, mimeType: string = 'image/png'): Promise<any> {
    const base64Image = imageBuffer.toString('base64');
    const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are an OCR expert for Tunisian vehicle registration cards (carte grise / شهادة تسجيل).
Extract the following fields exactly as they appear. Return ONLY a valid JSON object, no extra text.

Fields:
- "immatriculation": full license plate (e.g. "177 تونس 8135" or "123 TUN 456")
- "chassisNumber": 17-character VIN
- "brand": car brand (must be "KIA")
- "model": car model (e.g. "RIO", "SPORTAGE")
- "ownerName": full name of the owner
- "firstRegistrationDate": DD/MM/YYYY
- "fuelType": "SFE" for petrol, "DIE" for diesel
- "power": fiscal power (CV)

If a field is not visible, use null. Example output:
{
  "immatriculation": "177 تونس 8135",
  "chassisNumber": "KNADM812AKT123456",
  "brand": "KIA",
  "model": "RIO",
  "ownerName": "Naji Asel",
  "firstRegistrationDate": "07/07/2020",
  "fuelType": "SFE",
  "power": "5"
}`;

    const result = await model.generateContent([
      { text: prompt },
      { inlineData: { mimeType, data: base64Image } }
    ]);

    const responseText = result.response.text();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { error: 'Failed to parse', raw: responseText };
  }
}