/* Animações do site (GSAP + ScrollTrigger).
   Sem GSAP, ou com "reduzir movimento" ligado no aparelho, o site funciona igual, só que parado. */
{
const raiz = document.documentElement;
const um = s => document.querySelector(s), todos = s => [...document.querySelectorAll(s)];
const anima = !!window.gsap && !!window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!anima) {
  raiz.classList.remove('js');
  um('.stack').style.setProperty('--open', 1);
  um('.route').style.setProperty('--draw', 1);
} else {
  gsap.registerPlugin(ScrollTrigger);
  const LARGO = '(min-width:801px) and (orientation:landscape), (min-width:1101px)';
  const mm = gsap.matchMedia();

  /* Títulos: cada palavra sobe de dentro de uma máscara */
  const partir = (el, mascara = true) => {
    const palavras = [];
    const anda = (no, fogo) => [...no.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) { if (t) f.append(' '); return; }
          const s = document.createElement('span'), i = mascara ? document.createElement('span') : s;
          i.textContent = t;
          if (mascara) { s.className = 'mascara'; s.append(i); }
          if (fogo) i.classList.add('fogo');
          palavras.push(i); f.append(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) anda(n, fogo || n.tagName === 'EM');
    });
    anda(el, false);
    if (mascara) el.classList.add('partido');
    return palavras;
  };
  const tituloHero = todos('.headline').map(h => partir(h));
  todos('.display').forEach(h => {
    const p = partir(h);
    gsap.from(p, { yPercent: 165, rotation: 7, duration: 1, ease: 'power4.out', stagger: .09, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  /* ===== Abertura: o burguer cai camada por camada ===== */
  const foto = um('.hero-photo'), flutua = um('.hero-float'), chama = um('.hero-flame');
  const arder = () => {
    gsap.to(chama, { scaleY: 1.09, skewX: 3, duration: .55, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(chama, { scaleX: .96, duration: .37, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(flutua, { y: '-=12', duration: 2.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  };
  const abrir = () => {
    foto.style.visibility = 'hidden'; /* só aparece depois de montado */
    const nomes = ['6-pao-baixo', '5-rucula', '4-carne', '3-abacaxi', '2-bacon', '1-pao-cima'];
    const camadas = nomes.map((n, i) => {
      const im = new Image(960, 860);
      im.src = `assets/camada-${n}.webp`; im.alt = ''; im.className = 'hero-camada'; im.style.zIndex = i + 1;
      flutua.append(im);
      return im;
    });
    const tl = gsap.timeline({ paused: true, onComplete: arder });
    /* 1. os ingredientes chegam um por um e ficam separados no ar
       2. tudo se fecha e o burguer fica pronto
       3. o burguer completo cresce, a chama acende e o título aparece
       Para deixar mais lento ou mais rápido, mude RITMO (segundos entre um ingrediente e outro). */
    const RITMO = .16, MENOR = .72, vao = [0, .75, 1.55, 2.35, 3.2, 4.1];
    const fecha = RITMO * 5 + .75, pronto = fecha + .42, completo = pronto + .4;
    gsap.set(flutua, { scale: MENOR });
    gsap.set(camadas, { opacity: 0, y: () => -innerHeight * .9, x: i => (i % 2 ? 1 : -1) * innerWidth * .18, rotation: i => (i % 2 ? 35 : -35) });
    gsap.set(chama, { scale: 0, transformOrigin: '50% 100%' });
    camadas.forEach((c, i) => {
      tl.to(c, { opacity: 1, duration: .12 }, i * RITMO)
        .to(c, { y: () => -vao[i] * flutua.offsetHeight * .1, x: 0, rotation: 0, duration: .65, ease: 'back.out(1.25)' }, i * RITMO)
        .to(c, { y: 0, duration: .3, ease: 'power3.in' }, fecha + i * .024);
    });
    tl.to(flutua, { scaleY: MENOR * .86, scaleX: MENOR * 1.07, duration: .1, ease: 'power2.out' }, pronto)
      .to(flutua, { scaleY: MENOR, scaleX: MENOR, duration: .28, ease: 'back.out(3)' }, pronto + .1)
      .add(() => { foto.style.visibility = 'visible'; camadas.forEach(c => c.remove()); window.estourarBrasas?.(); }, completo)
      .to(flutua, { scaleX: 1, scaleY: 1, duration: 1.1, ease: 'elastic.out(1,.55)' }, completo)
      .fromTo(foto, { filter: `brightness(1.9) drop-shadow(0 0 60px ${getComputedStyle(raiz).getPropertyValue('--cor').trim()})` }, { filter: 'brightness(1) drop-shadow(0 18px 22px #000a)', duration: .8, ease: 'power2.out', immediateRender: false, clearProps: 'filter' }, completo)
      .to(chama, { scale: 1, duration: .9, ease: 'back.out(2)' }, completo + .1)
      .from(tituloHero[0], { yPercent: 165, duration: .8, ease: 'power4.out', stagger: .1 }, completo + .15)
      .from(tituloHero[1], { yPercent: 165, duration: .8, ease: 'power4.out', stagger: .1 }, completo + .35)
      .from('.hero-rating', { opacity: 0, y: 30, duration: .6, ease: 'power3.out' }, completo + .6)
      .from('.order-button', { scale: 0, rotation: -120, duration: 1.1, ease: 'elastic.out(1,.55)', clearProps: 'transform' }, completo + .65);
    const carregou = Promise.all(camadas.map(c => c.decode().catch(() => {})));
    Promise.race([carregou, new Promise(r => setTimeout(r, 1800))]).then(() => tl.play());
  };
  gsap.set([flutua, chama], { transformOrigin: '50% 100%' });
  if (scrollY < innerHeight * .4) abrir(); else { foto.style.visibility = 'visible'; arder(); }
  raiz.classList.remove('js');

  /* Ao rolar, o título abre para os lados e o burguer avança */
  gsap.set('.hero-burger', { xPercent: -50, x: 0 });
  const saida = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 };
  mm.add(LARGO, () => {
    gsap.timeline({ scrollTrigger: saida })
      .to('.headline-left', { x: '-24vw', ease: 'none' }, 0)
      .to('.headline-right', { x: '24vw', ease: 'none' }, 0)
      .to('.hero-burger', { scale: 1.16, y: 90, ease: 'none' }, 0);
    /* o burguer acompanha o mouse */
    const rx = gsap.quickTo('.hero-tilt', 'rotationX', { duration: .7, ease: 'power3' }), ry = gsap.quickTo('.hero-tilt', 'rotationY', { duration: .7, ease: 'power3' });
    const px = gsap.quickTo('.hero-tilt', 'x', { duration: .9, ease: 'power3' });
    const mexe = e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; ry(x * 16); rx(-y * 10); px(x * 34); };
    um('.hero').addEventListener('pointermove', mexe);
    return () => um('.hero').removeEventListener('pointermove', mexe);
  });
  mm.add(`not all and ${LARGO.split(', ')[0]}`, () => {
    if (matchMedia(LARGO).matches) return;
    gsap.timeline({ scrollTrigger: saida }).to('.headline', { y: -70, ease: 'none' }, 0).to('.hero-burger', { scale: 1.08, y: 40, ease: 'none' }, 0);
  });

  /* ===== Cardápio ===== */
  todos('.signature').forEach((s, i) => {
    const lado = i ? 1 : -1;
    gsap.from(s.querySelector('.giro'), { xPercent: 45 * lado, rotation: 28 * lado, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 35%', scrub: .7 } });
    gsap.fromTo(s.querySelector('.assinatura'), { clipPath: 'inset(-5% 100% -5% 0)' }, { clipPath: 'inset(-5% 0% -5% 0)', duration: 1.5, ease: 'power2.inOut', scrollTrigger: { trigger: s.querySelector('h3'), start: 'top 88%', once: true } });
  });
  let vigia;
  const cartoes = () => {
    vigia?.disconnect();
    const itens = todos('.product, .drinks li');
    gsap.set(itens, { opacity: 0, y: 50 });
    vigia = new IntersectionObserver(es => {
      const novos = es.filter(e => e.isIntersecting).map(e => e.target);
      novos.forEach(n => vigia.unobserve(n));
      if (novos.length) gsap.to(novos, { opacity: 1, y: 0, duration: .6, ease: 'back.out(1.5)', stagger: .06, clearProps: 'transform,opacity' });
    });
    itens.forEach(i => vigia.observe(i));
  };
  cartoes();
  document.addEventListener('cardapio', () => { cartoes(); ScrollTrigger.refresh(); });

  /* ===== Camadas: a seção fica presa enquanto o burguer se abre ===== */
  const craft = um('.craft'), pilha = um('.stack');
  const cabe = () => craft.offsetHeight <= innerHeight + 4;
  const abertura = { v: 0 };
  const passo = () => pilha.style.setProperty('--open', abertura.v);
  const prende = cabe();
  gsap.timeline({ scrollTrigger: prende
      ? { trigger: craft, start: 'top top', end: '+=120%', pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true }
      : { trigger: pilha, start: 'top 75%', end: 'center 45%', scrub: .5 } })
    .to(abertura, { v: 1, duration: 1, ease: 'power1.inOut', onUpdate: passo })
    .fromTo('.stack li img', { rotation: 0 }, { rotation: i => [-5, 4, -4, 3, -3, 2][i], duration: 1, ease: 'power1.inOut' }, 0)
    .fromTo('.stack li>div', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: .35, stagger: .09, ease: 'power2.out' }, .35)
    .to({}, { duration: .25 });

  /* ===== Entrega ===== */
  const rota = um('.route');
  ScrollTrigger.create({ trigger: rota, start: 'top 85%', end: 'bottom 70%', scrub: .5, onUpdate: s => rota.style.setProperty('--draw', s.progress) });
  todos('.route li').forEach((li, i) => {
    const st = { trigger: li, start: 'top 82%', once: true };
    gsap.from(li.querySelector('img'), { scale: 0, rotation: -50, duration: 1.1, delay: i * .12, ease: 'elastic.out(1,.6)', scrollTrigger: st });
    gsap.from(li.querySelectorAll('h3,p'), { opacity: 0, y: 30, duration: .6, delay: .2 + i * .12, stagger: .08, ease: 'power3.out', scrollTrigger: st });
  });
  gsap.fromTo('.ticket', { rotation: 50, y: -160, opacity: 0 }, { rotation: 4, y: 0, opacity: 1, duration: 1.5, ease: 'elastic.out(1,.5)', transformOrigin: '50% -40%', scrollTrigger: { trigger: '.ticket', start: 'top 90%', once: true } });

  /* ===== Avaliações ===== */
  todos('.reviews-score p strong').forEach(n => {
    const c = { v: 0 }, nota = parseFloat(n.textContent.replace(',', '.')) || 0;
    gsap.to(c, { v: nota, duration: 1.6, ease: 'power3.out', onUpdate: () => { n.textContent = c.v.toFixed(1).replace('.', ','); }, scrollTrigger: { trigger: n, start: 'top 90%', once: true } });
  });
  gsap.fromTo(partir(um('.quote-main p'), false), { opacity: .18 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.quote-main', start: 'top 80%', end: 'bottom 50%', scrub: .4 } });
  gsap.from('.quotes blockquote:not(.quote-main)', { opacity: 0, y: 50, duration: .8, stagger: .15, ease: 'power3.out', scrollTrigger: { trigger: '.quotes blockquote:last-child', start: 'top 92%', once: true } });

  /* ===== Onde fica ===== */
  gsap.from('.place dl>div', { opacity: 0, y: 30, duration: .6, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.place dl', start: 'top 85%', once: true } });
  gsap.fromTo('.map', { clipPath: 'inset(18% 18% 18% 18% round 60px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none', scrollTrigger: { trigger: '.map', start: 'top 95%', end: 'top 45%', scrub: .5 } });

  /* ===== Rodapé: a página sobe como uma cortina ===== */
  const cortina = () => ({ trigger: '#conteudo', start: 'bottom bottom', end: () => `+=${um('.footer').offsetHeight}`, scrub: .6, invalidateOnRefresh: true });
  gsap.timeline({ scrollTrigger: cortina() })
    .fromTo('.gigante', { yPercent: 45, scale: .82, opacity: 0 }, { yPercent: 0, scale: 1, opacity: 1, ease: 'power1.out', duration: 1 }, 0)
    .fromTo('.footer-burger.esq', { xPercent: -70, rotation: -60 }, { xPercent: 0, rotation: -14, ease: 'power1.out', duration: 1 }, 0)
    .fromTo('.footer-burger.dir', { xPercent: 70, rotation: 60 }, { xPercent: 0, rotation: 14, ease: 'power1.out', duration: 1 }, 0)
    .fromTo('.footer-titulo span', { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .12, ease: 'power2.out', duration: .5 }, .3)
    .fromTo('.pilulas li', { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, ease: 'power2.out', duration: .35 }, .55);

  /* ===== Botões magnéticos: puxam para o mouse e voltam com mola ===== */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) todos('[data-ima]').forEach(b => {
    const dentro = b.querySelector('[data-ima-dentro]');
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      gsap.to(b, { x: x * .35, y: y * .35, rotationX: -y * .16, rotationY: x * .1, scale: 1.06, transformPerspective: 700, duration: .4, ease: 'power2.out', overwrite: 'auto' });
      if (dentro) gsap.to(dentro, { x: x * .15, y: y * .15, duration: .4, overwrite: 'auto' });
    });
    b.addEventListener('pointerleave', () => gsap.to(dentro ? [b, dentro] : b, { x: 0, y: 0, rotationX: 0, rotationY: 0, scale: 1, duration: 1.2, ease: 'elastic.out(1.1,.35)', overwrite: 'auto' }));
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}
}
