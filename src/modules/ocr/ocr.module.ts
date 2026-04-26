import { Module } from '@nestjs/common';
import { OcrController } from './ocr.controller';
import { OcrService } from './ocr.service';
import { GeminiOcrService } from './gemini-ocr.service';
import { OcrSpaceService } from './ocr-space.service'; 
@Module({
  controllers: [OcrController],
  providers: [OcrService, /*GeminiOcrService, OcrSpaceService*/],
})
export class OcrModule {}
