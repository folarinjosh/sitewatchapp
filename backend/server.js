const startMonitoring = require('./services/monitorScheduler')

const dns = require('dns')
dns.setServers(['1.1.1.1', '8.8.8.8'])

const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
const connectDB = require('./config/db')
const websiteRoutes = require('./routes/websiteRoutes')

// Load environment variables
dotenv.config()

// Initialize Express
const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use('/api/websites', websiteRoutes)


// Test route
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to SiteWatch API'
    })
})

// Start server
const startServer = async () => {
    try {
        await connectDB()

        const PORT = process.env.PORT || 5000

        app.listen(PORT, () => {
            console.log(`SiteWatch server running on port ${PORT}`)
            startMonitoring()
        })
    } catch (error) {
        console.error(`Server startup failed: ${error.message}`)
        process.exit(1)
    }
}

startServer()
