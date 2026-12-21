(() => {
  const config = window.FOOD_FITNESS_MENU || { price: 22.9, capacity: 30, meals: {} };
  const days = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const money = n => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const now = new Date();
  const saoPauloParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit",
    minute: "2-digit", hourCycle: "h23"
  }).formatToParts(now);
  const part = type => saoPauloParts.find(item => item.type === type)?.value;
  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const weekday = weekdayMap[part("weekday")];
  const minutes = Number(part("hour")) * 60 + Number(part("minute"));
  const cutoff = 14 * 60;
  const opening = 15 * 60;

  // Brasília/local: hoje até 13:59; pausa entre 14h e 14:59;
  // próximo dia útil abre às 15h do dia anterior. Domingo abre segunda.
  let targetDay = 0;
  let isOpen = false;
  if (weekday >= 1 && weekday <= 5 && minutes < cutoff) {
    targetDay = weekday;
    isOpen = true;
  } else if (weekday >= 1 && weekday <= 4 && minutes >= opening) {
    targetDay = weekday + 1;
    isOpen = true;
  } else if (weekday === 0 && minutes >= opening) {
    targetDay = 1;
    isOpen = true;
  }

  const meal = config.meals[targetDay];
  const $ = id => document.getElementById(id);
  const menu = $("menu-content");
  let cart = [];
  $("year").textContent = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", year: "numeric" }).format(now);
  $("today-label").textContent = targetDay ? "Cardápio de " + days[targetDay] : "Pedidos fechados";

  if (isOpen && meal) {
    menu.innerHTML = `<div class="meal-visual"><span>${meal.emoji || "🥗"}</span><small>FOOD FITNESS • 500 ML</small></div><div class="meal-info"><span class="meal-tag">PRATO DO DIA</span><h3>${meal.name}</h3><p>${meal.description}</p><div class="ingredients">${(meal.ingredients || []).map(x => `<span>${x}</span>`).join("")}</div><div class="meal-bottom"><strong>${money(config.price)}</strong><button class="primary-button" id="add-meal">Adicionar ao pedido <span>+</span></button></div></div>`;
    $("add-meal").addEventListener("click", () => {
      const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
      if (totalQty >= (config.capacity || 30)) return toast("Limite demonstrativo de unidades atingido.");
      const existing = cart.find(item => item.name === meal.name);
      if (existing) existing.qty += 1;
      else cart.push({ name: meal.name, price: config.price, qty: 1 });
      renderCart();
      openCart();
    });
    $("schedule-note").textContent = weekday === targetDay
      ? "Pedidos para hoje encerram às 14h."
      : "Cardápio liberado antecipadamente para o próximo dia.";
  } else {
    menu.innerHTML = `<div class="closed-state"><span>🕒</span><h3>Cardápio fechado no momento</h3><p>De segunda a sexta, os pedidos do dia encerram às 14h. O próximo cardápio abre às 15h do dia anterior. No domingo, às 15h, abre o cardápio de segunda.</p></div>`;
    $("schedule-note").textContent = "Horário de Brasília (America/Sao_Paulo).";
  }

  function renderCart() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    $("cart-count").textContent = count;
    $("cart-items").innerHTML = cart.length ? cart.map((item, i) =>
      `<div class="cart-line"><div><b>${item.name}</b><small>${item.qty} × ${money(item.price)} = ${money(item.qty * item.price)}</small><div class="quantity-controls"><button type="button" data-minus="${i}" aria-label="Diminuir quantidade">−</button><span>${item.qty}</span><button type="button" data-plus="${i}" aria-label="Aumentar quantidade">+</button></div></div><button data-remove="${i}" aria-label="Remover">×</button></div>`
    ).join("") : '<p class="empty-cart">Sua sacola está vazia.</p>';
    $("cart-total").textContent = money(cart.reduce((sum, item) => sum + item.price * item.qty, 0));
    document.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => { cart.splice(+b.dataset.remove, 1); renderCart(); }));
    document.querySelectorAll("[data-minus]").forEach(b => b.addEventListener("click", () => { const item = cart[+b.dataset.minus]; item.qty--; if (item.qty <= 0) cart.splice(+b.dataset.minus, 1); renderCart(); }));
    document.querySelectorAll("[data-plus]").forEach(b => b.addEventListener("click", () => {
      if (count >= (config.capacity || 30)) return toast("Limite demonstrativo de unidades atingido.");
      cart[+b.dataset.plus].qty++; renderCart();
    }));
  }

  function openCart() { $("overlay").classList.add("show"); $("cart-drawer").classList.add("show"); }
  function closeCart() { $("overlay").classList.remove("show"); $("cart-drawer").classList.remove("show"); }
  $("open-cart").addEventListener("click", openCart);
  $("close-cart").addEventListener("click", closeCart);
  $("overlay").addEventListener("click", closeCart);
  $("checkout-form").elements.payment.addEventListener("change", e => { $("change-field").style.display = e.target.value === "Dinheiro" ? "grid" : "none"; });

  $("checkout-form").addEventListener("submit", e => {
    e.preventDefault();
    if (!cart.length) return toast("Adicione a marmita ao pedido primeiro.");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const order = {
      ...data,
      items: cart.map(item => ({ name: item.name, quantity: item.qty, unitPrice: item.price })),
      deliveryDay: days[targetDay],
      total,
      createdAt: new Date().toISOString(),
      status: "Demonstração"
    };
    const orders = JSON.parse(localStorage.getItem("foodFitnessOrders") || "[]");
    orders.push(order);
    localStorage.setItem("foodFitnessOrders", JSON.stringify(orders));
    const message = [
      "NOVO PEDIDO • FOOD FITNESS",
      "Cliente: " + data.name,
      "WhatsApp: " + data.phone,
      "Itens: " + cart.map(item => item.qty + "x " + item.name).join(", "),
      "Entrega: " + days[targetDay],
      "Total: " + money(total),
      "Pagamento: " + data.payment,
      "Endereço: " + data.address,
      "Observações: " + (data.notes || "Nenhuma")
    ].join("\n");
    console.info("Pedido demonstrativo (ainda não enviado ao Telegram):\n" + message);
    toast("Pedido demonstrativo salvo neste navegador. Telegram e pagamentos ainda não estão conectados.");
    cart = [];
    renderCart();
    e.currentTarget.reset();
    $("change-field").style.display = "none";
    setTimeout(closeCart, 3000);
  });

  function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    setTimeout(() => $("toast").classList.remove("show"), 3500);
  }
  renderCart();
})();