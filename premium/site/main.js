(() => {
  const KEY = 'pacotes-clinicas:premium:solicitacoes';
  const $ = (s, el = document) => el.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TEAM = [
    { id: 'otavio', name: 'Dr. Otávio Lacerda', initials: 'OL', specialty: 'Cardiologia', registry: 'CRM-GO 00001 · RQE 00001', short: 'Dr. Otávio', photo: 'img/otavio.jpg',
      bio: 'Acompanha adultos com pressão alta, arritmia e histórico familiar de doença do coração.', cv: ["Residência em Cardiologia", "Título de especialista pela SBC", "Coordena o check-up do instituto"] },
    { id: 'marina', name: 'Dra. Marina Quintela', initials: 'MQ', specialty: 'Dermatologia', registry: 'CRM-GO 00002 · RQE 00002', short: 'Dra. Marina', photo: 'img/marina.jpg',
      bio: 'Cuida da prevenção do câncer de pele e do acompanhamento de pintas com imagem digital.', cv: ["Residência em Dermatologia", "Título de especialista pela SBD", "Aperfeiçoamento em dermatoscopia"] },
    { id: 'caio', name: 'Dr. Caio Bittencourt', initials: 'CB', specialty: 'Nutrologia', registry: 'CRM-GO 00003 · RQE 00003', short: 'Dr. Caio', photo: 'img/caio.jpg',
      bio: 'Investiga carências nutricionais, obesidade e alterações do metabolismo.', cv: ["Residência em Nutrologia", "Título de especialista pela ABRAN", "Atende em conjunto com a nutrição"] },
    { id: 'livia', name: 'Lívia Andrade', initials: 'LA', specialty: 'Nutrição', registry: 'CRN 00000', short: 'Lívia', photo: 'img/livia.jpg',
      bio: 'Monta planos alimentares possíveis, ajustados à rotina e aos exames de cada pessoa.', cv: ["Graduação em Nutrição", "Pós-graduação em nutrição clínica", "Atende no instituto e por vídeo"] },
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
  const setMenu = (open) => { nav.classList.toggle('open', open); top.classList.toggle('opened', open); menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = () => setMenu(false);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  const onScroll = () => top.classList.toggle('solid', scrollY > 90);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Etapas do check-up */
  const morning = [...document.querySelectorAll('.morning button')];
  morning.forEach((b) => (b.onclick = () => {
    morning.forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('.morning-detail').textContent = b.dataset.detail;
  }));

  /* Dúvidas: uma aberta por vez, também em navegadores sem <details name> */
  const faq = [...document.querySelectorAll('details[name=faq]')];
  faq.forEach((d) => d.addEventListener('toggle', () => d.open && faq.forEach((o) => o !== d && (o.open = false))));

  /* Botão fixo do celular: some onde já existe um botão de agendar */
  const near = new Set();
  const watch = new IntersectionObserver((list) => {
    list.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target)));
    $('.mobile-cta').classList.toggle('off', near.size > 0);
  });
  ['.quick', '#agendar', 'footer'].forEach((s) => watch.observe($(s)));

  /* Consentimento LGPD: nada é medido nesta demonstração, só a escolha fica guardada */
  const LGPD = 'pacotes-clinicas:premium:privacidade';
  const lgpd = $('.lgpd');
  let decided = true;
  try { decided = Boolean(localStorage.getItem(LGPD)); } catch { /* modo privado */ }
  // Aparece depois do início, para não cobrir a busca de horários.
  const ask = () => { if (!decided && scrollY > innerHeight * 0.6) { lgpd.hidden = false; document.body.classList.add('asking'); removeEventListener('scroll', ask); } };
  addEventListener('scroll', ask, { passive: true });
  lgpd.querySelectorAll('button').forEach((b) => (b.onclick = () => { try { localStorage.setItem(LGPD, b.dataset.lgpd); } catch { /* modo privado */ } lgpd.hidden = true; decided = true; document.body.classList.remove('asking'); }));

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
  });
  showSpec('Cardiologia');

  /* Lista de especialidades da busca: teclado completo, como num seletor nativo */
  const combo = $('.combo'), comboBtn = $('.combo-btn'), listbox = $('#lista-esp'), names = Object.keys(SPECS);
  let active = 0;
  const mark = (i) => {
    active = (i + names.length) % names.length;
    [...listbox.children].forEach((li, n) => li.classList.toggle('active', n === active));
    comboBtn.setAttribute('aria-activedescendant', `esp-${active}`);
  };
  const openList = (open) => {
    listbox.hidden = !open; comboBtn.setAttribute('aria-expanded', open);
    if (open) mark(names.indexOf($('[name=specialty]', combo).value)); else comboBtn.removeAttribute('aria-activedescendant');
  };
  const choose = (i) => {
    $('[name=specialty]', combo).value = names[i]; $('span', comboBtn).textContent = names[i];
    [...listbox.children].forEach((li, n) => li.setAttribute('aria-selected', n === i));
    openList(false);
  };
  names.forEach((name, i) => {
    const li = make('li'); li.id = `esp-${i}`; li.setAttribute('role', 'option');
    li.append(make('strong', '', name), make('span', '', TEAM.find((p) => p.specialty === name).name));
    li.onpointermove = () => active !== i && mark(i);
    li.onmousedown = (e) => e.preventDefault();
    li.onclick = () => choose(i);
    listbox.append(li);
  });
  choose(0);
  comboBtn.onclick = () => openList(listbox.hidden);
  comboBtn.onblur = () => openList(false);
  comboBtn.onkeydown = (e) => {
    const open = !listbox.hidden;
    const letter = names.findIndex((n, i) => i !== active && n.toLowerCase().startsWith(e.key.toLowerCase()));
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) open ? mark(active + (e.key === 'ArrowDown' ? 1 : -1)) : openList(true);
    else if (open && ['Home', 'End'].includes(e.key)) mark(e.key === 'Home' ? 0 : -1);
    else if (open && ['Enter', ' '].includes(e.key)) choose(active);
    else if (open && e.key === 'Escape') openList(false);
    else if (/^\p{L}$/u.test(e.key) && letter >= 0) { if (!open) openList(true); mark(letter); }
    else return;
    e.preventDefault();
  };

  /* Corpo clínico */
  const cv = $('.cv');
  cv.onclick = (e) => { if (e.target === cv) cv.close(); };
  TEAM.forEach((p) => {
    const card = make('article', 'person');
    const portrait = make('div', 'portrait');
    if (p.photo) { const img = new Image(); img.width = 800; img.height = 1000; img.loading = 'lazy'; img.src = p.photo; img.alt = `Retrato de ${p.name}`; portrait.append(img); }
    else { const mark = make('span', 'mark', p.initials); mark.setAttribute('aria-hidden', 'true'); portrait.append(mark); }
    portrait.append(make('p', 'bio', p.bio));
    const go = make('button', 'btn btn-dark', `Agendar com ${p.short} →`); go.type = 'button';
    go.onclick = () => book({ specialty: p.specialty, professionalId: p.id });
    const more = make('button', 'back', 'Ver currículo'); more.type = 'button'; more.setAttribute('aria-label', `Ver currículo de ${p.name}`);
    more.onclick = () => {
      const name = make('h3', '', p.name); name.id = 'cv-nome';
      const list = make('ul'); p.cv.forEach((x) => list.append(make('li', '', x)));
      const close = make('button', 'btn btn-dark', 'Fechar'); close.type = 'button'; close.onclick = () => cv.close();
      cv.replaceChildren(name, make('p', '', `${p.specialty} · ${p.registry}`), make('p', '', p.bio), list, make('small', '', 'Currículo de exemplo.'), close);
      cv.showModal();
    };
    card.append(portrait, make('h3', '', p.name), make('p', '', p.specialty), make('p', '', p.registry), go, more);
    $('#pessoas').append(card);
  });

  /* Portal dentro do celular, carregado só ao chegar perto */
  const frame = $('.phone iframe');
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    frame.src = frame.dataset.src; observer.disconnect();
  }, { rootMargin: '500px' }).observe(frame);

  /* Atalhos ao lado do celular: tocam no portal que está dentro dele */
  document.querySelectorAll('[data-portal]').forEach((b) => (b.onclick = async () => {
    if (!frame.src) frame.src = frame.dataset.src;
    let target;
    for (let i = 0; i < 60 && !target; i += 1) {
      target = frame.contentDocument?.querySelector(`[data-portal="${b.dataset.portal}"]`);
      if (!target) await new Promise((r) => setTimeout(r, 100));
    }
    if (!target) return;
    document.querySelectorAll('[data-portal]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (target.tagName === 'BUTTON' && target.getAttribute('aria-expanded') !== 'true') target.click();
    target.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    if (innerWidth < 960) $('.phone').scrollIntoView({ block: 'center' });
  }));

  /* Agendamento em quatro etapas */
  const form = $('#form');
  const pad = (n) => String(n).padStart(2, '0');
  const days = [];
  for (let d = new Date(), i = 1; days.length < 10; i += 1) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    if (x.getDay() % 6 && !['25/12', '1/1'].includes(`${x.getDate()}/${x.getMonth() + 1}`)) days.push(x);
  }
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const TIMES = ['07:30', '08:30', '09:30', '10:30', '11:30', '13:30', '14:30', '15:30', '16:30', '17:30'];
  let step = 0;
  let pick = { specialty: '', service: '', professionalId: '', online: false, date: '', time: '' };

  let fromHero = false;
  function book(patch) {
    fromHero = Boolean(patch.fromHero); delete patch.fromHero;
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

  const TITLES = ['Escolha a especialidade', 'Escolha o profissional', 'Escolha a data e o horário', 'Preencha seus dados', 'Pedido enviado'];
  $('#resumo-busca button').onclick = () => book({ specialty: '', online: false });
  function render() {
    $('.step-now p').textContent = step < 4 ? `Etapa ${step + 1} de 4: ${TITLES[step]}` : TITLES[4];
    $('.step-now b').style.width = `${Math.min(4, step + 1) * 25}%`;
    const pro = TEAM.find((p) => p.id === pick.professionalId);
    $('#resumo-busca').hidden = !(fromHero && pro && step >= 1 && step < 4);
    if (pro) $('#resumo-busca span').textContent = `${pick.specialty} · ${pick.online ? 'Por vídeo' : 'No instituto'} · ${pro.name}. Sua busca já preencheu duas etapas.`;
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
  $('#rapido').onsubmit = (e) => { e.preventDefault(); const f = e.target.elements; book({ fromHero: true, specialty: f.specialty.value, online: f.mode.value === 'video', professionalId: TEAM.find((p) => p.specialty === f.specialty.value).id }); };
  $('[data-service]').onclick = (e) => { e.preventDefault(); book({ specialty: 'Cardiologia', professionalId: 'otavio', service: 'Check-up executivo', online: false }); };
})();
