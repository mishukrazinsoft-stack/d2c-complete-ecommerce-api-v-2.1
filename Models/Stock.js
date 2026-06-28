const mongoose = require("mongoose");
const stockSchema = new mongoose.Schema(
    {
         inventoryID: {
            type: mongoose.Types.ObjectId,
            ref: 'Inventory'
        },

         quantity: { 
            type: Number, 
            min: 0,
            required: true, 
        },

        created_at: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Stock", stockSchema);