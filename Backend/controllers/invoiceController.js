const Invoice = require('../models/Invoice');

// Math helper (mirrors frontend logic)
function calcRowTotals(row) {
  const base = (parseFloat(row.price) || 0) * (parseInt(row.quantity) || 0);
  const discountAmt = row.discountType === 'percent'
    ? base * ((parseFloat(row.discount) || 0) / 100)
    : (parseFloat(row.discount) || 0);
  const discounted = Math.max(0, base - discountAmt);
  const gstAmt = discounted * ((parseFloat(row.gst) || 0) / 100);
  const rowTotal = discounted + gstAmt;
  return { base, discountAmt, gstAmt, rowTotal };
}

// @desc    Create invoice
// @route   POST /api/invoices
const createInvoice = async (req, res) => {
  try {
    const { customer, meta, lineItems } = req.body;

    if (!customer?.fullName) {
      return res.status(400).json({ message: 'Customer full name is required' });
    }
    if (!meta?.invoiceNumber) {
      return res.status(400).json({ message: 'Invoice number is required' });
    }
    if (!lineItems || lineItems.length === 0) {
      return res.status(400).json({ message: 'At least one line item is required' });
    }

    // Compute totals server-side for integrity
    let subtotal = 0, totalDiscount = 0, totalGst = 0;
    const enrichedItems = lineItems.map((row) => {
      const { base, discountAmt, gstAmt, rowTotal } = calcRowTotals(row);
      subtotal += base;
      totalDiscount += discountAmt;
      totalGst += gstAmt;
      return { ...row, base, discountAmt, gstAmt, rowTotal };
    });

    const grandTotal = subtotal - totalDiscount + totalGst;

    const invoice = await Invoice.create({
      customer,
      meta,
      lineItems: enrichedItems,
      subtotal,
      totalDiscount,
      totalGst,
      grandTotal,
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all invoices
// @route   GET /api/invoices
const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 });
    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
const getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createInvoice, getInvoices, getInvoice };
