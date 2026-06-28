const mongoose = require("mongoose");
const ItemSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            maxlength: 50,
            unique: true,
            required: [true, "Please add category name"],
        },
        description: {
            shortinfo:{
                type: String,
            },
            description: {
                type: String,
                
            },
        },
        status: {
            type: Boolean,
            default: true,
        },
        itemCategory: { 
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
        },
        // itemTags: { 
        //     type: Array, 
        //     default: [] 
        // },
        attributes: {
            type: Object,
            default: {}
        },
        created_at: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Item", ItemSchema);