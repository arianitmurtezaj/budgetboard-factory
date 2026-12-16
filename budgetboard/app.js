const transactions = loadTransactions();
const form = document.getElementById("entry-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const error = document.getElementById("error");
const currency = new Intl.NumberFormat("da-DK", {
  style: "currency",
  currency: "DKK"
});

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem("budgetboard"));
    if (!Array.isArray(saved)) return [];
    return saved.filter(entry =>
      entry && typeof entry.description === "string" &&
      Number.isFinite(entry.amount) && entry.amount > 0 &&
      (entry.type === "Income" || entry.type === "Expense")
    );
  } catch {
    return [];
  }
}

function saveTransactions() {
  try {
    localStorage.setItem("budgetboard", JSON.stringify(transactions));
    error.textContent = "";
  } catch {
    error.textContent = "Could not save transactions in this browser.";
  }
}

function updateSummary() {
  let income = 0;
  let expenses = 0;

  for (const entry of transactions) {
    const ore = Math.round(entry.amount * 100);
    if (entry.type === "Income") {
      income += ore;
    } else {
      expenses += ore;
    }
  }

  document.getElementById("income").textContent = currency.format(income / 100);
  document.getElementById("expenses").textContent = currency.format(expenses / 100);
  document.getElementById("balance").textContent = currency.format((income - expenses) / 100);
}

function showEntry(entry) {
  const item = document.createElement("li");
  const value = document.createElement("strong");
  const expense = entry.type === "Expense";

  item.textContent = entry.description;
  value.textContent = currency.format(expense ? -entry.amount : entry.amount);
  if (expense) value.className = "expense";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Delete";
  button.addEventListener("click", function () {
    const index = transactions.indexOf(entry);
    if (index === -1) return;
    transactions.splice(index, 1);
    saveTransactions();
    item.remove();
    updateSummary();
  });
  item.append(value, button);
  document.getElementById("entries").append(item);
}

transactions.forEach(showEntry);
updateSummary();

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = description.value.trim();
  if (!text) {
    error.textContent = "Enter a description.";
    description.focus();
    return;
  }

  if (!amount.validity.valid || !(amount.valueAsNumber > 0)) {
    error.textContent = "Enter a positive amount with up to two decimal places.";
    amount.focus();
    return;
  }

  const entry = {
    type: document.getElementById("type").value,
    description: text,
    amount: amount.valueAsNumber
  };
  transactions.push(entry);
  updateSummary();
  showEntry(entry);
  saveTransactions();
  form.reset();
});
