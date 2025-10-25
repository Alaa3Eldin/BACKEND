const mongoose = require('mongoose');

const fqaSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: [true, 'Question is required'],
            trim: true,
        },
        answer: {
            type: String,
            required: [true, 'Answer is required'],
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true, 
        },
    },
    { timestamps: true }
);

const FQA = mongoose.model('FQA', fqaSchema);
module.exports = FQA;
