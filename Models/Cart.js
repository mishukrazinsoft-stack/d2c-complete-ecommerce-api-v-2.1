const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "ProductVariant" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "Seller" },
    sku: String,
    name: String,
    image: String,
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    items: { type: [cartItemSchema], default: [] },
    couponCode: { type: String, trim: true, uppercase: true },
    itemsPrice: { type: Number, default: 0, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    shippingPrice: { type: Number, default: 0, min: 0 },
    taxPrice: { type: Number, default: 0, min: 0 },
    totalPrice: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

cartSchema.methods.recalculate = function () {
  this.items.forEach((item) => {
    item.total = Number(item.price || 0) * Number(item.quantity || 0);
  });
  this.itemsPrice = this.items.reduce((sum, item) => sum + Number(item.total || 0), 0);
  this.totalPrice = Math.max(
    Number(this.itemsPrice || 0) + Number(this.shippingPrice || 0) + Number(this.taxPrice || 0) - Number(this.discountPrice || 0),
    0
  );
  return this;
};

cartSchema.pre("save", function (next) {
  this.recalculate();
  next();
});

module.exports = mongoose.model("Cart", cartSchema);
