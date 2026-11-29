import multer from 'multer'

const storage = multer.memoryStorage()

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image uploads are allowed'))
    cb(null, true)
  },
})

const WORD_MIME_TYPES = new Set([
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

export const documentUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isImage = file.mimetype.startsWith('image/')
    const isPdf = file.mimetype === 'application/pdf'
    const isWord =
      WORD_MIME_TYPES.has(file.mimetype) || /\.(doc|docx)$/i.test(file.originalname || '')
    if (!isImage && !isPdf && !isWord) {
      return cb(new Error('Only image, Word, or PDF uploads are allowed'))
    }
    cb(null, true)
  },
})
