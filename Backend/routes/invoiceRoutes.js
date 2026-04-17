const express = require('express');
const router = express.Router();
const { createInvoice, getInvoices, getInvoice } = require('../controllers/invoiceController');

router.route('/').get(getInvoices).post(createInvoice);
router.route('/:id').get(getInvoice);

module.exports = router;
