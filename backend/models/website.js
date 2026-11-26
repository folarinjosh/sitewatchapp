
const mongoose = require('mongoose')

const websiteSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        url: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        status: {
            type: String,
            enum: ['unknown', 'online', 'offline'],
            default: 'unknown'
        },

        responseTime: {
            type: Number,
            default: null
        },

        lastChecked: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
)

module.exports = mongoose.model('Website', websiteSchema)
