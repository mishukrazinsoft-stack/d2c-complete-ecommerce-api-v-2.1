const mongoose = require("mongoose");

const invoiceItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "ProductVariant" },
    name: String,
    sku: String,
    quantity: Number,
    price: Number,
    total: Number,
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [invoiceItemSchema], default: [] },
    itemsPrice: { type: Number, default: 0 },
    discountPrice: { type: Number, default: 0 },
    shippingPrice: { type: Number, default: 0 },
    taxPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
    currency: { type: String, default: "BDT" },
    billingAddress: mongoose.Schema.Types.Mixed,
    shippingAddress: mongoose.Schema.Types.Mixed,
    companyInfo: {
      name: String,
      email: String,
      phone: String,
      address: String,
      taxId: String,
    },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);
