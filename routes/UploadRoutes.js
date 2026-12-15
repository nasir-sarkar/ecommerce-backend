import express from 'express'
import { verifyToken } from '../middleware/auth.js'
import upload from '../middleware/upload.js'
import { uploadSingle, uploadMultiple } from '../controllers/UploadController.js'

const router = express.Router()

router.post('/',          verifyToken, upload.single('image'),          uploadSingle)
router.post('/multiple',  verifyToken, upload.array('images', 3),       uploadMultiple)

export default router