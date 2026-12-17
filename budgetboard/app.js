const transactions = loadTransactions();
const form = document.getElementById("entry-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const error = document.getElementById("error");
const submitEntry = document.getElementById("submit-entry");
const cancelEdit = document.getElementById("cancel-edit");
let editing = null;

function resetForm() {
  editing = null;
  form.reset();
  submitEntry.textContent = "Add entry";
  cancelEdit.hidden = true;
  error.textContent = "";
}

cancelEdit.addEventListener("click", resetForm);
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

function saveTransactions(next) {
  try {
    localStorage.setItem("budgetboard", JSON.stringify(next));
    error.textContent = "";
    return true;
  } catch {
    error.textContent = "Could not save transactions in this browser.";
    return false;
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
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "edit";
  edit.textContent = "Edit";
  edit.addEventListener("click", function () {
    editing = entry;
    description.value = entry.description;
    amount.value = entry.amount;
    document.getElementById("type").value = entry.type;
    submitEntry.textContent = "Save changes";
    cancelEdit.hidden = false;
    error.textContent = "";
    description.focus();
  });
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Delete";
  button.addEventListener("click", function () {
    const index = transactions.indexOf(entry);
    if (index === -1) return;
    if (!saveTransactions(transactions.filter(record => record !== entry))) return;
    transactions.splice(index, 1);
    if (editing === entry) resetForm();
    item.remove();
    updateSummary();
  });
  item.append(value, edit, button);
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
    ...editing,
    type: document.getElementById("type").value,
    description: text,
    amount: amount.valueAsNumber
  };
  const index = editing ? transactions.indexOf(editing) : transactions.length;
  const next = transactions.slice();
  next[index] = entry;
  if (!saveTransactions(next)) return;
  transactions[index] = entry;
  document.getElementById("entries").replaceChildren();
  transactions.forEach(showEntry);
  updateSummary();
  resetForm();
});
