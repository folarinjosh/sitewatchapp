const express = require('express')
const router = express.Router()

const {
    addWebsite,
    addBulkWebsites,
    getWebsites,
    deleteWebsite,
    getWebsiteChecks
} = require('../controllers/websiteController')


//addwebsite
router.post('/', addWebsite)
//addbulkwebsites
router.post('/bulk', addBulkWebsites)
//getwebsite
router.get('/', getWebsites)
//deletewebsite
router.delete('/:id', deleteWebsite)
//getwebsitechecks
router.get('/:id/checks', getWebsiteChecks)



module.exports = router   
