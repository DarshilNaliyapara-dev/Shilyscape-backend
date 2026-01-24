import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream'; // Built-in Node.js module

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export const uploadOnCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'wallpaper-carousel',
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return resolve(null); // Resolve with null to match your error handling
        }
        
        // 2. Return the same structure as before
        resolve({
          url: result.secure_url,
          publicid: result.public_id // Note: Cloudinary uses public_id (with underscore)
        });
      }
    );

    // 3. Convert buffer to stream and pipe it to Cloudinary
    const readableStream = new Readable();
    readableStream.push(fileBuffer);
    readableStream.push(null); // Indicates end of stream
    readableStream.pipe(uploadStream);
  });
};