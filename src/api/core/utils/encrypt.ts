import * as crypto from 'crypto';

const algorithm = 'aes-256-cbc';
const secretKey = process.env.FILE_ENCRYPTION_KEY;

if (!secretKey || secretKey.length !== 32) {
  throw new Error('FILE_ENCRYPTION_KEY must be a 32-character string in .env file.');
}

export const encrypt = (buffer: Buffer): { iv: string; encryptedData: Buffer } => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, Buffer.from(secretKey), iv);
  const encryptedData = Buffer.concat([cipher.update(buffer), cipher.final()]);
  return { iv: iv.toString('hex'), encryptedData };
};

export const decrypt = (encryptedData: Buffer, iv: string): Buffer => {
  const decipher = crypto.createDecipheriv(
    algorithm,
    Buffer.from(secretKey!),
    Buffer.from(iv, 'hex')
  );
  const decryptedData = Buffer.concat([
    decipher.update(encryptedData),
    decipher.final(),
  ]);
  return decryptedData;
};