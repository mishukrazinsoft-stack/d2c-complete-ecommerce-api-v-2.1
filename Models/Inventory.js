const mongoose = require("mongoose");
const InventorySchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      // minlength: 8,
      // maxlength: 8
    },
    // name: {
    //     type: String,
    //     required: false,
    // },

    // inventoryPrice: {
    //     type: Number,
    //     required: false,
    //     min: 0
    // },
    attributes: {
      type: Object,
      default: {},
    },
    itemId: {
      type: mongoose.Types.ObjectId,
      ref: "Item",
    },
    // created_at: {
    //     type: Date,
    //     default: Date.now,
    // },
  },
  { timestamps: true }
);

// /
// InventorySchema.index(
//   { name: 1, category: 1, price: 1, ratingsAverage: -1 },
//   { unique: true }
// );
//
//InventorySchema.index({ slug: 1 });

// // Virtual populate
// InventorySchema.virtual('reviews', {
//   ref: 'Review',
//   foreignField: 'product',
//   localField: '_id'
// });

// DOCUMENT MIDDLEWARE: runs before .save() and .create() !.update()
// InventorySchema.pre('save', function (next) {
//   this.slug = slugify(this.name, { lower: true });
//   next();
// });

module.exports = mongoose.model("Inventory", InventorySchema);
