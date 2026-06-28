const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "ProductVariant" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "Seller" },
    sku: String,
    name: String,
    image: String,
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const addressSchema = new mongoose.Schema(
  {
    fullName: String,
    phone: String,
    email: String,
    addressLine1: String,
    addressLine2: String,
    address: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
    location: {
      lat: Number,
      lng: Number,
      address: String,
      area: String,
      zone: String,
      name: String,
      vicinity: String,
      googleAddressId: String,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    orderItems: {
      type: [orderItemSchema],
      required: true,
      validate: [(items) => items.length > 0, "Order must have at least one item"],
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "Seller" },
    shippingAddress: addressSchema,
    billingAddress: addressSchema,
    shippingMethod: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "ShippingMethod" },
      name: String,
      code: String,
      estimatedDays: String,
    },
    paymentMethod: { type: String, required: true },
    paymentDetails: {
      id: String,
      status: String,
      provider: String,
      update_time: String,
      email_address: String,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "authorized", "paid", "failed", "cancelled", "refunded", "partially_refunded"],
      default: "pending",
      index: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "packed",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "return_requested",
        "returned",
        "refunded",
        "failed",
      ],
      default: "pending",
      index: true,
    },
    couponCode: { type: String, trim: true, uppercase: true },
    itemsPrice: { type: Number, default: 0, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    shippingPrice: { type: Number, default: 0, min: 0 },
    taxPrice: { type: Number, default: 0, min: 0 },
    totalPrice: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "BDT" },
    trackingNumber: String,
    courierName: String,
    expectedDeliveryDate: Date,
    accepted: { type: Boolean, default: false },
    deliveryStatus: { type: Boolean, default: false },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
    cancellation: {
      reason: String,
      cancelledByRole: String,
      cancelledBy: { type: mongoose.Schema.Types.ObjectId },
      cancelledAt: Date,
    },
    notes: String,
  },
  { timestamps: true }
);

orderSchema.pre("validate", function (next) {
  this.orderItems.forEach((item) => {
    item.total = Number(item.price || 0) * Number(item.quantity || 0);
  });
  this.itemsPrice = this.orderItems.reduce((sum, item) => sum + Number(item.total || 0), 0);
  this.totalPrice = Math.max(
    Number(this.itemsPrice || 0) + Number(this.shippingPrice || 0) + Number(this.taxPrice || 0) - Number(this.discountPrice || 0),
    0
  );

  if (!this.orderNumber) {
    this.orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  if (this.isPaid && !this.paidAt) this.paidAt = new Date();
  if (this.isDelivered && !this.deliveredAt) this.deliveredAt = new Date();
  if (this.isDelivered) this.status = "delivered";
  if (this.isPaid) this.paymentStatus = "paid";
  next();
});

module.exports = mongoose.model("Order", orderSchema);
