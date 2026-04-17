const mongoose = require('mongoose');

const itemSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
    },
    price: {
      type: Number,
      required: [true, 'Please add a price'],
    },
    variants: [
      {
        name: String,
        priceAddition: Number // e.g. Extra large might add $2
      }
    ]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Item', itemSchema);
