const mongoose = require('mongoose');

const lineItemSchema = mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  name: { type: String, required: true },
  price: { type: Number, required: true },      // effective price (base + variant addition)
  baseItemPrice: { type: Number, default: 0 },  // original item base price
  variantName: { type: String, default: '' },   // selected variant name
  quantity: { type: Number, required: true, default: 1 },
  gst: { type: Number, default: 18 },
  discount: { type: Number, default: 0 },
  discountType: { type: String, enum: ['percent', 'absolute'], default: 'percent' },
  // Computed & stored for record-keeping
  base: Number,
  discountAmt: Number,
  gstAmt: Number,
  rowTotal: Number,
});

const customerSchema = mongoose.Schema({
  fullName: { type: String, required: true },
  phone: String,
  email: String,
  billingAddress: String,
});

const metaSchema = mongoose.Schema({
  invoiceNumber: { type: String, required: true },
  invoiceDate: { type: String, required: true },
  dueDate: String,
});

const invoiceSchema = mongoose.Schema(
  {
    customer: { type: customerSchema, required: true },
    meta: { type: metaSchema, required: true },
    lineItems: [lineItemSchema],
    subtotal: { type: Number, default: 0 },
    totalDiscount: { type: Number, default: 0 },
    totalGst: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
