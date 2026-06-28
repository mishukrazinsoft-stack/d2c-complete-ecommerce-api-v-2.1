const mongoose = require("mongoose");
// or shop
const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      maxlength: 50,
      unique: true,
      required: [true, "Please add brand name"],
    },
    description: {
      type: String,
      required: false,
    },
    status: {
      type: Boolean,
      default: true,
    },
    image: {
      type: Buffer,
      required: false,
    },
    address: {
      type: String,
      required: false,
    },
    area: {
      type: String,
      required: false,
    },

    // bCategory: [
    //   {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "Category",
    //     required: false,
    //   },
    // ],
    seller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seller",
      required: true,
    },
    // BrandCreated: {
    //   type: Date,
    //   default: Date.now,
    // },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Brand", brandSchema);
