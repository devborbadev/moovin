const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const {
  getTransactions,
  createTransaction,
  deleteTransaction
} = require("../controllers/transactionController");

const router = express.Router();

router.use(authenticateToken);
router.get("/", getTransactions);
router.post("/", createTransaction);
router.delete("/:id", deleteTransaction);

module.exports = router;
