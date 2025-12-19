import { Injectable } from '@nestjs/common';
import crypto from 'crypto';

@Injectable()
export class CryptoUtil {
  generateHash(word: string): string {
    return crypto
      .createHash('sha256')
      .update(word)
      .digest('hex')
      .substring(0, 16);
  }
}
