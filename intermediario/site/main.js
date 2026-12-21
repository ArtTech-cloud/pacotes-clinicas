(() => {
  const KEY = 'pacotes-clinicas:intermediario:solicitacoes';
  const $ = (s) => document.querySelector(s);
  const SERVICES = {
    clinica: [
      ['Consulta dermatológica', 'Avaliação completa da pele, do cabelo e das unhas, com diagnóstico e plano de cuidado.', '40 min'],
      ['Mapeamento de pintas', 'Dermatoscopia e registro fotográfico para acompanhar mudanças ao longo do tempo.', '50 min'],
      ['Acne e rosácea', 'Controle da inflamação e prevenção de marcas, com ajustes a cada retorno.', '40 min'],
      ['Queda de cabelo', 'Investigação da causa, exames quando preciso e acompanhamento da resposta.', '40 min'],
    ],
    cirurgica: [
      ['Biópsia de pele', 'Retirada de um pequeno fragmento para análise, com anestesia local.', '30 min'],
      ['Retirada de lesões', 'Remoção de cistos, pintas e outras lesões, com orientação sobre a cicatriz.', '60 min'],
      ['Crioterapia', 'Tratamento com frio para verrugas e algumas lesões causadas pelo sol.', '20 min'],
    ],
    estetica: [
      ['Toxina botulínica', 'Suaviza linhas de expressão. A indicação é definida em consulta.', '40 min'],
      ['Peeling químico', 'Renovação da pele para manchas, textura e marcas de acne.', '40 min'],
      ['Tratamento de manchas', 'Combinação de cuidados em casa e em consultório, conforme o tipo de mancha.', '40 min'],
    ],
  };

  /* Menu */
  const nav = $('#nav');
  const menu = $('.menu');
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = () => setMenu(false);

  /* Atendimentos */
  const select = $('[name=service]');
  Object.values(SERVICES).flat().forEach(([name]) => select.add(new Option(name)));
  const show = (area) => {
    $('#lista').replaceChildren(...SERVICES[area].map(([name, text, time]) => {
      const row = document.createElement('article');
      row.className = 'service';
      row.innerHTML = '<h3></h3><p></p><span></span><button type="button">Agendar</button>';
      row.children[0].textContent = name;
      row.children[1].textContent = text;
      row.children[2].textContent = time;
      row.children[3].setAttribute('aria-label', `Agendar ${name}`);
      row.children[3].onclick = () => { select.value = name; $('#agendar').scrollIntoView(); };
      return row;
    }));
    document.querySelectorAll('[data-area]').forEach((t) => t.setAttribute('aria-selected', t.dataset.area === area));
  };
  document.querySelectorAll('[data-area]').forEach((t) => (t.onclick = () => show(t.dataset.area)));
  show('clinica');

  /* Agendamento: próximos dias úteis e horários ainda livres (exemplo) */
  const pad = (n) => String(n).padStart(2, '0');
  const days = [];
  for (let d = new Date(), i = 1; days.length < 8; i += 1) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    if (x.getDay() % 6) days.push(x);
  }
  const TIMES = ['08:30', '09:30', '10:30', '11:30', '14:30', '15:30', '16:30', '17:30'];
  const chosen = { date: '', time: '' };
  const press = (box, button) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button));
  const drawTimes = (day) => {
    chosen.time = '';
    $('#horas').replaceChildren(...TIMES.filter((_, i) => (day.getDate() * 7 + i * 5) % 3).map((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', false);
      b.onclick = () => { chosen.time = t; press($('#horas'), b); };
      return b;
    }));
  };
  const drawDays = () => {
    $('#dias').replaceChildren(...days.map((day) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<small>${day.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</small>${day.getDate()}/${pad(day.getMonth() + 1)}`;
      b.setAttribute('aria-label', day.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));
      b.onclick = () => { chosen.date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`; press($('#dias'), b); drawTimes(day); };
      return b;
    }));
    $('#dias').firstChild.click();
  };
  drawDays();

  const form = $('#form');
  const fail = (text, field) => { $('.error').textContent = text; field?.focus(); };
  form.onsubmit = (event) => {
    event.preventDefault();
    const f = form.elements;
    if (!chosen.time) return fail('Escolha um horário.', $('#horas button'));
    if (f.name.value.trim().split(/\s+/).length < 2) return fail('Escreva nome e sobrenome.', f.name);
    if (f.whatsapp.value.replace(/\D/g, '').length < 10) return fail('Confira o WhatsApp: faltam números. Use o DDD.', f.whatsapp);
    if (!f.consent.checked) return fail('Marque a autorização para continuar.', f.consent);
    const request = { name: f.name.value.trim(), whatsapp: f.whatsapp.value.trim(), service: f.service.value, notes: f.notes.value.trim(), ...chosen };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      localStorage.setItem(KEY, JSON.stringify([...saved, request]));
    } catch {
      return fail('O navegador bloqueou o armazenamento. Tente fora do modo privado.');
    }
    fail('');
    $('#resumo').textContent = `${request.service}, ${request.date.split('-').reverse().slice(0, 2).join('/')} às ${request.time}.`;
    form.hidden = true; $('#feito').hidden = false; $('#feito').focus();
  };
  $('#outro').onclick = () => { form.reset(); drawDays(); form.hidden = false; $('#feito').hidden = true; };

  /* Botão fixo do celular: some no início e no formulário, onde já há um botão */
  const visible = new Set();
  const watch = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    $('.mobile-cta').classList.toggle('off', visible.size > 0);
  });
  ['.hero', '#agendar', 'footer'].forEach((s) => watch.observe($(s)));

  /* Relevo da pele: curvas de nível que cedem ao toque do ponteiro */
  const canvas = $('#relevo');
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, target = [0, 0, 0], at = [0, 0, 0], frame = 0;
  const wave = (a, r) => Math.sin(a * 3 + r * 0.009) * 0.09 + Math.sin(a * 5 - r * 0.014 + 1) * 0.05 + Math.sin(a * 2 + r * 0.004 + 4) * 0.13;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const small = w < 860;
    const cx = small ? w * 0.62 : w * 0.74, cy = small ? 150 : h * 0.48;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, small ? 210 : 420);
    glow.addColorStop(0, '#f4b99c'); glow.addColorStop(0.35, '#f8d9ca'); glow.addColorStop(1, 'rgba(236,239,250,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    const step = small ? 13 : 19, count = small ? 24 : 40;
    for (let i = 1; i < count; i += 1) {
      const r = i * step;
      ctx.beginPath();
      for (let k = 0; k <= 160; k += 1) {
        const a = (k / 160) * Math.PI * 2;
        const d = r * (1 + wave(a, r));
        let x = cx + Math.cos(a) * d * 1.08, y = cy + Math.sin(a) * d * 0.92;
        const dx = x - at[0], dy = y - at[1], push = Math.exp(-(dx * dx + dy * dy) / 9000) * 26 * at[2], len = Math.hypot(dx, dy) || 1;
        x += (dx / len) * push; y += (dy / len) * push;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `rgba(53,67,189,${Math.max(0.05, 0.62 - i / count * 0.6)})`;
      ctx.lineWidth = i % 5 ? 1 : 1.8;
      ctx.stroke();
    }
  };
  const tick = () => {
    at = at.map((v, i) => v + (target[i] - v) * 0.12);
    draw();
    frame = Math.abs(target[2] - at[2]) + Math.abs(target[0] - at[0]) + Math.abs(target[1] - at[1]) > 0.3 ? requestAnimationFrame(tick) : 0;
  };
  const size = () => {
    const box = canvas.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio);
    w = box.width; h = box.height; canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); draw();
  };
  if (!calm) {
    const hero = $('.hero');
    hero.onpointermove = (e) => { const b = canvas.getBoundingClientRect(); target = [e.clientX - b.left, e.clientY - b.top, 1]; if (!at[2]) at = [target[0], target[1], 0]; frame ||= requestAnimationFrame(tick); };
    hero.onpointerleave = () => { target = [target[0], target[1], 0]; frame ||= requestAnimationFrame(tick); };
  }
  new ResizeObserver(size).observe(canvas);
})();
