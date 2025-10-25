const express = require('express');
const router = express.Router();
const testimonialController = require('../controllers/testimonial.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.get('/', testimonialController.getApprovedTestimonials);
router.get('/featured', testimonialController.getFeaturedTestimonials);

router.use(authenticate);
router.post('/', testimonialController.createTestimonial);
router.get('/my', testimonialController.getMyTestimonials);

router.get('/admin/all', authorize('admin'), testimonialController.getAllTestimonials);
router.patch('/admin/:id/approve', authorize('admin'), testimonialController.approveTestimonial);
router.patch('/admin/:id/toggle-featured', authorize('admin'), testimonialController.toggleFeatured);
router.delete('/admin/:id', authorize('admin'), testimonialController.deleteTestimonial);

module.exports = router;
