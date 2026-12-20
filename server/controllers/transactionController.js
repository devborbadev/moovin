const db = require("../config/database");

async function getTransactions(req, res) {
  try {
    const result = await db.query(
      "SELECT id, description, amount, type, category, transaction_date FROM transactions WHERE user_id = $1 ORDER BY transaction_date DESC, id DESC",
      [req.user.id]
    );

    res.json({ transactions: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar movimentações." });
  }
}

async function createTransaction(req, res) {
  try {
    const { description, amount, type, category, transaction_date } = req.body;

    if (!description?.trim() || amount === undefined || !type || !category?.trim() || !transaction_date) {
      return res.status(400).json({ error: "Preencha todos os campos." });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ error: "Informe um valor válido." });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ error: "Tipo de movimentação inválido." });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(transaction_date) || Number.isNaN(Date.parse(`${transaction_date}T00:00:00Z`))) {
      return res.status(400).json({ error: "Informe uma data válida." });
    }

    const result = await db.query(
      "INSERT INTO transactions (user_id, description, amount, type, category, transaction_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, description, amount, type, category, transaction_date",
      [req.user.id, description.trim(), Number(amount), type, category.trim(), transaction_date]
    );

    res.status(201).json({
      message: "Movimentação cadastrada com sucesso.",
      transaction: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao cadastrar movimentação." });
  }
}

async function deleteTransaction(req, res) {
  try {
    const result = await db.query(
      "DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Movimentação não encontrada." });
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao excluir movimentação." });
  }
}

module.exports = { getTransactions, createTransaction, deleteTransaction };
