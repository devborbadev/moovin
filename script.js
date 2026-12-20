const API_URL = "http://localhost:3000/api";
const token = localStorage.getItem("moovinToken");

if (!token) {
  window.location.replace("login.html");
}

const form = document.querySelector("#transaction-form");
const list = document.querySelector("#transaction-list");
const balanceElement = document.querySelector("#balance");
const incomeElement = document.querySelector("#income");
const expenseElement = document.querySelector("#expense");
const dateInput = document.querySelector("#date");
const filterButtons = document.querySelectorAll(".filter");
const transactionMessage = document.querySelector("#transaction-message");
const submitButton = document.querySelector("#submit-transaction");
const logoutButton = document.querySelector("#logout-button");
const userNameElement = document.querySelector("#user-name");
const currentDateElement = document.querySelector("#current-date");

let transactions = [];
let currentFilter = "all";

const money = (value) =>
  Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const formatDate = (date) =>
  new Date(`${String(date).slice(0, 10)}T12:00:00`).toLocaleDateString("pt-BR");
const today = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
};

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = response.status === 204 ? {} : await response.json();

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("moovinToken");
    localStorage.removeItem("moovinUser");
    window.location.replace("login.html");
    throw new Error("Sua sessão expirou. Entre novamente.");
  }

  if (!response.ok) {
    throw new Error(data.error || "Não foi possível concluir a operação.");
  }

  return data;
}

function updateSummary() {
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);
  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  balanceElement.textContent = money(income - expense);
  incomeElement.textContent = money(income);
  expenseElement.textContent = money(expense);
}

function render() {
  list.replaceChildren();

  const filtered = transactions
    .filter((item) => currentFilter === "all" || item.type === currentFilter)
    .sort((a, b) =>
      String(b.transaction_date).localeCompare(String(a.transaction_date)),
    );

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const symbol = document.createElement("span");
    symbol.textContent = "○";
    const message = document.createElement("p");
    message.textContent = "Ainda não tem nada por aqui.";
    const hint = document.createElement("small");
    hint.textContent = "Suas movimentações aparecerão neste espaço.";
    empty.append(symbol, message, hint);
    list.append(empty);
  } else {
    filtered.forEach((item) => {
      const row = document.createElement("div");
      row.className = "transaction";

      const info = document.createElement("div");
      info.className = "transaction-info";
      const description = document.createElement("strong");
      description.textContent = item.description;
      const details = document.createElement("small");
      details.textContent = `${item.category} · ${formatDate(item.transaction_date)}`;
      info.append(description, details);

      const side = document.createElement("div");
      side.className = "transaction-side";
      const amount = document.createElement("strong");
      amount.className = item.type === "income" ? "positive" : "negative";
      amount.textContent = `${item.type === "income" ? "+" : "−"} ${money(item.amount)}`;

      const remove = document.createElement("button");
      remove.className = "delete";
      remove.type = "button";
      remove.textContent = "Excluir";
      remove.addEventListener("click", () => deleteTransaction(item.id));

      side.append(amount, remove);
      row.append(info, side);
      list.append(row);
    });
  }

  updateSummary();
}

async function loadProfile() {
  const data = await apiRequest("/auth/me");
  userNameElement.textContent = data.user.name;
  document.querySelector("#welcome-message").innerHTML =
    `Olá, ${data.user.name.split(" ")[0]}!<br>Acompanhe suas movimentações em um só lugar.`;
}

async function loadTransactions() {
  const data = await apiRequest("/transactions");
  transactions = data.transactions;
  render();
}

async function deleteTransaction(id) {
  try {
    await apiRequest(`/transactions/${id}`, { method: "DELETE" });
    transactions = transactions.filter(
      (item) => String(item.id) !== String(id),
    );
    render();
    transactionMessage.textContent = "Movimentação excluída.";
    transactionMessage.style.color = "#2d6a4f";
  } catch (error) {
    transactionMessage.textContent = error.message;
    transactionMessage.style.color = "#d9534f";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const description = document.querySelector("#description").value.trim();
  const amount = Number(document.querySelector("#amount").value);
  const type = document.querySelector("#type").value;
  const category = document.querySelector("#category").value;
  const transaction_date = dateInput.value;

  if (
    !description ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !transaction_date
  ) {
    return;
  }

  submitButton.disabled = true;
  transactionMessage.textContent = "Salvando movimentação...";
  transactionMessage.style.color = "#6b7e75";

  try {
    const data = await apiRequest("/transactions", {
      method: "POST",
      body: JSON.stringify({
        description,
        amount,
        type,
        category,
        transaction_date,
      }),
    });

    transactions.push(data.transaction);
    form.reset();
    dateInput.value = today();
    render();
    transactionMessage.textContent = "Movimentação registrada com sucesso.";
    transactionMessage.style.color = "#2d6a4f";
  } catch (error) {
    transactionMessage.textContent = error.message;
    transactionMessage.style.color = "#d9534f";
  } finally {
    submitButton.disabled = false;
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) =>
      item.classList.toggle("active", item === button),
    );
    render();
  });
});

logoutButton.addEventListener("click", () => {
  localStorage.removeItem("moovinToken");
  localStorage.removeItem("moovinUser");
  window.location.replace("login.html");
});

currentDateElement.textContent = new Date().toLocaleDateString("pt-BR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});
dateInput.value = today();

Promise.all([loadProfile(), loadTransactions()]).catch((error) => {
  transactionMessage.textContent = error.message;
  transactionMessage.style.color = "#d9534f";
});
