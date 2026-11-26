

const cron = require('node-cron')
const { runChecks } = require('./monitorService')

let isMonitoring = false

const runMonitoringCycle = async () => {
    // Prevent a new cycle from starting if the previous one is still running
    if (isMonitoring) {
        console.log('Previous monitoring cycle is still running. Skipping...')
        return
    }

    isMonitoring = true

    try {
        await runChecks()
    } finally {
        isMonitoring = false
    }
}

const startMonitoring = () => {
    console.log('SiteWatch monitoring scheduler started.')

    // Run immediately when the backend starts
    runMonitoringCycle()

    // Repeat every 40 seconds
    setInterval(() => {
    console.log('Running scheduled website checks...')
    runMonitoringCycle()
}, 60000)
}

module.exports = startMonitoring

