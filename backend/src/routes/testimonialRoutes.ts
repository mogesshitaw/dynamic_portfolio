// backend/routes/testimonials.ts
import express from 'express'
import {
  getAllTestimonials,
  createTestimonial,
  deleteTestimonial
} from '../controllers/testimonialController.js'
import { authenticate, isAdmin } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.get('/', getAllTestimonials)

// Admin only routes
router.post('/', authenticate, isAdmin, createTestimonial)
router.delete('/:id', authenticate, isAdmin, deleteTestimonial)

export default router