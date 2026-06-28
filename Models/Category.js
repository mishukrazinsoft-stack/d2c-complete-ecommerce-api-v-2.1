const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      maxlength: 50,
      unique: true,
      required: [true, "Please add category name"],
    },
    description: {
      type: String,
      required: false,
    },
    // status: {
    //     type: Boolean,
    //     default: true,
    // },
    image: {
      type: Buffer,
    },
    parentCategoryID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seller",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", CategorySchema);
