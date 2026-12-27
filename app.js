/* Funcionamento do site. O nome e o WhatsApp vêm da linha <html ...> do index.html; os produtos, de cardapio.js. */
const { nome: NOME, whatsapp: WHATSAPP } = document.documentElement.dataset;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = s => document.querySelector(s);
const reais = v => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0 })}`;
const price = i => reais(i.preco);
const zap = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

/* Nome da casa: comprido fica menor no topo, e ocupa a largura toda no rodapé */
const marca = $('.brand'), gigante = $('.gigante'), letras = $('.gigante span');
marca.classList.toggle('nome-longo', NOME.length > 13);
if (NOME.length > 14) { /* quebra em duas linhas parecidas */
  const palavras = NOME.split(' ');
  let corte = 1;
  for (let n = 1; n < palavras.length; n++) {
    const maior = k => Math.max(palavras.slice(0, k).join(' ').length, palavras.slice(k).join(' ').length);
    if (maior(n) < maior(corte)) corte = n;
  }
  if (palavras.length > 1) letras.replaceChildren(palavras.slice(0, corte).join(' '), document.createElement('br'), palavras.slice(corte).join(' '));
}
function caberNome() {
  gigante.style.setProperty('--gigante', '100px');
  const tamanho = Math.min(innerWidth * .31, innerWidth * .97 / letras.offsetWidth * 100, innerHeight * (letras.children.length ? .3 : .6));
  gigante.style.setProperty('--gigante', `${tamanho}px`);
}
caberNome(); addEventListener('resize', caberNome); document.fonts?.ready.then(caberNome);

/* Nome com & ou acento também funciona no link do mapa */
document.querySelectorAll('a[href*="google.com/maps"]').forEach(a => { a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.getAttribute('href').split('query=')[1])}`; });

/* Cardápio em abas */
const tabs = $('.tabs'), panel = $('#painel');
tabs.innerHTML = CARDAPIO.map((c, n) => `<button role="tab" id="aba-${n}" aria-controls="painel">${c.nome}</button>`).join('');
const tabButtons = [...tabs.children];
function showCategory(n) {
  const c = CARDAPIO[n];
  tabButtons.forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; });
  panel.setAttribute('aria-labelledby', `aba-${n}`);
  const note = c.aviso ? `<p class="category-note">${c.aviso}</p>` : '';
  panel.innerHTML = note + (c.lista
    ? `<ul class="drinks">${c.itens.map(i => `<li><span>${i.nome}</span><b>${price(i)}</b><button class="mais" type="button" data-por="${i.id}" aria-label="Pôr ${i.nome} na sacola">+</button></li>`).join('')}</ul>`
    : `<div class="products">${c.itens.map(i => `<button class="product" data-item="${i.id}">
        <img src="assets/menu/${i.foto}.webp" alt="" width="640" height="640" loading="lazy">
        <span class="product-body"><span class="product-name">${i.nome}</span><span class="product-desc">${i.desc}</span>
        <span class="product-price">${i.de ? `<s>${reais(i.de)}</s> ` : ''}${price(i)}</span></span></button>`).join('')}</div>`);
  document.dispatchEvent(new Event('cardapio'));
}
tabButtons.forEach((b, n) => b.addEventListener('click', () => {
  showCategory(n);
  tabs.scrollTo({ left: b.offsetLeft - 24, behavior: calm.matches ? 'auto' : 'smooth' });
}));
tabs.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const n = (tabButtons.indexOf(document.activeElement) + step + tabButtons.length) % tabButtons.length;
  tabButtons[n].focus(); tabButtons[n].click();
});
showCategory(0);

/* Detalhe do produto */
const dialog = $('.item-dialog');
const all = CARDAPIO.flatMap(c => c.itens);
document.addEventListener('click', e => {
  const trigger = e.target.closest('[data-item]');
  if (!trigger) return;
  const i = all.find(x => x.id === trigger.dataset.item);
  $('#item-content').innerHTML = `<img src="assets/menu/${i.foto}.webp" alt="" width="640" height="640">
    <div class="item-body"><h2 id="item-name">${i.nome}</h2><p>${i.desc}</p><p class="item-price">${price(i)}</p>
    <div class="item-compra"><div class="quantos"><button type="button" data-passo="-1" aria-label="Menos um">−</button><b aria-live="polite">1</b><button type="button" data-passo="1" aria-label="Mais um">+</button></div>
    <button class="button button-fire" type="button" data-por="${i.id}">Pôr na sacola</button></div>
    <a class="button button-line" href="${zap(`Olá, ${NOME}! Quero pedir: 1x ${i.nome} (${price(i)}).`)}" target="_blank" rel="noopener">Pedir só este</a></div>`;
  dialog.showModal();
});
dialog.addEventListener('click', e => {
  const passo = e.target.closest('[data-passo]');
  if (!passo) return;
  const b = dialog.querySelector('.quantos b'), n = Math.min(20, Math.max(1, +b.textContent + +passo.dataset.passo)), id = dialog.querySelector('[data-por]').dataset.por, i = all.find(x => x.id === id);
  b.textContent = n;
  dialog.querySelector('.button-line').href = zap(`Olá, ${NOME}! Quero pedir: ${n}x ${i.nome} (${reais(i.preco * n)}).`);
});

/* ===== Sacola ===== */
const sacola = $('.sacola'), cheia = $('.sacola-cheia'), conta = $('.conta'), itensDaSacola = $('.sacola-itens'), enviar = $('.enviar');
const barra = $('.mobile-order');
/* a sacola fica guardada no aparelho; se o navegador não deixar, ela só vale até fechar a página */
let pedido = {};
try { pedido = JSON.parse(localStorage.getItem('sacola')) || {}; } catch {}
for (const id in pedido) if (!all.some(i => i.id === id) || !(pedido[id] > 0)) delete pedido[id];

const linhas = () => all.filter(i => pedido[i.id]).map(i => ({ ...i, n: pedido[i.id] }));
const mensagem = () => {
  const { modo, endereco, obs } = Object.fromEntries(new FormData(cheia));
  const l = linhas(), total = l.reduce((s, i) => s + i.preco * i.n, 0);
  return [`Olá, ${NOME}! Quero fazer um pedido:`, '', ...l.map(i => `${i.n}x ${i.nome} - ${reais(i.preco * i.n)}`), '', `Total: ${reais(total)}${modo === 'Entrega' ? ' + taxa de entrega' : ''}`,
    modo === 'Entrega' ? `Entrega em: ${endereco.trim() || '(vou mandar o endereço)'}` : 'Vou buscar no local', ...(obs.trim() ? [`Obs.: ${obs.trim()}`] : [])].join('\n');
};
function atualizar() {
  try { localStorage.setItem('sacola', JSON.stringify(pedido)); } catch {}
  const l = linhas(), n = l.reduce((s, i) => s + i.n, 0), total = l.reduce((s, i) => s + i.preco * i.n, 0);
  conta.hidden = !n; conta.textContent = n;
  $('.header-cta').setAttribute('aria-label', n ? `Abrir a sacola, ${n} ${n === 1 ? 'item' : 'itens'}` : 'Abrir a sacola, vazia');
  cheia.hidden = !n; $('.sacola-vazia').hidden = !!n;
  barra.textContent = n ? `Ver sacola: ${reais(total)}` : 'Montar meu pedido';
  barra.classList.toggle('tem', !!n);
  itensDaSacola.innerHTML = l.map(i => `<li>${i.foto ? `<img class="miniatura" src="assets/menu/${i.foto}.webp" alt="" width="72" height="72">` : '<i class="miniatura"><i class="chama"></i></i>'}
    <strong>${i.nome}</strong><span>${reais(i.preco * i.n)}</span>
    <div class="quantos"><button type="button" data-id="${i.id}" data-soma="-1" aria-label="${i.n === 1 ? 'Tirar' : 'Menos um'} ${i.nome}">−</button><b>${i.n}</b><button type="button" data-id="${i.id}" data-soma="1" aria-label="Mais um ${i.nome}">+</button></div></li>`).join('');
  $('.sacola-total strong').textContent = reais(total);
  const entrega = cheia.elements.modo.value === 'Entrega';
  $('.campo-endereco').hidden = !entrega; $('.taxa').hidden = !entrega;
  enviar.href = zap(mensagem());
}
cheia.addEventListener('input', atualizar);
cheia.addEventListener('submit', e => { e.preventDefault(); enviar.click(); });
document.addEventListener('click', e => {
  const por = e.target.closest('[data-por]');
  if (por) {
    const n = dialog.open ? +dialog.querySelector('.quantos b').textContent : 1;
    pedido[por.dataset.por] = (pedido[por.dataset.por] || 0) + n;
    atualizar();
    if (dialog.open) dialog.close();
    $('.aviso-lido').textContent = `${all.find(i => i.id === por.dataset.por).nome} está na sacola.`;
    if (!calm.matches) conta.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  }
  const soma = e.target.closest('[data-soma]');
  if (soma) {
    const { id, soma: s } = soma.dataset;
    pedido[id] += +s; if (pedido[id] < 1) delete pedido[id];
    atualizar();
    (sacola.querySelector(`[data-id="${id}"][data-soma="${s}"]`) || sacola.querySelector('.sacola-topo .close-dialog')).focus({ preventScroll: true });
  }
  if (e.target.closest('[data-sacola], .mobile-order.tem')) { e.preventDefault(); sacola.showModal(); }
  if (e.target.closest('.sacola a[href^="#"]')) sacola.close();
});
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('.close-dialog').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
});
atualizar();

/* Cabeçalho: vira cápsula ao rolar, e o marcador desliza até a seção da vez */
const header = $('.header'), nav = $('.navigation'), toggle = $('.nav-toggle'), hero = $('.hero'), main = $('#conteudo'), footer = $('.footer'), mobileOrder = $('.mobile-order'), cardapioSecao = $('#cardapio');
const marcador = $('.marcador'), links = [...nav.querySelectorAll('a')];
const clamp = v => Math.min(1, Math.max(0, v));
let ativo = null, viajando = false, fim;
const marcar = l => {
  marcador.style.opacity = l ? 1 : 0;
  links.forEach(x => x.classList.toggle('marcado', x === l));
  if (l) { marcador.style.width = `${l.offsetWidth}px`; marcador.style.transform = `translate(${l.offsetLeft}px,-50%)`; }
};
links.forEach(l => { l.addEventListener('pointerenter', () => marcar(l)); l.addEventListener('focus', () => marcar(l)); });
nav.addEventListener('pointerleave', () => marcar(ativo));
nav.addEventListener('focusout', () => marcar(ativo));
addEventListener('resize', () => marcar(ativo));
const ativar = l => {
  if (l === ativo) return;
  ativo = l;
  links.forEach(x => x === l ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
  if (!nav.matches(':hover')) marcar(l);
};
const alvos = links.map(l => $(l.hash));
function onScroll() {
  const vh = innerHeight, fimMain = main.getBoundingClientRect().bottom;
  header.classList.toggle('is-solid', scrollY > 40);
  footer.classList.toggle('is-on', fimMain < vh);
  /* sem nada na sacola, a barra some enquanto a pessoa já está no cardápio */
  const c = cardapioSecao.getBoundingClientRect(), escolhendo = c.top < vh * .6 && c.bottom > vh * .6 && !mobileOrder.classList.contains('tem');
  mobileOrder.classList.toggle('is-visible', hero.getBoundingClientRect().bottom < vh * .4 && fimMain > vh * .75 && !escolhendo);
  if (viajando) { clearTimeout(fim); fim = setTimeout(chegou, 180); return; }
  if (hero.getBoundingClientRect().bottom > vh * .35) return ativar(null);
  ativar(links[alvos.findLastIndex(s => s.getBoundingClientRect().top < vh * .35)] || null);
}
const chegou = () => { clearTimeout(fim); viajando = false; onScroll(); };
document.addEventListener('click', e => {
  const l = e.target.closest('a[href^="#"]');
  if (!l || l.classList.contains('skip-link') || e.defaultPrevented) return;
  viajando = true; ativar(links.find(x => x.hash === l.hash) || null);
  clearTimeout(fim); fim = setTimeout(chegou, 400);
});
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
document.addEventListener('click', () => requestAnimationFrame(onScroll)); /* a barra aparece assim que a sacola ganha um item */
/* quem navega por teclado: o rodapé fica atrás da página, então rola até ele */
footer.addEventListener('focusin', () => { if (main.getBoundingClientRect().bottom > innerHeight * .2) scrollTo({ top: document.body.scrollHeight }); });

/* Menu do celular em tela cheia */
function setNav(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  nav.classList.toggle('is-open', open);
  header.classList.toggle('is-open', open);
  document.documentElement.style.overflow = open ? 'hidden' : '';
}
toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => e.target.closest('a') && setNav(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); toggle.focus(); }
});
matchMedia('(max-width:800px),(max-width:1100px) and (orientation:portrait)').addEventListener('change', () => setNav(false));

/* Brasas do hero, no tom da cor principal */
const [TOM, VIVO] = (() => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cor').trim().slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  return [d ? 60 * (max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d) : 0, max ? d / max * 100 : 0];
})();
const canvas = $('.embers'), ctx = canvas.getContext('2d');
let W, H, sparks = [], running = false;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
}
const spark = any => ({ x: W * (.5 + (Math.random() - .5) * 1.1), y: any ? Math.random() * H : H + 10, r: .6 + Math.random() * 2, v: .4 + Math.random() * 1.3, p: Math.random() * 7, h: TOM - 18 + Math.random() * 28 });
function draw() {
  ctx.clearRect(0, 0, W, H);
  for (const s of sparks) {
    ctx.globalAlpha = s.life ?? clamp(s.y / H) * .9;
    ctx.fillStyle = `hsl(${s.h} ${VIVO}% 60%)`;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 1.6, 0, 0, 7); ctx.fill();
  }
}
function tick() {
  if (!running) return;
  sparks = sparks.filter(s => s.life === undefined || s.life > .03);
  sparks.forEach((s, i) => {
    if (s.life !== undefined) { s.x += s.vx; s.y += s.vy; s.vy += .16; s.vx *= .985; s.life -= .014; return; }
    s.y -= s.v; s.x += Math.sin(s.y / 45 + s.p) * .5; if (s.y < -10) sparks[i] = spark(); });
  draw(); requestAnimationFrame(tick);
}
/* explosão de brasas quando o burguer se monta */
window.estourarBrasas = () => {
  for (let i = 0; i < 90; i++) {
    const g = Math.PI * (1 + Math.random()), f = 4 + Math.random() * 11;
    sparks.push({ x: W / 2 + (Math.random() - .5) * W * .25, y: H * .62, r: 1 + Math.random() * 2.6, h: TOM - 18 + Math.random() * 30, vx: Math.cos(g) * f, vy: Math.sin(g) * f, life: 1 });
  }
};
size(); sparks = Array.from({ length: innerWidth < 800 ? 36 : 80 }, () => spark(true)); draw();
addEventListener('resize', () => { size(); draw(); });
new IntersectionObserver(([e]) => {
  const go = e.isIntersecting && !calm.matches;
  if (go && !running) { running = true; tick(); } else if (!go) running = false;
}).observe(hero);
