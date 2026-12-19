
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from "./services/api";
import { useAuth } from "./context/AuthContext";
import "./App.css";

const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Education",
  "Other",
];
const INCOME_CATEGORIES = ["Salary", "Freelance", "Gift", "Other"];
const ALL_CATEGORIES = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];

const CATEGORY_COLORS = {
  Food: "#e07a3f",
  Transport: "#3f8fe0",
  Shopping: "#b455c9",
  Bills: "#d1a21f",
  Health: "#2fa57e",
  Entertainment: "#e0527f",
  Education: "#5865e0",
  Other: "#8a94a6",
  Salary: "#12806f",
  Freelance: "#2f9fb5",
  Gift: "#c0699a",
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const money = (value) => inr.format(value || 0);

const toMonthKey = (date) => new Date(date).toISOString().slice(0, 7);
const toInputDate = (date) => new Date(date).toISOString().slice(0, 10);
const todayInput = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const monthLabel = (key) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const shortMonth = (key) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    timeZone: "UTC",
  });

const lastSixMonthKeys = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - i), 1));
    return d.toISOString().slice(0, 7);
  });
};

const emptyForm = () => ({
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: todayInput(),
  note: "",
});

function TransactionModal({ initial, onClose, onSave }) {
  const isEdit = Boolean(initial?._id);
  const [form, setForm] = useState(
    isEdit
      ? {
          title: initial.title,
          amount: String(initial.amount),
          type: initial.type,
          category: initial.category,
          date: toInputDate(initial.date),
          note: initial.note || "",
        }
      : emptyForm()
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const categories = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const switchType = (type) => {
    const list = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

    setForm((prev) => ({
      ...prev,
      type,
      category: list.includes(prev.category) ? prev.category : list[0],
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = "Enter a title.";
    if (!(Number(form.amount) > 0)) next.amount = "Enter an amount greater than 0.";
    if (!form.category) next.category = "Choose a category.";
    if (!form.date) next.date = "Pick a date.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setSubmitError("");
    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        note: form.note.trim(),
        amount: Number(form.amount),
      });
    } catch (err) {
      setSubmitError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={handleSubmit} noValidate role="dialog" aria-modal="true">
        <h2>{isEdit ? "Edit transaction" : "Add transaction"}</h2>

        <div className="segmented" role="group" aria-label="Transaction type">
          {["expense", "income"].map((t) => (
            <button
              key={t}
              type="button"
              className={form.type === t ? "is-active" : ""}
              aria-pressed={form.type === t}
              onClick={() => switchType(t)}
            >
              {t === "expense" ? "Expense" : "Income"}
            </button>
          ))}
        </div>

        <label className="field">
          <span>Title</span>
          <input
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder={form.type === "income" ? "Monthly salary" : "Lunch at the canteen"}
            autoFocus
          />
          {errors.title && <small className="field-error">{errors.title}</small>}
        </label>

        <div className="field-row">
          <label className="field">
            <span>Amount (₹)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              placeholder="0"
            />
            {errors.amount && <small className="field-error">{errors.amount}</small>}
          </label>
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
            />
            {errors.date && <small className="field-error">{errors.date}</small>}
          </label>
        </div>

        <label className="field">
          <span>Category</span>
          <select value={form.category} onChange={(e) => update("category", e.target.value)}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          {errors.category && <small className="field-error">{errors.category}</small>}
        </label>

        <label className="field">
          <span>Note (optional)</span>
          <textarea
            rows="2"
            value={form.note}
            onChange={(e) => update("note", e.target.value)}
          />
        </label>

        {submitError && <p className="banner banner-error">{submitError}</p>}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add transaction"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const { user, logout } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [month, setMonth] = useState("all");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2600);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setTransactions(await getTransactions());
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const monthOptions = useMemo(() => {
    const keys = new Set(transactions.map((t) => toMonthKey(t.date)));
    keys.add(new Date().toISOString().slice(0, 7));
    return [...keys].sort().reverse();
  }, [transactions]);

  const inMonth = useMemo(
    () => (month === "all" ? transactions : transactions.filter((t) => toMonthKey(t.date) === month)),
    [transactions, month]
  );

  const totals = useMemo(() => {
    const income = inMonth.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = inMonth.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [inMonth]);

  const breakdown = useMemo(() => {
    const map = {};
    inMonth
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [inMonth]);

  const monthly = useMemo(() => {
    const keys = lastSixMonthKeys();
    const base = Object.fromEntries(keys.map((k) => [k, { month: shortMonth(k), Income: 0, Spent: 0 }]));
    transactions.forEach((t) => {
      const row = base[toMonthKey(t.date)];
      if (!row) return;
      if (t.type === "income") row.Income += t.amount;
      else row.Spent += t.amount;
    });
    return keys.map((k) => base[k]);
  }, [transactions]);

  const visible = useMemo(
    () =>
      inMonth
        .filter((t) => category === "all" || t.category === category)
        .filter((t) => type === "all" || t.type === type)
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [inMonth, category, type]
  );

  const handleSave = async (payload) => {
    if (modal?._id) {
      await updateTransaction(modal._id, payload);
      showToast("Changes saved");
    } else {
      await createTransaction(payload);
      showToast("Transaction added");
    }
    setModal(null);
    await load();
  };

  const handleDelete = async (t) => {
    if (!window.confirm(`Delete "${t.title}"? This cannot be undone.`)) return;
    try {
      await deleteTransaction(t._id);
      showToast("Transaction deleted");
      await load();
    } catch (err) {
      showToast(err.message);
    }
  };

  const periodLabel = month === "all" ? "All time" : monthLabel(month);
  const maxBreakdown = breakdown[0]?.value || 1;

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <h1>SpendWise</h1>
          <p>Track what comes in and what goes out.</p>
        </div>
        <div className="topbar-actions">
          <select
            className="select"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Month"
          >
            <option value="all">All time</option>
            {monthOptions.map((k) => (
              <option key={k} value={k}>
                {monthLabel(k)}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setModal({})}>
            Add transaction
          </button>
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">
              {(user?.name || "?").trim().charAt(0).toUpperCase()}
            </span>
            <span className="user-name">{user?.name}</span>
            <button className="link-btn" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      {loadError && (
        <div className="banner banner-error">
          <span>{loadError}</span>
          <button className="link-btn" onClick={load}>
            Try again
          </button>
        </div>
      )}

      <section className="hero">
        <div className="hero-balance">
          <p className="muted">Balance · {periodLabel}</p>
          <p className={`balance ${totals.balance < 0 ? "is-negative" : ""}`}>
            {money(totals.balance)}
          </p>
          <dl className="ledger">
            <div>
              <dt>Income</dt>
              <dd className="pos">{money(totals.income)}</dd>
            </div>
            <div>
              <dt>Spent</dt>
              <dd className="neg">{money(totals.expense)}</dd>
            </div>
          </dl>
        </div>

        <div className="hero-chart">
          <h2>Last six months</h2>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} barGap={4} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-2)" }}
                  formatter={(v) => money(v)}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: 10,
                    color: "var(--ink)",
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="Income" fill="var(--income)" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="Spent" fill="var(--expense)" radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--income)" }} /> Income</span>
            <span><i style={{ background: "var(--expense)" }} /> Spent</span>
          </div>
        </div>
      </section>

      <div className="lower">
        <section className="panel">
          <h2>Where it went</h2>
          {breakdown.length === 0 ? (
            <p className="empty-small">No spending in this period yet.</p>
          ) : (
            <ul className="breakdown">
              {breakdown.map((row) => (
                <li key={row.name}>
                  <div className="breakdown-head">
                    <span>{row.name}</span>
                    <span className="num">{money(row.value)}</span>
                  </div>
                  <div className="track">
                    <div
                      className="fill"
                      style={{
                        width: `${(row.value / maxBreakdown) * 100}%`,
                        background: CATEGORY_COLORS[row.name] || "var(--accent)",
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Transactions</h2>
            <div className="filters">
              <div className="segmented small" role="group" aria-label="Filter by type">
                {[
                  ["all", "All"],
                  ["expense", "Expenses"],
                  ["income", "Income"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    className={type === value ? "is-active" : ""}
                    aria-pressed={type === value}
                    onClick={() => setType(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <select
                className="select small"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Category"
              >
                <option value="all">All categories</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="skeletons" aria-label="Loading transactions">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="empty">
              <p className="empty-title">
                {transactions.length === 0 ? "Nothing here yet" : "No matches"}
              </p>
              <p className="muted">
                {transactions.length === 0
                  ? "Add your first transaction to see your balance and spending."
                  : "Try a different month, category or type."}
              </p>
              {transactions.length === 0 && (
                <button className="btn btn-primary" onClick={() => setModal({})}>
                  Add transaction
                </button>
              )}
            </div>
          ) : (
            <ul className="rows">
              {visible.map((t) => (
                <li key={t._id} className="row">
                  <span
                    className="dot"
                    style={{ background: CATEGORY_COLORS[t.category] || "var(--accent)" }}
                  />
                  <div className="row-main">
                    <p className="row-title">{t.title}</p>
                    <p className="muted row-sub">
                      {t.category} · {formatDate(t.date)}
                      {t.note ? ` · ${t.note}` : ""}
                    </p>
                  </div>
                  <p className={`num amount ${t.type === "income" ? "pos" : "neg"}`}>
                    {t.type === "income" ? "+" : "−"}
                    {money(t.amount)}
                  </p>
                  <div className="row-actions">
                    <button className="link-btn" onClick={() => setModal(t)}>
                      Edit
                    </button>
                    <button className="link-btn danger" onClick={() => handleDelete(t)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {modal && (
        <TransactionModal
          key={modal._id || "new"}
          initial={modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
