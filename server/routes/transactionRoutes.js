
const express = require("express");
const router = express.Router();

const Transaction = require("../models/Transaction");
const { protect } = require("../middleware/authMiddleware");

// Protect all transaction routes
router.use(protect);

// GET: Transaction summary
router.get("/summary", async (req, res, next) => {
    try {
        const summary = await Transaction.aggregate([
            { $match: { user: req.user._id } },
            {
                $group: {
                    _id: "$type",
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const totalIncome =
            summary.find(item => item._id === "income")?.total || 0;

        const totalExpenses =
            summary.find(item => item._id === "expense")?.total || 0;

        const categoryBreakdown = await Transaction.aggregate([
            {
                $match: {
                    user: req.user._id,
                    type: "expense"
                }
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            },
            { $sort: { total: -1 } }
        ]);

        res.status(200).json({
            totalIncome,
            totalExpenses,
            balance: totalIncome - totalExpenses,
            categoryBreakdown
        });
    } catch (error) {
        next(error);
    }
});

// GET: Monthly income and expense summary
router.get("/monthly", async (req, res, next) => {
    try {
        const monthlySummary = await Transaction.aggregate([
            { $match: { user: req.user._id } },
            {
                $group: {
                    _id: {
                        year: { $year: "$date" },
                        month: { $month: "$date" }
                    },
                    income: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "income"] },
                                "$amount",
                                0
                            ]
                        }
                    },
                    expenses: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "expense"] },
                                "$amount",
                                0
                            ]
                        }
                    }
                }
            },
            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }
        ]);

        const result = monthlySummary.map(item => ({
            month: `${item._id.year}-${String(item._id.month).padStart(2, "0")}`,
            income: item.income,
            expenses: item.expenses
        }));

        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
});

// GET: All transactions with filters
router.get("/", async (req, res, next) => {
    try {
        const { category, month } = req.query;

        const filter = {
            user: req.user._id
        };

        if (category) {
            filter.category = category;
        }

        if (month) {
            if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
                const error = new Error("Invalid month format. Use YYYY-MM");
                error.statusCode = 400;
                return next(error);
            }

            const [year, monthNumber] = month.split("-").map(Number);

            const startDate = new Date(Date.UTC(year, monthNumber - 1, 1));
            const endDate = new Date(Date.UTC(year, monthNumber, 1));

            filter.date = {
                $gte: startDate,
                $lt: endDate
            };
        }

        const transactions = await Transaction.find(filter).sort({
            date: -1
        });

        res.status(200).json(transactions);
    } catch (error) {
        next(error);
    }
});

// POST: Add a transaction
router.post("/", async (req, res, next) => {
    try {
        const transaction = new Transaction({
            ...req.body,
            user: req.user._id
        });

        const savedTransaction = await transaction.save();

        res.status(201).json(savedTransaction);
    } catch (error) {
        next(error);
    }
});

// DELETE: Delete a transaction
router.delete("/:id", async (req, res, next) => {
    try {
        const deletedTransaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!deletedTransaction) {
            const error = new Error("Transaction not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            message: "Transaction deleted successfully"
        });
    } catch (error) {
        next(error);
    }
});

// PUT: Update a transaction
router.put("/:id", async (req, res, next) => {
    try {
        const updatedTransaction = await Transaction.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTransaction) {
            const error = new Error("Transaction not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json(updatedTransaction);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
