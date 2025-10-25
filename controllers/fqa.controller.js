const FQA = require('../models/fqa.model');
exports.getActiveFAQs = async (req, res) => {
    try {
        const faqs = await FQA.find({ isActive: true }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: faqs.length, faqs });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};


// Get all FAQs (admin)
exports.getAllFAQs = async (req, res) => {
    try {
        const faqs = await FQA.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: faqs.length, faqs });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};


// Create new FAQ
exports.createFAQ = async (req, res) => {
    try {
        const { question, answer } = req.body;
        if (!question || !answer) {
            return res.status(400).json({ success: false, message: 'Question and answer are required' });
        }

        const faq = await FQA.create({ question, answer });
        res.status(201).json({ success: true, message: 'FAQ created successfully', faq });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};


// Update FAQ
exports.updateFAQ = async (req, res) => {
    try {
        const { id } = req.params;
        const faq = await FQA.findByIdAndUpdate(id, req.body, { new: true });

        if (!faq) {
            return res.status(404).json({ success: false, message: 'FAQ not found' });
        }

        res.status(200).json({ success: true, message: 'FAQ updated successfully', faq });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};


// Delete FAQ (hard delete)
exports.deleteFAQ = async (req, res) => {
    try {
        const { id } = req.params;
        const faq = await FQA.findByIdAndDelete(id);

        if (!faq) {
            return res.status(404).json({ success: false, message: 'FAQ not found' });
        }

        res.status(200).json({ success: true, message: 'FAQ deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};


// Toggle FAQ active status
exports.toggleFAQStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const faq = await FQA.findById(id);

        if (!faq) {
            return res.status(404).json({ success: false, message: 'FAQ not found' });
        }

        faq.isActive = !faq.isActive;
        await faq.save();

        res.status(200).json({
            success: true,
            message: `FAQ is now ${faq.isActive ? 'active' : 'inactive'}`,
            faq,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};
