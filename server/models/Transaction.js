
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            minlength: [2, "Title must be at least 2 characters"]
        },
        amount: {
            type: Number,
            required: [true, "Amount is required"],
            min: [0.01, "Amount must be greater than zero"]
        },
        type: {
            type: String,
            enum: {
                values: ["income", "expense"],
                message: "Type must be income or expense"
            },
            required: [true, "Transaction type is required"]
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true
        },
        date: {
            type: Date,
            required: [true, "Date is required"],
            default: Date.now
        },
        note: {
            type: String,
            trim: true,
            maxlength: [200, "Note must be 200 characters or fewer"],
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Transaction", transactionSchema);
