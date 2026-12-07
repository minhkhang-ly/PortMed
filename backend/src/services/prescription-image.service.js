const { cloudinaryUrl } = require('../config/env');
const { v2: cloudinary } = require('cloudinary');
const { httpError } = require('../http');

function configureCloudinary() {
  if (!cloudinaryUrl) throw httpError(503, 'Chưa cấu hình Cloudinary.');
  let credentials;
  try {
    credentials = new URL(cloudinaryUrl);
  } catch {
    throw httpError(503, 'Cấu hình Cloudinary không hợp lệ.');
  }
  if (credentials.protocol !== 'cloudinary:' || !credentials.hostname ||
      !credentials.username || !credentials.password) {
    throw httpError(503, 'Cấu hình Cloudinary không hợp lệ.');
  }
  cloudinary.config({
    cloud_name: credentials.hostname,
    api_key: decodeURIComponent(credentials.username),
    api_secret: decodeURIComponent(credentials.password),
    secure: true,
  });
}

async function uploadImage(buffer, publicId) {
  configureCloudinary();
  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream({
      public_id: publicId,
      resource_type: 'image',
      type: 'authenticated',
      overwrite: false,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      timeout: 15000,
    }, (error, result) => {
      if (error || !result?.format) {
        reject(httpError(502, 'Lưu ảnh đơn thuốc thất bại.'));
      } else {
        resolve(`${publicId}.${result.format}`);
      }
    });
    upload.on('error', () => reject(httpError(502, 'Lưu ảnh đơn thuốc thất bại.')));
    upload.end(buffer);
  });
}

function removeImage(publicId) {
  configureCloudinary();
  return cloudinary.uploader.destroy(publicId, { resource_type: 'image', type: 'authenticated' });
}

function signedImageUrl(imageRef) {
  const asset = /^([a-f\d]{32})\.(jpe?g|png|webp)$/.exec(imageRef);
  if (!asset) throw httpError(404, 'Không tìm thấy ảnh đơn thuốc.');
  configureCloudinary();
  const expiresIn = 120;
  return {
    url: cloudinary.utils.private_download_url(asset[1], asset[2], {
      resource_type: 'image',
      type: 'authenticated',
      expires_at: Math.floor(Date.now() / 1000) + expiresIn,
    }),
    expiresIn,
  };
}

module.exports = { uploadImage, removeImage, signedImageUrl };
