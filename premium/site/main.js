(() => {
  const KEY = 'pacotes-clinicas:premium:solicitacoes';
  const $ = (s, el = document) => el.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TEAM = [
    { id: 'otavio', name: 'Dr. Otávio Lacerda', initials: 'OL', specialty: 'Cardiologia', registry: 'CRM-GO 00001 · RQE 00001', hour: 0.1 },
    { id: 'marina', name: 'Dra. Marina Quintela', initials: 'MQ', specialty: 'Dermatologia', registry: 'CRM-GO 00002 · RQE 00002', hour: 0.4 },
    { id: 'caio', name: 'Dr. Caio Bittencourt', initials: 'CB', specialty: 'Nutrologia', registry: 'CRM-GO 00003 · RQE 00003', hour: 0.7 },
    { id: 'livia', name: 'Lívia Andrade', initials: 'LA', specialty: 'Nutrição', registry: 'CRN 00000', hour: 1 },
  ];
  const SPECS = {
    Cardiologia: ['Prevenção para quem nunca teve sintomas e acompanhamento próximo para quem já trata o coração.', ['Consulta cardiológica', 'Ecocardiograma', 'Teste ergométrico', 'Check-up executivo']],
    Dermatologia: ['Da pinta que preocupa ao cuidado de longo prazo com a pele, com registro fotográfico de cada mudança.', ['Consulta dermatológica', 'Mapeamento de pintas', 'Toxina botulínica', 'Bioestimulador de colágeno']],
    Nutrologia: ['Investigação e tratamento de carências, obesidade e alterações do metabolismo, sem fórmulas prontas.', ['Consulta nutrológica', 'Bioimpedância', 'Acompanhamento do peso', 'Avaliação metabólica']],
    Nutrição: ['Um plano alimentar que cabe na sua rotina, ajustado a cada retorno com a equipe médica.', ['Consulta nutricional', 'Plano alimentar', 'Nutrição esportiva', 'Reeducação alimentar']],
  };
  const make = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text) e.textContent = text; return e; };

  /* Menu e cabeçalho */
  const top = $('.top'), nav = $('#nav'), menu = $('.menu');
  const setMenu = (open) => { nav.classList.toggle('open', open); top.classList.toggle('opened', open); menu.setAttribute('aria-expanded', open); };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = () => setMenu(false);
  const onScroll = () => top.classList.toggle('solid', scrollY > 90);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Céu do amanhecer: 0 = noite, 1 = dia claro */
  const STOPS = [
    ['#071a24', '#0f3445', '#274d5f', '#4a4f66'],
    ['#0d3040', '#1f566a', '#7f5f74', '#e08f69'],
    ['#256a80', '#5b98a6', '#d9a591', '#f6c29b'],
  ];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => `rgb(${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t)).join()})`;
  const sky = (ctx, w, h, t, horizon, cx, scale) => {
    const part = t < 0.5 ? 0 : 1, k = Math.min(1, (t - part * 0.5) * 2);
    const colors = STOPS[part].map((c, i) => mix(c, STOPS[part + 1][i], k));
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    colors.forEach((c, i) => g.addColorStop([0, 0.42, 0.78, 1][i], c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, horizon);
    const r = scale, y = horizon + r * 0.9 - t * r * 1.05;
    const halo = ctx.createRadialGradient(cx, y, r * 0.4, cx, y, r * 4.2);
    halo.addColorStop(0, `rgba(255,214,170,${0.25 + t * 0.4})`); halo.addColorStop(1, 'rgba(255,190,140,0)');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, horizon); ctx.clip();
    ctx.fillStyle = halo; ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = mix('#f09a6c', '#fff0d6', t); ctx.beginPath(); ctx.arc(cx, y, r, 0, 7); ctx.fill();
    ctx.restore();
    const water = ctx.createLinearGradient(0, horizon, 0, h);
    water.addColorStop(0, mix('#3b4659', '#c98a72', t)); water.addColorStop(0.35, mix('#12394a', '#3b6f80', t)); water.addColorStop(1, mix('#071a24', '#134656', t));
    ctx.fillStyle = water; ctx.fillRect(0, horizon, w, h - horizon);
    for (let i = 0; i < 9; i += 1) {
      const ly = horizon + ((i + 0.6) / 9) ** 1.5 * (h - horizon), half = r * (1.25 - i * 0.1);
      ctx.fillStyle = `rgba(255,222,185,${(0.5 - i * 0.05) * (0.3 + t * 0.7)})`;
      ctx.fillRect(cx - half, ly, half * 2, Math.max(1.5, h * 0.0035));
    }
  };
  const fit = (canvas) => {
    const ratio = Math.min(2, devicePixelRatio), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    const ctx = canvas.getContext('2d'); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return [ctx, w, h];
  };
  const hero = $('#ceu');
  let paint = fit(hero), intro = calm ? 1 : 0, queued = false;
  const drawHero = () => {
    queued = false;
    const [ctx, w, h] = paint;
    const small = w < 960;
    const t = Math.min(1, 0.12 + intro * 0.36 + (scrollY / h) * 0.75);
    sky(ctx, w, h, t, h * (small ? 0.62 : 0.72), w * (small ? 0.78 : 0.74), small ? w * 0.2 : Math.min(w * 0.13, h * 0.26));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(drawHero); } };
  addEventListener('scroll', () => { if (scrollY < hero.clientHeight) ask(); }, { passive: true });
  new ResizeObserver(() => { paint = fit(hero); drawHero(); }).observe(hero);
  if (!calm) {
    const start = performance.now();
    const rise = (now) => { const p = Math.min(1, (now - start) / 2600); intro = 1 - (1 - p) ** 3; drawHero(); if (p < 1) requestAnimationFrame(rise); };
    requestAnimationFrame(rise);
  }

  /* Especialidades */
  const tabs = $('.spec-tabs'), panel = $('.spec-panel');
  const showSpec = (name) => {
    const [text, list] = SPECS[name];
    const pro = TEAM.find((p) => p.specialty === name);
    const ul = make('ul');
    list.forEach((x) => ul.append(make('li', '', x)));
    const button = make('button', 'btn btn-dark', `Agendar ${name.toLowerCase()}`);
    button.type = 'button'; button.onclick = () => book({ specialty: name });
    panel.replaceChildren(make('p', '', text), ul, make('p', 'who', `${pro.name}, ${pro.registry}`), button);
    [...tabs.children].forEach((b) => b.setAttribute('aria-selected', b.textContent === name));
  };
  Object.keys(SPECS).forEach((name) => {
    const b = make('button', '', name);
    b.type = 'button'; b.setAttribute('role', 'tab'); b.onclick = () => showSpec(name);
    tabs.append(b);
    $('#rapido [name=specialty]').add(new Option(name));
  });
  showSpec('Cardiologia');

  /* Corpo clínico: enquanto não há fotos, cada retrato é uma hora do amanhecer */
  TEAM.forEach((p) => {
    const card = make('article', 'person');
    const canvas = make('canvas'); canvas.setAttribute('aria-hidden', 'true');
    const button = make('button', '', 'Ver horários'); button.type = 'button';
    button.setAttribute('aria-label', `Ver horários de ${p.name}`);
    button.onclick = () => book({ specialty: p.specialty, professionalId: p.id });
    card.append(canvas, make('h3', '', p.name), make('p', '', p.specialty), make('p', '', p.registry), button);
    $('#pessoas').append(card);
    const portrait = () => {
      const [ctx, w, h] = fit(canvas);
      sky(ctx, w, h, p.hour, h * 0.68, w * 0.5, w * 0.24);
      ctx.fillStyle = '#fff'; ctx.font = `${w * 0.17}px Marcellus, serif`; ctx.fillText(p.initials, w * 0.08, w * 0.2);
    };
    new ResizeObserver(portrait).observe(canvas);
    document.fonts.ready.then(portrait);
  });

  /* Portal dentro do celular, carregado só ao chegar perto */
  const frame = $('.phone iframe');
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    frame.src = frame.dataset.src; observer.disconnect();
  }, { rootMargin: '500px' }).observe(frame);

  /* Agendamento em quatro etapas */
  const form = $('#form');
  const pad = (n) => String(n).padStart(2, '0');
  const days = [];
  for (let d = new Date(), i = 1; days.length < 10; i += 1) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    if (x.getDay() % 6) days.push(x);
  }
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const TIMES = ['07:30', '08:30', '09:30', '10:30', '11:30', '13:30', '14:30', '15:30', '16:30', '17:30'];
  let step = 0;
  let pick = { specialty: '', service: '', professionalId: '', online: false, date: '', time: '' };

  function book(patch) {
    pick = { ...pick, service: '', professionalId: '', date: '', time: '', ...patch };
    step = pick.professionalId ? 2 : pick.specialty ? 1 : 0;
    render();
    $('#agendar').scrollIntoView();
  }
  const go = (n) => { step = n; render(); $('h3', form)?.focus(); };
  const option = (title, text, onclick) => {
    const b = make('button', 'option'); b.type = 'button';
    b.append(make('strong', '', title), make('span', '', text)); b.onclick = onclick; return b;
  };
  const chip = (label, pressed, onclick, small) => {
    const b = make('button', 'pick'); b.type = 'button';
    if (small) b.append(make('small', '', small));
    b.append(label); b.setAttribute('aria-pressed', pressed); b.onclick = onclick; return b;
  };
  const group = (className, children) => { const d = make('div', className); d.append(...children); return d; };
  const title = (text) => { const h = make('h3', '', text); h.tabIndex = -1; return h; };
  const back = () => { const b = make('button', 'back', 'Voltar'); b.type = 'button'; b.onclick = () => go(step - 1); return b; };
  const free = (day, id) => TIMES.filter((_, i) => (day.getDate() * 5 + i * 7 + id.length * 3) % 5 > 1);

  function render() {
    [...$('.steps').children].forEach((li, i) => { li.className = i === step ? 'on' : i < step ? 'ok' : ''; });
    if (step === 0) {
      form.replaceChildren(title('O que você procura?'), group('options', Object.entries(SPECS).map(([name, [, list]]) => option(name, list.slice(0, 3).join(', '), () => { pick.specialty = name; pick.service = ''; go(1); }))));
    }
    if (step === 1) {
      const list = TEAM.filter((p) => p.specialty === pick.specialty);
      form.replaceChildren(title('Com quem?'), group('options', list.map((p) => option(p.name, p.registry, () => { pick.professionalId = p.id; go(2); }))), back());
    }
    if (step === 2) {
      const day = days.find((d) => keyOf(d) === pick.date);
      const next = make('button', 'btn btn-dark', 'Continuar'); next.type = 'button';
      const error = make('p', 'error'); error.setAttribute('role', 'alert');
      next.onclick = () => (pick.date && pick.time ? go(3) : (error.textContent = pick.date ? 'Escolha um horário.' : 'Escolha um dia.'));
      form.replaceChildren(
        title('Quando fica melhor?'),
        ...(pick.service ? [] : [group('modes', [chip('No instituto', !pick.online, () => { pick.online = false; render(); }), chip('Por vídeo', pick.online, () => { pick.online = true; render(); })])]),
        group('days', days.map((d) => chip(`${d.getDate()}/${pad(d.getMonth() + 1)}`, keyOf(d) === pick.date, () => { pick.date = keyOf(d); pick.time = ''; render(); }, d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')))),
        ...(day ? [group('times', (pick.service ? ['07:00'] : free(day, pick.professionalId)).map((t) => chip(t, t === pick.time, () => { pick.time = t; render(); })))] : []),
        error, group('row', [next, back()]),
      );
    }
    if (step === 3) {
      const box = make('div'); box.style.display = 'contents';
      box.innerHTML = `<p class="summary"></p><div class="two"><label>Nome completo <input name="name" autocomplete="name"></label><label>WhatsApp <input name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="(62) 90000-0000"></label></div><label>Observação (opcional) <textarea name="notes" rows="2"></textarea></label><label class="consent"><input type="checkbox" name="consent"> Autorizo o uso destes dados para o agendamento.</label><p class="error" role="alert"></p>`;
      $('.summary', box).textContent = describe();
      const send = make('button', 'btn btn-dark', 'Pedir horário');
      form.replaceChildren(title('Seus dados'), box, group('row', [send, back()]));
    }
    if (step === 4) {
      const link = make('a', 'btn btn-dark', 'Ver o pedido na plataforma'); link.href = '../plataforma/#/solicitacoes';
      const again = make('button', 'back', 'Fazer outro pedido'); again.type = 'button'; again.onclick = () => book({ specialty: '' });
      form.replaceChildren(title('Pedido enviado'), make('p', 'summary', describe()), make('p', '', 'Nesta demonstração, o pedido fica só no seu navegador e aparece na plataforma do instituto.'), group('row', [link, again]));
    }
  }
  const describe = () => {
    const pro = TEAM.find((p) => p.id === pick.professionalId);
    const [, m, d] = pick.date.split('-');
    return `${pick.service || pick.specialty} com ${pro.name}, ${d}/${m} às ${pick.time}, ${pick.online ? 'por vídeo' : 'no instituto'}.`;
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    if (step !== 3) return;
    const f = form.elements;
    const fail = (text, field) => { $('.error', form).textContent = text; field?.focus(); };
    if (f.name.value.trim().split(/\s+/).length < 2) return fail('Escreva nome e sobrenome.', f.name);
    if (f.whatsapp.value.replace(/\D/g, '').length < 10) return fail('Confira o WhatsApp: faltam números. Use o DDD.', f.whatsapp);
    if (!f.consent.checked) return fail('Marque a autorização para continuar.', f.consent);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      localStorage.setItem(KEY, JSON.stringify([...saved, { name: f.name.value.trim(), whatsapp: f.whatsapp.value.trim(), notes: f.notes.value.trim(), service: pick.service || SPECS[pick.specialty][1][0], date: pick.date, time: pick.time, professionalId: pick.professionalId, online: pick.online }]));
    } catch {
      return fail('O navegador bloqueou o armazenamento. Tente fora do modo privado.');
    }
    go(4);
  };
  render();
  $('#rapido').onsubmit = (e) => { e.preventDefault(); const f = e.target.elements; book({ specialty: f.specialty.value, online: f.mode.value === 'video', professionalId: TEAM.find((p) => p.specialty === f.specialty.value).id }); };
  $('[data-service]').onclick = (e) => { e.preventDefault(); book({ specialty: 'Cardiologia', professionalId: 'otavio', service: 'Check-up executivo', online: false }); };
})();
