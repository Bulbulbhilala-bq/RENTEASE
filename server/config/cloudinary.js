import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
const imageOnly = (r, f, cb) => f.mimetype.startsWith('image/') ? cb(null, true) : cb(Object.assign(new Error('Only images allowed'), { status: 400 }));
export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5e6, files: 5 }, fileFilter: imageOnly });
export const uploadImages = (files = []) => Promise.all(files.map(f => new Promise((ok, no) =>
  cloudinary.uploader.upload_stream({ folder: 'rentease' }, (e, r) => e ? no(e) : ok(r.secure_url)).end(f.buffer))));
