const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const PORT = process.env.PORT || 4000;
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];

const app = express();
app.use(cors());
app.use(express.json());

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      const error = new Error('Only JPEG and PNG images are allowed.');
      error.code = 'INVALID_FILE_TYPE';
      return cb(error);
    }
    cb(null, true);
  },
}).single('image');

const images = [];

app.post('/upload', (req, res) => {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'File too large. Max size is 3MB.' });
        }
        return res.status(400).json({ error: 'Failed to upload image.' });
      }
      if (err.code === 'INVALID_FILE_TYPE') {
        return res.status(400).json({ error: err.message });
      }
      return res.status(400).json({ error: 'Failed to upload image.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required.' });
    }

    const { originalname, mimetype, buffer } = req.file;

    const newImage = {
      id: uuidv4(),
      filename: originalname,
      mimetype,
      data: buffer,
      createdAt: Date.now(),
    };

    images.push(newImage);

    return res.status(201).json({
      id: newImage.id,
      filename: newImage.filename,
      mimetype: newImage.mimetype,
    });
  });
});

app.get('/images', (_req, res) => {
  const payload = images.map((img) => ({
    id: img.id,
    filename: img.filename,
    mimetype: img.mimetype,
    data: img.data.toString('base64'),
  }));
  res.json(payload);
});

app.delete('/images/:id', (req, res) => {
  const { id } = req.params;
  const index = images.findIndex((img) => img.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Image not found.' });
  }

  images.splice(index, 1);
  return res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('Unexpected error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

