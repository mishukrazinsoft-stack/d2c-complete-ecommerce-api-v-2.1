const mongoose = require("mongoose");

const attributeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productVariantSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "Seller" },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    barcode: { type: String, trim: true },
    name: { type: String, trim: true },
    attributes: { type: [attributeSchema], default: [] },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    reservedStock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    images: { type: [String], default: [] },
    weight: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ["active", "inactive", "out_of_stock"], default: "active" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productVariantSchema.virtual("availableStock").get(function () {
  return Math.max(Number(this.stock || 0) - Number(this.reservedStock || 0), 0);
});

productVariantSchema.pre("save", function (next) {
  if (this.discountPrice && this.discountPrice > this.price) {
    return next(new Error("Discount price cannot be greater than price"));
  }
  if (this.stock <= 0) this.status = "out_of_stock";
  if (this.stock > 0 && this.status === "out_of_stock") this.status = "active";
  next();
});

module.exports = mongoose.model("ProductVariant", productVariantSchema);
