(() => {
  const config = window.FOOD_FITNESS_MENU || {price:22.9,capacity:30,meals:{}};
  const days = ["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
  const money = n => n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  const now = new Date();
  const weekday = now.getDay();
  const hour = now.getHours();
  // O cardápio do dia seguinte abre às 15h; até 14h, o pedido é para hoje.
  const targetDay = (weekday >= 1 && weekday <= 5 && hour < 14) ? weekday : (weekday === 0 && hour >= 15 ? 1 : (weekday >= 1 && weekday <= 4 && hour >= 15 ? weekday + 1 : 0));
  const isOpen = targetDay >= 1 && targetDay <= 5 && ((weekday === targetDay && hour < 14) || (weekday === targetDay - 1 && hour >= 15));
  const meal = config.meals[targetDay];
  let cart = [];
  const $ = id => document.getElementById(id);
  $("year").textContent = now.getFullYear();
  $("today-label").textContent = targetDay ? "Cardápio de " + days[targetDay] : "Pedidos fechados";
  const menu = $("menu-content");
  if (isOpen && meal) {
    menu.innerHTML = `<div class="meal-visual"><span>${meal.emoji || "🥗"}</span><small>FOOD FITNESS • 500 ML</small></div><div class="meal-info"><span class="meal-tag">PRATO DO DIA</span><h3>${meal.name}</h3><p>${meal.description}</p><div class="ingredients">${(meal.ingredients||[]).map(x=>`<span>${x}</span>`).join("")}</div><div class="meal-bottom"><strong>${money(config.price)}</strong><button class="primary-button" id="add-meal">Adicionar ao pedido <span>+</span></button></div></div>`;
    $("add-meal").addEventListener("click",()=>{cart.push({name:meal.name,price:config.price});renderCart();openCart();});
    $("schedule-note").textContent = weekday === targetDay ? "Pedidos de hoje encerram às 14h." : "Cardápio liberado para pedidos. Faça seu pedido com antecedência!";
  } else {
    menu.innerHTML = `<div class="closed-state"><span>🕒</span><h3>Cardápio fechado no momento</h3><p>Os pedidos funcionam de segunda a sexta, até às 14h do dia de entrega. O próximo cardápio abre às 15h do dia anterior.</p></div>`;
    $("schedule-note").textContent = "Horário de Brasília • Próxima abertura conforme programação semanal.";
  }
  function renderCart(){
    $("cart-count").textContent=cart.length;
    $("cart-items").innerHTML=cart.length?cart.map((item,i)=>`<div class="cart-line"><div><b>${item.name}</b><small>${money(item.price)}</small></div><button data-remove="${i}" aria-label="Remover">×</button></div>`).join(""):'<p class="empty-cart">Sua sacola está vazia.</p>';
    $("cart-total").textContent=money(cart.reduce((s,x)=>s+x.price,0));
    document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart.splice(+b.dataset.remove,1);renderCart();}));
  }
  function openCart(){$("overlay").classList.add("show");$("cart-drawer").classList.add("show");}
  function closeCart(){$("overlay").classList.remove("show");$("cart-drawer").classList.remove("show");}
  $("open-cart").addEventListener("click",openCart);$("close-cart").addEventListener("click",closeCart);$("overlay").addEventListener("click",closeCart);
  $("checkout-form").elements.payment.addEventListener("change",e=>{$("change-field").style.display=e.target.value==="Dinheiro"?"grid":"none";});
  $("checkout-form").addEventListener("submit",e=>{
    e.preventDefault();
    if(!cart.length){toast("Adicione a marmita ao pedido primeiro.");return;}
    const data=Object.fromEntries(new FormData(e.currentTarget).entries());
    const order={...data,items:cart.map(x=>x.name),total:money(cart.reduce((s,x)=>s+x.price,0)),createdAt:new Date().toISOString()};
    const orders=JSON.parse(localStorage.getItem("foodFitnessOrders")||"[]");orders.push(order);localStorage.setItem("foodFitnessOrders",JSON.stringify(orders));
    const message=[ "NOVO PEDIDO • FOOD FITNESS", "Cliente: "+data.name,"WhatsApp: "+data.phone,"Itens: "+order.items.join(", "),"Entrega: "+days[targetDay],"Total: "+order.total,"Pagamento: "+data.payment,"Endereço: "+data.address,"Observações: "+(data.notes||"Nenhuma") ].join("\n");
    $("toast").textContent="Pedido demonstrativo registrado neste navegador. A integração com Telegram ainda precisa ser configurada.";
    $("toast").classList.add("show");console.info("Pedido demonstrativo (pronto para integração segura com Telegram):\n"+message);
    cart=[];renderCart();e.currentTarget.reset();setTimeout(()=>{ $("toast").classList.remove("show");closeCart(); },4200);
  });
  function toast(text){$("toast").textContent=text;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),3000);}
  renderCart();
})();