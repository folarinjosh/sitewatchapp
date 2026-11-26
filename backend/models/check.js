
const mongoose = require('mongoose')

const checkSchema = mongoose.Schema(
    {
        website: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Website',
            required: true
        },

        status: {
            type: String,
            enum: ['online', 'offline'],
            required: true
        },

        responseTime: {
            type: Number,
            default: null
        },

        statusCode: {
            type: Number,
            default: null
        },

        errorMessage: {
            type: String,
            default: null
        },

        checkedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('Check', checkSchema)
