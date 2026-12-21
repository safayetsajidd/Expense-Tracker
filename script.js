const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const filterInput = document.getElementById("filter");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expensesElement = document.getElementById("expenses");
const transactionList = document.getElementById("transaction-list");

// Format amounts in Bangladeshi Taka
function formatMoney(amount) {
  const formatted = new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);

  return `৳${formatted}`;
}

// Load saved transactions from the browser
function loadTransactions() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("expenseTrackerTransactions")
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let transactions = loadTransactions();

// Save transactions in the browser
function saveTransactions() {
  localStorage.setItem(
    "expenseTrackerTransactions",
    JSON.stringify(transactions)
  );
}

// Update the balance and summary cards
function updateSummary() {
  const income = transactions
    .filter(transaction => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const expenses = transactions
    .filter(transaction => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const balance = income - expenses;

  balanceElement.textContent = formatMoney(balance);
  incomeElement.textContent = formatMoney(income);
  expensesElement.textContent = formatMoney(expenses);
}

// Display transactions
function displayTransactions() {
  const filter = filterInput.value;

  const filteredTransactions = transactions
    .filter(transaction => {
      return filter === "all" || transaction.type === filter;
    })
    .sort((a, b) => b.id - a.id);

  transactionList.replaceChildren();

  if (filteredTransactions.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = transactions.length === 0
      ? "No transactions yet. Add one above!"
      : "No transactions found for this filter.";

    transactionList.appendChild(message);
    return;
  }

  filteredTransactions.forEach(transaction => {
    const item = document.createElement("div");
    item.className = "transaction";

    const info = document.createElement("div");
    info.className = "transaction-info";

    const title = document.createElement("h3");
    title.textContent = transaction.description;

    const details = document.createElement("p");
    details.textContent =
      `${transaction.category} • ${transaction.date}`;

    info.append(title, details);

    const actions = document.createElement("div");
    actions.className = "transaction-actions";

    const amount = document.createElement("span");
    amount.className = `transaction-amount ${transaction.type}`;

    const sign = transaction.type === "income" ? "+" : "-";
    amount.textContent = `${sign}${formatMoney(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.setAttribute(
      "aria-label",
      `Delete ${transaction.description}`
    );

    deleteButton.addEventListener("click", () => {
      deleteTransaction(transaction.id);
    });

    actions.append(amount, deleteButton);
    item.append(info, actions);
    transactionList.appendChild(item);
  });
}

// Add a new transaction
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid description and amount.");
    return;
  }

  const transaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: type,
    category: category,
    date: new Date().toLocaleDateString("en-BD")
  };

  transactions.push(transaction);

  saveTransactions();
  updateSummary();
  displayTransactions();

  form.reset();
  descriptionInput.focus();
});

// Delete a transaction
function deleteTransaction(id) {
  const confirmed = confirm("Are you sure you want to delete this transaction?");

  if (!confirmed) return;

  transactions = transactions.filter(
    transaction => transaction.id !== id
  );

  saveTransactions();
  updateSummary();
  displayTransactions();
}

// Filter transactions
filterInput.addEventListener("change", displayTransactions);

// Show saved data when the website opens
updateSummary();
displayTransactions();