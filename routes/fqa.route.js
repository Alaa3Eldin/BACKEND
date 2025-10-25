const express = require('express');
const router = express.Router();
const {
    getActiveFAQs,
    getAllFAQs,
    createFAQ,
    updateFAQ,
    deleteFAQ,
    toggleFAQStatus,
} = require('../controllers/fqa.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

// Public
router.get('/', getActiveFAQs);

// Admin
router.use(authenticate, authorize('admin'));
router.get('/all', getAllFAQs);
router.post('/', createFAQ);
router.put('/:id', updateFAQ);
router.delete('/:id', deleteFAQ);
router.patch('/:id/toggle', toggleFAQStatus);

module.exports = router;
