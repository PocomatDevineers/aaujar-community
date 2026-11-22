import cloudinary from "../../utils/cloudinary.js";

export async function uploadImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ status: false, message: "Choose an image to upload." });
  }
  if (!cloudinary.config().cloud_name) {
    return res.status(503).json({ status: false, message: "Image uploads are not configured." });
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "aaujar", resource_type: "image", unique_filename: true, overwrite: false },
      (error, uploadResult) => error ? reject(error) : resolve(uploadResult),
    );
    stream.end(req.file.buffer);
  });

  res.json({ status: true, data: { url: result.secure_url, publicId: result.public_id } });
}
