const mongoose = require("mongoose");
const slugify = require("slugify");

const ProductSchema = new mongoose.Schema(
  {
    puui: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "A product must have a name"],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    details: {
      shortinfo: String,
      description: String,
    },
    pCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    items: [
      {
        itemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Item",
        },
        quantity: {
          type: Number,
          min: 0,
          default: 1,
        },
      },
    ],
    attributes: {
      type: Object,
      default: {},
    },
    productTags: {
      type: [String],
      default: [],
    },
    discountPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator(value) {
          return value >= (this.discountPrice || 0);
        },
        message: "Price must be greater than or equal to discount price",
      },
    },
    status: {
      type: String,
      enum: [
        "available",
        "pipeline",
        "not available",
        "out of stock",
        "discontinued",
        "in stock",
        "preorder",
        "coming soon",
      ],
      default: "available",
    },
    image: {
      featureImage: String,
      productGallery: {
        type: [String],
        default: [],
      },
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    seller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seller",
    },
    brand_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
    },
    isOutOfStock: {
      type: Boolean,
      default: false,
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, "Rating must be above 1.0"],
      max: [5, "Rating must be below 5.0"],
      set: (val) => Math.round(val * 10) / 10,
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

ProductSchema.pre("save", function (next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

ProductSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate();
  if (update && update.name) {
    update.slug = slugify(update.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model("Product", ProductSchema);
