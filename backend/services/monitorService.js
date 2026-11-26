
const axios = require('axios')
const Website = require('../models/Website')
const Check = require('../models/Check')

// Check one website
const checkWebsite = async (website) => {
    const startTime = Date.now()

    let status = 'offline'
    let responseTime = null
    let statusCode = null
    let errorMessage = null

    try {
        const response = await axios.get(website.url, {
            timeout: 10000,
            validateStatus: () => true
        })

        responseTime = Date.now() - startTime
        statusCode = response.status
        status = 'online'

    } catch (error) {
        responseTime = Date.now() - startTime
        errorMessage = error.message
    }

    // Update the website's latest status
    await Website.findByIdAndUpdate(website._id, {
        status,
        responseTime,
        lastChecked: new Date()
    })

    // Save this individual check as history
    await Check.create({
        website: website._id,
        status,
        responseTime,
        statusCode,
        errorMessage
    })

    console.log(
        `${website.name}: ${status.toUpperCase()} (${responseTime}ms)`
    )
}

// Check all registered websites
const runChecks = async () => {
    try {
        const websites = await Website.find()

        console.log(`Starting monitoring for ${websites.length} websites...`)

        for (const website of websites) {
            await checkWebsite(website)
        }

        console.log('Website monitoring cycle completed.')

    } catch (error) {
        console.error('Monitoring error:', error.message)
    }
}

module.exports = {
    checkWebsite,
    runChecks
}
