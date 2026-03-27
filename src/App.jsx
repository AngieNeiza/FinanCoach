import { useState, useRef } from "react";

const CATEGORIES = {
  "comida rápida": { emoji: "🍔", color: "#FF6B35", keywords: ["mcdonald", "burger", "pizza", "domino", "subway", "kfc", "rappi", "ifood", "uber eat", "comida", "hamburguesa", "pollo", "taco", "perro caliente", "hot dog"] },
  "café y bebidas": { emoji: "☕", color: "#C47A3A", keywords: ["starbucks", "café", "coffee", "juan valdez", "oma", "cerveza", "bar", "trago", "bebida", "jugo"] },
  "entretenimiento": { emoji: "🎮", color: "#7C3AED", keywords: ["netflix", "spotify", "steam", "playstation", "xbox", "cine", "pelicula", "concierto", "juego", "disney"] },
  "ropa y moda": { emoji: "👟", color: "#EC4899", keywords: ["zara", "h&m", "nike", "adidas", "ropa", "zapato", "camisa", "pantalon", "vestido", "falda"] },
  "transporte": { emoji: "🚗", color: "#3B82F6", keywords: ["uber", "taxi", "bus", "gasolina", "parqueo", "metro", "transporte"] },
  "supermercado": { emoji: "🛒", color: "#10B981", keywords: ["exito", "jumbo", "carulla", "mercado", "supermercado", "tienda", "almacen"] },
  "salud": { emoji: "💊", color: "#EF4444", keywords: ["farmacia", "medicamento", "doctor", "medico", "clinica", "drogueria", "pastilla"] },
  "otros": { emoji: "💸", color: "#6B7280", keywords: [] },
};

function detectCategory(description) {
  const desc = description.toLowerCase();
  for (const [cat, data] of Object.entries(CATEGORIES)) {
    if (cat === "otros") continue;
    if (data.keywords.some(k => desc.includes(k))) return cat;
  }
  return "otros";
}

function formatCOP(amount) {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(amount);
}

const REGAÑOS = {
  "comida rápida": [
    "¡Dios mío! ¿Otra vez comida rápida? Tu colesterol te manda saludos 🫀",
    "Rappi te conoce más que tu mamá a estas alturas 😅",
    "Con lo que gastas en McDonald's podrías tener un chef privado... casi 🍔",
  ],
  "café y bebidas": [
    "¿Sabes que puedes hacer café en casa por 500 pesos? Solo preguntando 😂",
    "Starbucks ya tiene tu nombre memorizado ¿verdad? ☕",
    "Tu cafetera está llorando sola en la cocina mientras tú vas a Juan Valdez",
  ],
  "entretenimiento": [
    "¿Cuántas suscripciones tienes activas? ¿Las estás usando TODAS? 🤔",
    "Netflix, Spotify, Disney+... ¿cuándo duermes exactamente? 😴",
    "Tu yo del pasado que ahorró para el futuro está muy decepcionado",
  ],
  "ropa y moda": [
    "¿Más ropa? ¿Y ese armario que está lleno desde enero? 👀",
    "Zara te envía flores cada mes con lo que les das 💐",
    "Spoiler: ya tienes ropa. Mucha ropa.",
  ],
  "transporte": [
    "¿Existe algo llamado caminar? Lo pregunto por curiosidad 🚶",
    "Uber te está financiando la carrera de alguien más 🚗",
  ],
  "supermercado": [
    "¡Eso sí se vale! Aunque... ¿compraste lo de la lista o lo que se te antojó? 🛒",
    "El mercado bien hecho ahorra plata. ¿Fuiste con hambre? 😬",
  ],
  "salud": [
    "Este sí es un gasto necesario, te lo concedo. Cuídate 💪",
    "La salud primero. ¡Bien hecho! Aunque si comieras menos McDonald's... ya sabes 😉",
  ],
  "otros": [
    "¿En qué gastaste esto exactamente? Suena sospechoso 🕵️",
    "Gasto misterioso detectado. Tu billetera tiene secretos 🤫",
  ],
};

function getRegaño(category) {
  const opts = REGAÑOS[category] || REGAÑOS["otros"];
  return opts[Math.floor(Math.random() * opts.length)];
}

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [amountDisplay, setAmountDisplay] = useState("");
  const [lastRegaño, setLastRegaño] = useState(null);
  const [activeTab, setActiveTab] = useState("add");
  const [shake, setShake] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("todas");
  const inputRef = useRef(null);

  const totalGastos = expenses.reduce((s, e) => s + e.amount, 0);

  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  // Categories that actually have expenses
  const usedCategories = Object.keys(byCategory);

  // Filtered expenses based on selected category
  const filteredExpenses = selectedCategory === "todas"
    ? expenses
    : expenses.filter(e => e.category === selectedCategory);

  const filteredTotal = filteredExpenses.reduce((s, e) => s + e.amount, 0);

  const savingsGoal = totalGastos * 0.2;

  function parseCOP(val) {
    if (!val && val !== 0) return NaN;
    const clean = String(val).replace(/[$\s]/g, "").replace(/\./g, "").replace(/,/g, "");
    return parseFloat(clean);
  }

  function handleAmountChange(e) {
    const raw = e.target.value;
    if (/^[\d.,\s$]*$/.test(raw)) {
      setAmountDisplay(raw);
      const parsed = parseCOP(raw);
      setAmount(isNaN(parsed) ? "" : parsed);
    }
  }

  function addExpense() {
    const parsedAmount = parseCOP(amountDisplay);
    if (!description.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;
    const category = detectCategory(description);
    const regaño = getRegaño(category);
    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: parsedAmount,
      category,
      regaño,
      date: new Date().toLocaleDateString("es-CO"),
    };
    setExpenses(prev => [newExpense, ...prev]);
    setLastRegaño({ text: regaño, category, emoji: CATEGORIES[category].emoji });
    setDescription("");
    setAmount("");
    setAmountDisplay("");
    setShake(true);
    setTimeout(() => setShake(false), 600);
    inputRef.current?.focus();
  }

  function removeExpense(id) {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      fontFamily: "'Outfit', 'Segoe UI', sans-serif",
      color: "#fff",
      padding: "0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #7C3AED44; border-radius: 4px; }
        .card { background: rgba(255,255,255,0.05); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; }
        .btn-primary { background: linear-gradient(135deg, #7C3AED, #EC4899); border: none; color: white; padding: 12px 24px; border-radius: 12px; font-family: inherit; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.2s; letter-spacing: 0.3px; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(124,58,237,0.4); }
        .btn-primary:active { transform: translateY(0); }
        .input-field { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 12px; color: white; padding: 14px 18px; font-family: inherit; font-size: 15px; width: 100%; outline: none; transition: border 0.2s; }
        .input-field::placeholder { color: rgba(255,255,255,0.35); }
        .input-field:focus { border-color: #7C3AED; background: rgba(255,255,255,0.11); }
        .tab { background: transparent; border: none; color: rgba(255,255,255,0.5); padding: 10px 20px; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; border-radius: 10px; transition: all 0.2s; }
        .tab.active { background: rgba(124,58,237,0.3); color: white; }
        .cat-filter-btn { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.55); padding: 6px 12px; border-radius: 20px; font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .cat-filter-btn:hover { background: rgba(255,255,255,0.1); color: white; }
        .cat-filter-btn.active { color: white; border-color: transparent; }
        .expense-item { animation: slideIn 0.3s ease; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-15px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
        .shake { animation: shake 0.5s ease; }
        @keyframes bounceIn { 0%{transform:scale(0.5);opacity:0} 70%{transform:scale(1.05)} 100%{transform:scale(1);opacity:1} }
        .bounce-in { animation: bounceIn 0.4s ease; }
        .delete-btn { background: transparent; border: none; color: rgba(255,255,255,0.3); cursor: pointer; font-size: 16px; padding: 4px 8px; border-radius: 6px; transition: all 0.2s; }
        .delete-btn:hover { color: #EF4444; background: rgba(239,68,68,0.15); }
        .bar { border-radius: 6px; transition: width 0.8s ease; height: 8px; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 20px 20px", textAlign: "center" }}>
        <div style={{ fontSize: "42px", marginBottom: "8px" }}>🧾</div>
        <h1 style={{ fontSize: "28px", fontWeight: 900, letterSpacing: "-0.5px" }}>
          Coach <span style={{ background: "linear-gradient(135deg,#A78BFA,#F472B6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Financiero</span>
        </h1>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "13px", marginTop: "4px" }}>Tu regañón personal de finanzas 😂</p>
      </div>

      {/* Stats bar */}
      <div style={{ padding: "0 16px 16px", display: "flex", gap: "10px" }}>
        {[
          { label: "Total gastado", value: formatCOP(totalGastos), emoji: "💸" },
          { label: "Gastos", value: expenses.length, emoji: "📝" },
          { label: "Meta ahorro 20%", value: formatCOP(savingsGoal), emoji: "🎯" },
        ].map((s, i) => (
          <div key={i} className="card" style={{ flex: 1, padding: "12px", textAlign: "center" }}>
            <div style={{ fontSize: "18px" }}>{s.emoji}</div>
            <div style={{ fontSize: "13px", fontWeight: 700, marginTop: "2px", color: i === 2 ? "#34D399" : "white" }}>{s.value}</div>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "6px", padding: "0 16px 16px" }}>
        {[["add","➕ Agregar"],["list","📋 Gastos"]].map(([id, label]) => (
          <button key={id} className={`tab ${activeTab===id?"active":""}`} onClick={() => setActiveTab(id)} style={{ flex: 1 }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ padding: "0 16px 32px" }}>

        {/* ADD TAB */}
        {activeTab === "add" && (
          <div>
            <div className="card" style={{ padding: "20px" }}>
              <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "16px" }}>¿En qué gastaste?</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <input
                  ref={inputRef}
                  className="input-field"
                  placeholder="Ej: McDonald's, Starbucks, Zara..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addExpense()}
                />
                <div style={{ position: "relative" }}>
                  <span style={{
                    position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)",
                    color: "rgba(255,255,255,0.4)", fontWeight: 700, fontSize: "15px", pointerEvents: "none"
                  }}>$</span>
                  <input
                    className="input-field"
                    placeholder="25.000 o 25000"
                    type="text"
                    inputMode="numeric"
                    value={amountDisplay}
                    onChange={handleAmountChange}
                    onKeyDown={e => e.key === "Enter" && addExpense()}
                    style={{ paddingLeft: "30px" }}
                  />
                </div>
                {amountDisplay && !isNaN(parseCOP(amountDisplay)) && (
                  <div style={{ fontSize: "12px", color: "#A78BFA", marginTop: "-4px", paddingLeft: "4px" }}>
                    ✓ {new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(parseCOP(amountDisplay))}
                  </div>
                )}
                <button className="btn-primary" onClick={addExpense} style={{ width: "100%" }}>
                  Registrar gasto 💸
                </button>
              </div>
            </div>

            {/* Regaño bubble */}
            {lastRegaño && (
              <div className={`card bounce-in ${shake ? "shake" : ""}`} style={{
                marginTop: "16px", padding: "20px",
                borderLeft: `4px solid ${CATEGORIES[lastRegaño.category]?.color || "#7C3AED"}`,
                background: "rgba(124,58,237,0.12)"
              }}>
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>{lastRegaño.emoji}</div>
                <p style={{ fontSize: "15px", fontWeight: 600, lineHeight: 1.5 }}>{lastRegaño.text}</p>
                <div style={{ marginTop: "12px", padding: "10px 14px", background: "rgba(52,211,153,0.12)", borderRadius: "10px", border: "1px solid rgba(52,211,153,0.2)" }}>
                  <p style={{ fontSize: "12px", color: "#34D399", fontWeight: 600 }}>
                    💡 Consejo: Si ahorras el 20% de cada gasto, este mes guardarías {formatCOP(totalGastos * 0.2)}
                  </p>
                </div>
              </div>
            )}

            {/* Quick categories guide */}
            <div className="card" style={{ marginTop: "16px", padding: "16px" }}>
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginBottom: "12px", fontWeight: 600 }}>CATEGORÍAS DETECTADAS AUTOMÁTICAMENTE</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {Object.entries(CATEGORIES).filter(([k]) => k !== "otros").map(([cat, data]) => (
                  <span key={cat} style={{
                    background: `${data.color}22`, border: `1px solid ${data.color}44`,
                    borderRadius: "8px", padding: "4px 10px", fontSize: "12px", color: data.color, fontWeight: 600
                  }}>
                    {data.emoji} {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LIST TAB */}
        {activeTab === "list" && (
          <div>
            {expenses.length === 0 ? (
              <div className="card" style={{ padding: "48px 20px", textAlign: "center" }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>😇</div>
                <p style={{ color: "rgba(255,255,255,0.5)" }}>No has registrado gastos aún.<br/>¡Eso o estás ahorrando muy bien!</p>
              </div>
            ) : (
              <div>
                {/* By category bars */}
                <div className="card" style={{ padding: "16px", marginBottom: "16px" }}>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", fontWeight: 600, marginBottom: "14px" }}>POR CATEGORÍA</p>
                  {Object.entries(byCategory).sort((a,b) => b[1]-a[1]).map(([cat, amt]) => {
                    const pct = totalGastos > 0 ? (amt / totalGastos) * 100 : 0;
                    const catData = CATEGORIES[cat];
                    return (
                      <div key={cat} style={{ marginBottom: "12px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                          <span style={{ fontSize: "13px" }}>{catData?.emoji} {cat}</span>
                          <span style={{ fontSize: "13px", fontWeight: 700, color: catData?.color }}>{formatCOP(amt)}</span>
                        </div>
                        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: "6px", height: "8px" }}>
                          <div className="bar" style={{ width: `${pct}%`, background: catData?.color || "#7C3AED" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Category filter pills */}
                <div style={{ marginBottom: "12px" }}>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", fontWeight: 600, marginBottom: "10px" }}>FILTRAR POR CATEGORÍA</p>
                  <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px" }}>
                    <button
                      className={`cat-filter-btn ${selectedCategory === "todas" ? "active" : ""}`}
                      onClick={() => setSelectedCategory("todas")}
                      style={selectedCategory === "todas" ? { background: "rgba(255,255,255,0.2)", color: "white" } : {}}
                    >
                      🗂 Todas ({expenses.length})
                    </button>
                    {usedCategories.map(cat => {
                      const catData = CATEGORIES[cat];
                      const isActive = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          className={`cat-filter-btn ${isActive ? "active" : ""}`}
                          onClick={() => setSelectedCategory(isActive ? "todas" : cat)}
                          style={isActive ? {
                            background: `${catData?.color}33`,
                            borderColor: catData?.color,
                            color: catData?.color,
                          } : {}}
                        >
                          {catData?.emoji} {cat} ({expenses.filter(e => e.category === cat).length})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filtered total if not "todas" */}
                {selectedCategory !== "todas" && (
                  <div style={{
                    marginBottom: "12px", padding: "10px 14px",
                    background: `${CATEGORIES[selectedCategory]?.color}18`,
                    border: `1px solid ${CATEGORIES[selectedCategory]?.color}44`,
                    borderRadius: "10px",
                    display: "flex", justifyContent: "space-between", alignItems: "center"
                  }}>
                    <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>
                      {CATEGORIES[selectedCategory]?.emoji} Total {selectedCategory}
                    </span>
                    <span style={{ fontSize: "15px", fontWeight: 700, color: CATEGORIES[selectedCategory]?.color }}>
                      {formatCOP(filteredTotal)}
                    </span>
                  </div>
                )}

                {/* Expense list */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {filteredExpenses.length === 0 ? (
                    <div className="card" style={{ padding: "32px 20px", textAlign: "center" }}>
                      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px" }}>No hay gastos en esta categoría</p>
                    </div>
                  ) : (
                    filteredExpenses.map(e => (
                      <div key={e.id} className="card expense-item" style={{ padding: "14px 16px", borderLeft: `3px solid ${CATEGORIES[e.category]?.color || "#7C3AED"}` }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span style={{ fontSize: "22px" }}>{CATEGORIES[e.category]?.emoji}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                              <span style={{ fontWeight: 600, fontSize: "14px" }}>{e.description}</span>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span style={{ fontWeight: 700, color: CATEGORIES[e.category]?.color, fontSize: "14px" }}>{formatCOP(e.amount)}</span>
                                <button className="delete-btn" onClick={() => removeExpense(e.id)}>✕</button>
                              </div>
                            </div>
                            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginTop: "2px" }}>{e.date} · {e.category}</div>
                            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.55)", marginTop: "6px", fontStyle: "italic" }}>"{e.regaño}"</div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}