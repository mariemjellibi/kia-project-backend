import { Injectable } from '@nestjs/common';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

interface OcrResult {
  immatriculation?: string | null;
  chassisNumber?: string | null;
  rawPlateText?: string;
  rawVinText?: string;
}

@Injectable()
export class OcrService {
  extractVehicleInfo(imageBuffer: Buffer): {
    immatriculation: string | null;
    chassisNumber: string | null;
    rawPlateText: string;
    rawVinText: string;
  } {
    const tmpInput = path.join(os.tmpdir(), `ocr_input_${Date.now()}.jpg`);
    fs.writeFileSync(tmpInput, imageBuffer);

    let immatriculation: string | null = null;
    let chassisNumber: string | null = null;
    let rawPlateText = '';
    let rawVinText = '';

    try {
      const scriptPath = path.join(process.cwd(), 'ocr_extract.py');
      const result = execSync(`python3 "${scriptPath}" "${tmpInput}"`, {
        timeout: 30000,
      }).toString();

      const parsed = JSON.parse(result) as OcrResult;
      immatriculation = parsed.immatriculation ?? null;
      chassisNumber = parsed.chassisNumber ?? null;
      rawPlateText = parsed.rawPlateText ?? '';
      rawVinText = parsed.rawVinText ?? '';
    } catch (err) {
      console.error('OCR error:', err);
    } finally {
      if (fs.existsSync(tmpInput)) fs.unlinkSync(tmpInput);
    }

    return { immatriculation, chassisNumber, rawPlateText, rawVinText };
  }

  // ✅ Added method for parsing raw text (used by other OCR providers like OCR.space)
  public parseCarteGrise(text: string): {
    immatriculation: string | null;
    chassisNumber: string | null;
    model: string | null;
    brand: string | null;
  } {
    const immatPattern = /(\d{1,4})\s*(تونس|TUN)\s*(\d{3,4})/i;
    const vinPattern = /\b([A-HJ-NPR-Z0-9]{17})\b/i;
    const modelPattern = /Modèle[s]?:?\s*([A-Z0-9\s\-]+)/i;
    const brandPattern = /Marque[s]?:?\s*(KIA|Kia|kia)/i;

    const immatMatch = text.match(immatPattern);
    const vinMatch = text.match(vinPattern);
    const modelMatch = text.match(modelPattern);
    const brandMatch = text.match(brandPattern);

    return {
      immatriculation: immatMatch ? `${immatMatch[1]} ${immatMatch[2]} ${immatMatch[3]}` : null,
      chassisNumber: vinMatch ? vinMatch[1] : null,
      model: modelMatch ? modelMatch[1].trim() : null,
      brand: brandMatch ? brandMatch[1] : 'Kia',
    };
  }
}