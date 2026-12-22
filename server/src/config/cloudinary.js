import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

let configured = false;

export function initCloudinary() {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  if (!cloudName || !apiKey || !apiSecret) {
    console.warn('[media] Cloudinary credentials not fully set; media uploads disabled until configured.');
    configured = false;
    return false;
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  configured = true;
  return true;
}

export function isCloudinaryReady() {
  return configured;
}

export { cloudinary };
