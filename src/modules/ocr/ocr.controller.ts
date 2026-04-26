import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Public } from 'nest-keycloak-connect';
import { OcrService } from './ocr.service';
import { GeminiOcrService } from './gemini-ocr.service';
import { OcrSpaceService } from './ocr-space.service';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import axios from 'axios';
import FormData from 'form-data';

@Controller('ocr')
export class OcrController {
  constructor(
    private readonly ocrService: OcrService,
    private readonly geminiOcrService: GeminiOcrService,
    private readonly ocrSpaceService: OcrSpaceService,
  ) {}

  // === 1. LOCAL OCR (Python script) ===
  @Post('scan')
  @Public()
  @UseInterceptors(FileInterceptor('image'))
  scan(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No image file provided');
    const info = this.ocrService.extractVehicleInfo(file.buffer);
    return { success: true, data: info };
  }

  // === 2. n8n + OpenAI webhook ===
  @Post('ai-scan')
  @Public()
  @UseInterceptors(FileInterceptor('image'))
  async aiScan(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No image file provided');

    const tmpPath = path.join(os.tmpdir(), `ocr_${Date.now()}.jpg`);
    fs.writeFileSync(tmpPath, file.buffer);

    try {
      const formData = new FormData();
      formData.append('image', fs.createReadStream(tmpPath));

const webhookUrl = 'https://mimi1.app.n8n.cloud/webhook/58967bc3-052a-4227-b58a-f347468bc1e6';      const response = await axios.post(webhookUrl, formData, {
        headers: { ...formData.getHeaders() },
        timeout: 30000,
      });

      const rawOutput = response.data.output;
      const parsedOutput = JSON.parse(rawOutput);

      const result = {
        immatriculation: parsedOutput.immatriculation
          ? `${parsedOutput.immatriculation.serie} ${parsedOutput.immatriculation.lieu} ${parsedOutput.immatriculation.numero}`
          : null,
        chassisNumber: parsedOutput.identification?.n_serie_du_type || null,
        brand: parsedOutput.identification?.constructeur || null,
        model: parsedOutput.details_techniques?.type_constructeur || null,
        ownerName: parsedOutput.proprietaire?.nom_et_prenom || null,
        firstRegistrationDate: parsedOutput.details_techniques?.dpmc || null,
        cin: parsedOutput.proprietaire?.cin_ou_mf || null,
      };

      return { success: true, data: result };
    } catch (error) {
      console.error('n8n webhook error:', error.message);
      throw new BadRequestException('OCR processing failed');
    } finally {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    }
  }

  // === 3. OCR.space free tier ===
  /*@Post('free-scan')
  @Public()
  @UseInterceptors(FileInterceptor('image'))
  async freeScan(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No image file provided');
    const result = await this.ocrSpaceService.extractFromImage(file.buffer);
    const parsed = this.ocrService.parseCarteGrise(result.rawText);
    return { success: true, data: parsed, rawText: result.rawText };
  }*/
}