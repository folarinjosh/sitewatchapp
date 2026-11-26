const { checkWebsite } = require('../services/monitorService')
const Website = require('../models/website')
const Check = require('../models/check')



// @desc    Add a new website
// @route   POST /api/websites
// @access  Public
const addWebsite = async (req, res) => {
    try {
        const { name, url } = req.body

        // Check if both fields were provided
        if (!name || !url) {
            return res.status(400).json({
                message: 'Please provide a website name and URL'
            })
        }


        // Check if the website already exists
        const websiteExists = await Website.findOne({ url })

        if (websiteExists) {
            return res.status(400).json({
                message: 'This website has already been added'
            })
        }

        // Save the website to MongoDB
        const website = await Website.create({
    name,
    url
})

// Immediately check the newly added website
await checkWebsite(website)

// Get the updated website information
const updatedWebsite = await Website.findById(website._id)

res.status(201).json(updatedWebsite)

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}




// @desc    Add multiple websites at once
// @route   POST /api/websites/bulk
// @access  Public
const addBulkWebsites = async (req, res) => {
    try {
        const { websites } = req.body

        // Check if websites were provided
        if (!Array.isArray(websites) || websites.length === 0) {
            return res.status(400).json({
                message: 'Please provide a list of websites.'
            })
        }

        const results = []

        // Process each website
        for (const item of websites) {
            const { name, url } = item

            // Check required fields
            if (!name || !url) {
                results.push({
                    name: name || 'Unknown',
                    url: url || '',
                    status: 'failed',
                    message: 'Name and URL are required.'
                })
                continue
            }

            // Check for duplicate URLs
            const existingWebsite = await Website.findOne({ url })

            if (existingWebsite) {
                results.push({
                    name,
                    url,
                    status: 'failed',
                    message: 'Website already exists.'
                })
                continue
            }

            // Save website
            const website = await Website.create({
                name,
                url
            })

            // Immediately check the new website
            await checkWebsite(website)

            results.push({
                name,
                url,
                status: 'success',
                message: 'Website added successfully.'
            })
        }

        res.status(201).json({
            message: 'Bulk import completed.',
            results
        })

    } catch (error) {
        console.error('Bulk website error:', error.message)

        res.status(500).json({
            message: 'Failed to process bulk websites.'
        })
    }
}




// @desc    Get all websites
// @route   GET /api/websites
// @access  Public
const getWebsites = async (req, res) => {
    try {
        const websites = await Website.find().sort({ createdAt: -1 })

        res.status(200).json(websites)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}


// @desc    Delete a website
// @route   DELETE /api/websites/:id
// @access  Public
const deleteWebsite = async (req, res) => {
    try {
        const website = await Website.findById(req.params.id)

        if (!website) {
            return res.status(404).json({
                message: 'Website not found'
            })
        }

        // Delete all monitoring history for this website
        await Check.deleteMany({ website: website._id })

        //delete the website itself
        await website.deleteOne()

        res.status(200).json({
            message: 'Website and its monitoring history deleted successfully'
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

//getwebsitechecks
const getWebsiteChecks = async (req, res) => {
    try {
        const checks = await Check.find({
            website: req.params.id
        }).sort({ checkedAt: -1 })

        res.status(200).json(checks)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


module.exports = {
    addWebsite,
    addBulkWebsites,
    getWebsites,
    deleteWebsite,
    getWebsiteChecks
}
