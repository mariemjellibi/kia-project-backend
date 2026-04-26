import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface OcrSpaceResponse {
  IsErroredOnProcessing: boolean;
  ErrorMessage?: string[];
  ParsedResults?: Array<{ ParsedText: string }>;
}

@Injectable()
export class OcrSpaceService {
  private readonly apiKey: string;
  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OCR_SPACE_API_KEY');
    if (!apiKey) {
      throw new Error('OCR_SPACE_API_KEY is not defined in environment variables');
    }
    this.apiKey = apiKey;
  }

  async extractFromImage(imageBuffer: Buffer): Promise<{ rawText: string }> {
    const base64Image = imageBuffer.toString('base64');
    const url = 'https://api.ocr.space/parse/image';
    const payload = new URLSearchParams();
    payload.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
    payload.append('apikey', this.apiKey);
    payload.append('language', 'fre');
    payload.append('isOverlayRequired', 'false');
    payload.append('detectOrientation', 'true');
    payload.append('scale', 'true');
    payload.append('OCREngine', '2');

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload.toString()
    });
    const data = (await response.json()) as OcrSpaceResponse;

    if (data.IsErroredOnProcessing) {
      const errorMsg = data.ErrorMessage?.[0] ?? 'Unknown OCR error';
      throw new Error(errorMsg);
    }
    const rawText = data.ParsedResults?.[0]?.ParsedText ?? '';
    return { rawText };
  }
}