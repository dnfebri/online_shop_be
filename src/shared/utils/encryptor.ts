import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

/**
 * Encrypts the provided data using the specified encryption algorithm and key.
 * @param {string} data - The data to encrypt.
 * @param {string} key - The encryption key.
 * @param {string} [algorithm='aes-256-cbc'] - The encryption algorithm (default: AES-256-CBC).
 * @param {number} [ivLength=16] - The length of the initialization vector (default: 16 bytes).
 * @returns {string} The encrypted data as a hexadecimal string.
 */
export function encrypt(
  data: string,
  key: string,
  algorithm = 'aes-256-cbc',
  ivLength = 16,
): string {
  const cipher = createCipheriv(algorithm, key, randomBytes(ivLength));
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

/**
 * Decrypts the provided encrypted data using the specified decryption algorithm and key.
 * @param {string} encryptedData - The encrypted data as a hexadecimal string.
 * @param {string} key - The decryption key.
 * @param {string} [algorithm='aes-256-cbc'] - The decryption algorithm (default: AES-256-CBC).
 * @param {number} [ivLength=16] - The length of the initialization vector (default: 16 bytes).
 * @returns {string} The decrypted data.
 */
export function decrypt(
  encryptedData: string,
  key: string,
  algorithm = 'aes-256-cbc',
  ivLength = 16,
): string {
  const decipher = createDecipheriv(algorithm, key, randomBytes(ivLength));
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
