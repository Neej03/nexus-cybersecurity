// Web Crypto API helpers for File Hashing and AES Encryption/Decryption

/**
 * Computes a cryptographic hash of a file's content
 */
export async function hashFile(file: File, algorithm: 'SHA-256' | 'SHA-512'): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest(algorithm, arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a random AES-256 key as a hex string
 */
export function generateAESKey(): string {
  const bytes = new Uint8Array(32); // 256 bits
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Encrypts an ArrayBuffer using AES-256-GCM with the provided key hex string
 */
export async function encryptData(
  dataBuffer: ArrayBuffer,
  keyHex: string
): Promise<{ encryptedBuffer: ArrayBuffer; ivHex: string }> {
  // Convert keyHex to CryptoKey
  const keyBytes = new Uint8Array(keyHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  );

  // Generate a random IV (Initialization Vector)
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96 bits standard for GCM

  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    cryptoKey,
    dataBuffer
  );

  const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');

  return {
    encryptedBuffer,
    ivHex
  };
}

/**
 * Decrypts an ArrayBuffer using AES-256-GCM
 */
export async function decryptData(
  encryptedBuffer: ArrayBuffer,
  keyHex: string,
  ivHex: string
): Promise<ArrayBuffer> {
  // Convert keyHex and ivHex
  const keyBytes = new Uint8Array(keyHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
  const ivBytes = new Uint8Array(ivHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  );

  return await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: ivBytes
    },
    cryptoKey,
    encryptedBuffer
  );
}

/**
 * Pack the encrypted data and metadata into a downloadable file format
 */
export function createEncryptedFilePayload(
  encryptedBuffer: ArrayBuffer,
  fileName: string,
  ivHex: string,
  hashHex: string,
  algorithm: string
): Blob {
  // We can construct a simple JSON text payload or a binary payload
  // A JSON payload wrapping base64 data is easy and clean
  const uint8 = new Uint8Array(encryptedBuffer);
  let binary = '';
  for (let i = 0; i < uint8.length; i++) {
    binary += String.fromCharCode(uint8[i]);
  }
  const base64Data = btoa(binary);

  const meta = {
    fileName,
    ivHex,
    hashHex,
    algorithm,
    data: base64Data
  };

  return new Blob([JSON.stringify(meta, null, 2)], { type: 'application/json' });
}

/**
 * Unpacks the custom encrypted JSON payload
 */
export function unpackEncryptedFilePayload(jsonString: string): {
  fileName: string;
  ivHex: string;
  hashHex: string;
  algorithm: string;
  encryptedBuffer: ArrayBuffer;
} {
  const meta = JSON.parse(jsonString);
  const binaryString = atob(meta.data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  return {
    fileName: meta.fileName,
    ivHex: meta.ivHex,
    hashHex: meta.hashHex,
    algorithm: meta.algorithm,
    encryptedBuffer: bytes.buffer
  };
}
