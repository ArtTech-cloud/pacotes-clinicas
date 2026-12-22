(() => {
  const KEY = 'pacotes-clinicas:intermediario:solicitacoes';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu: gaveta no celular */
  const nav = $('#nav'), menu = $('.menu'), veil = $('.veil');
  const setMenu = (open) => {
    nav.classList.toggle('open', open); veil.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  veil.onclick = nav.onclick = () => setMenu(false);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  /* Seção atual no menu */
  // Na ordem da página, com "Agendar consulta" no meio: assim nenhum item fica marcado além da sua seção.
  const links = $$('#nav a').filter((a) => a.getAttribute('href').startsWith('#') && $(a.hash))
    .sort((a, b) => ($(a.hash).compareDocumentPosition($(b.hash)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const onScroll = () => {
    $('.top').classList.toggle('stuck', scrollY > 60);
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 60;
    const seen = links.filter((a) => $(a.hash).getBoundingClientRect().top < innerHeight * 0.4);
    const current = end ? links.at(-1) : seen.at(-1);
    links.forEach((a) => (a === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Entrada suave dos blocos */
  if (!calm) {
    document.documentElement.classList.add('js');
    const enter = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); enter.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
    $$('.reveal').forEach((el) => enter.observe(el));
  }

  /* WhatsApp e Instagram: contatos fictícios nesta demonstração */
  $$('[data-demo]').forEach((b) => (b.onclick = () => ($('.social-note').textContent = `No site final, este botão abre o ${b.dataset.demo} da clínica.`)));

  /* Dúvidas: uma aberta por vez, também em navegadores sem <details name> */
  const faq = $$('details[name=faq]');
  faq.forEach((d) => d.addEventListener('toggle', () => d.open && faq.forEach((o) => o !== d && (o.open = false))));

  /* Botão fixo do celular: some onde já existe um botão de agendar */
  const cta = $('.mobile-cta'), near = new Set();
  const watch = new IntersectionObserver((list) => {
    list.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target)));
    cta.classList.toggle('off', near.size > 0);
  });
  $$('.hero, #agendar, .final, footer').forEach((el) => watch.observe(el));

  /* Próximos dias úteis e horários livres (exemplo) */
  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const dayAt = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const days = [];
  for (let i = 1; days.length < 8; i += 1) {
    const d = dayAt(i);
    if (d.getDay() % 6 && !['25/12', '1/1'].includes(`${d.getDate()}/${d.getMonth() + 1}`)) days.push(d);
  }
  const freeOn = (day) => ['08:30', '09:30', '10:30', '11:30', '14:30', '15:30', '16:30', '17:30'].filter((_, i) => (day.getDate() * 7 + i * 5) % 3);
  const first = days[0];
  const when = first.toDateString() === dayAt(1).toDateString() ? 'amanhã' : first.toLocaleDateString('pt-BR', { weekday: 'long' });
  $$('[data-free]').forEach((el) => (el.textContent = `Próximo horário livre: ${when} às ${freeOn(first)[0].replace(':', 'h').replace(/^0/, '')}`));

  const form = $('#form');
  if (!form) return;

  /* Atendimentos */
  const tabs = $$('[role=tab]');
  const show = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $(`#p-${t.dataset.area}`).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.onclick = () => show(t);
    t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; show(n); n.focus(); } };
  });
  const f = form.elements;
  /* O seletor do agendamento usa os mesmos atendimentos dos cartões */
  const catalog = tabs.map((t) => ({ area: t.textContent, list: $$('.pick-service', $(`#p-${t.dataset.area}`)).map((b) => b.dataset.service) }));
  const pickService = (name) => {
    const group = catalog.find((g) => g.list.includes(name));
    if (!group) return;
    f.service.value = name;
    $('#areas').replaceChildren(...catalog.map((g) => {
      const b = button(g.area, () => { pickService(g.list[0]); $('#areas [aria-pressed=true]').focus(); });
      b.setAttribute('aria-pressed', g === group); return b;
    }));
    $('#servicos').replaceChildren(...group.list.map((x) => {
      const b = button(x, (self) => { f.service.value = x; press($('#servicos'), self); });
      b.setAttribute('aria-pressed', x === name); return b;
    }));
  };
  $$('.pick-service').forEach((b) => (b.onclick = () => { reset(); pickService(b.dataset.service); $('#agendar').scrollIntoView(); }));

  /* Agendamento em duas etapas */
  const chosen = { date: '', time: '' };
  const press = (box, b) => $$('button', box).forEach((x) => x.setAttribute('aria-pressed', x === b));
  const button = (html, onclick) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.setAttribute('aria-pressed', false); b.onclick = () => onclick(b); return b; };
  const drawTimes = (day) => {
    chosen.time = '';
    $('#horas').replaceChildren(...freeOn(day).map((t) => button(t, (b) => { chosen.time = t; press($('#horas'), b); fail(1, ''); })));
  };
  const drawDays = () => {
    $('#dias').replaceChildren(...days.map((day) => {
      const b = button(`<small>${day.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</small>${day.getDate()}/${pad(day.getMonth() + 1)}<small><i></i>${freeOn(day).length} livres</small>`, (self) => {
        chosen.date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`; press($('#dias'), self); drawTimes(day);
      });
      b.setAttribute('aria-label', `${day.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${freeOn(day).length} horários livres`);
      return b;
    }));
    $('#dias').firstChild.click();
  };
  const fail = (n, text, field) => { $(`[data-step="${n}"] .error`).textContent = text; field?.focus(); };
  const step = (n) => {
    $$('[data-step]').forEach((s) => (s.hidden = s.dataset.step !== String(n)));
    $('.progress p b').textContent = n;
    $('.progress p span').textContent = n === 1 ? 'Atendimento e horário' : 'Seus dados';
    $('.progress i b').style.width = `${n * 50}%`;
  };
  const describe = () => `${f.service.value}, ${chosen.date.split('-').reverse().slice(0, 2).join('/')} às ${chosen.time}`;
  function reset() { form.reset(); pickService(catalog[0].list[0]); drawDays(); fail(1, ''); fail(2, ''); step(1); form.hidden = false; $('#feito').hidden = true; }

  $('#continuar').onclick = () => {
    if (!chosen.time) return fail(1, 'Escolha um horário.', $('#horas button'));
    $('.summary span').textContent = describe(); step(2); f.name.focus();
  };
  $('#voltar').onclick = () => { step(1); $('#servicos [aria-pressed=true]').focus(); };
  form.onsubmit = (event) => {
    event.preventDefault();
    if ($('[data-step="2"]').hidden) return $('#continuar').click();
    if (f.name.value.trim().split(/\s+/).length < 2) return fail(2, 'Escreva nome e sobrenome.', f.name);
    if (f.whatsapp.value.replace(/\D/g, '').length < 10) return fail(2, 'Confira o WhatsApp: faltam números. Use o DDD.', f.whatsapp);
    if (!f.consent.checked) return fail(2, 'Marque a autorização para continuar.', f.consent);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      localStorage.setItem(KEY, JSON.stringify([...saved, { name: f.name.value.trim(), whatsapp: f.whatsapp.value.trim(), service: f.service.value, notes: f.notes.value.trim(), ...chosen }]));
    } catch {
      return fail(2, 'O navegador bloqueou o armazenamento. Tente fora do modo privado.');
    }
    $('#resumo').textContent = `Olá, ${f.name.value.trim().split(/\s+/)[0]}! Recebemos seu pedido na Clínica Lumen:\n${describe()}.\nResponda 1 para confirmar ou 2 para trocar o horário.`;
    form.hidden = true; $('#feito').hidden = false; $('#feito').focus();
  };
  $('#outro').onclick = reset;
  reset();
  pickService(new URLSearchParams(location.search).get('atendimento'));
})();
