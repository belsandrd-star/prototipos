/* Cadastre seu pagamento — protótipo navegável (sem build, sem dependências) */
(() => {
  const DIAS = [5, 8, 10, 15, 20]; // dias do teste; a confirmar por plano e cidade
  const SCENARIOS = {
    inicial: {},
    debito: { pagamento: 'debito', dia: '20', recebimento: 'correio' },
    boleto: { pagamento: 'boleto', dia: '20', recebimento: 'email' },
    'editar-email': { pagamento: 'boleto', dia: '20', recebimento: 'email' },
  };
  const $ = (id) => document.getElementById(id);
  const form = $('step');
  const banco = $('banco'), agencia = $('agencia'), conta = $('conta'), digito = $('digito');
  const inputs = [agencia, conta, digito];
  const email = $('email'), EMAIL_DADOS = 'nome@exemplo.com'; // vem da etapa de dados pessoais
  const EMAIL_ERRO = 'Digite um e-mail completo, como nome@exemplo.com.';
  let emailFatura = EMAIL_DADOS, editando = false;

  $('days').innerHTML = DIAS.map((d) =>
    `<label class="option option--day"><input type="radio" name="dia" value="${d}"><span class="radio" aria-hidden="true"></span><span class="option__title">Dia ${d}</span></label>`).join('');

  const value = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value || '';

  /* ---------- Mostrar cada bloco só quando é necessário ---------- */
  function reveal(id, open) {
    const el = $(id);
    if (el.classList.contains('is-open') === open) return;
    el.classList.remove('is-settled'); // corta o conteúdo só durante a animação
    el.classList.toggle('is-open', open);
    el.inert = !open;
    clearTimeout(el._t);
    if (open) el._t = setTimeout(() => el.classList.add('is-settled'), 300);
  }

  function contaValida() {
    return Boolean(banco.value) && agencia.value.length === 4 && conta.value.length > 0 && digito.value.length === 1;
  }

  const emailValido = () => !editando || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());

  function update() {
    const pagamento = value('pagamento'), dia = value('dia'), recebimento = value('recebimento');
    reveal('reveal-conta', pagamento === 'debito');
    reveal('reveal-email', recebimento === 'email');
    reveal('reveal-endereco', recebimento === 'correio');
    reveal('reveal-faturas', Boolean(dia));
    $('avancar').disabled = !(pagamento && dia && recebimento && (pagamento !== 'debito' || contaValida()) && (recebimento !== 'email' || emailValido()));
  }

  /* ---------- Campos: o erro só aparece ao sair do campo ---------- */
  function setError(el, message) {
    el.closest('.field').classList.toggle('is-error', Boolean(message));
    el.setAttribute('aria-invalid', String(Boolean(message)));
    $(`${el.id}-erro`).textContent = message;
  }
  const syncLabel = (el) => el.closest('.field').classList.toggle('is-filled', Boolean(el.value));

  inputs.forEach((el) => el.addEventListener('input', () => {
    el.value = el === digito ? el.value.replace(/[^0-9a-z]/gi, '').toUpperCase() : el.value.replace(/\D/g, '');
    syncLabel(el);
    if (el === agencia) setError(agencia, '');
    update();
  }));
  agencia.addEventListener('blur', () => {
    if (agencia.value && agencia.value.length < 4) setError(agencia, 'Digite os 4 números da agência.');
  });
  email.addEventListener('input', () => { syncLabel(email); setError(email, ''); update(); });
  email.addEventListener('blur', () => {
    if (editando && !emailValido()) setError(email, EMAIL_ERRO);
  });

  /* ---------- E-mail da fatura: vem dos dados pessoais, com Editar ao lado ---------- */
  function editarEmail(on) {
    editando = on;
    $('email-leitura').hidden = on;
    $('email-campo').hidden = !on;
    $('email-acao').textContent = on ? 'Salvar' : 'Editar';
    $('email-acao').setAttribute('aria-label', `${on ? 'Salvar' : 'Editar'} e-mail da fatura`);
    $('email-atual').textContent = emailFatura;
    if (on) { email.value = emailFatura; syncLabel(email); }
    setError(email, '');
    update();
  }
  function salvarEmail() {
    if (!emailValido()) return false;
    emailFatura = email.value.trim();
    editarEmail(false);
    return true;
  }
  $('email-acao').addEventListener('click', () => {
    if (!editando) { editarEmail(true); email.focus(); }
    else if (salvarEmail()) $('email-acao').focus();
    else { setError(email, EMAIL_ERRO); email.focus(); }
  });
  email.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); $('email-acao').click(); }
    if (e.key === 'Escape') { editarEmail(false); $('email-acao').focus(); }
  });
  form.addEventListener('change', update);

  /* ---------- Avançar e editar ---------- */
  function showSummary(done) {
    $('step-form').hidden = done;
    $('step-summary').hidden = !done;
    $('avancar').hidden = done;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if ($('avancar').disabled || $('avancar').hidden) return;
    if (value('recebimento') === 'email' && editando) salvarEmail(); // Avançar também salva
    $('sum-pagamento').textContent = value('pagamento') === 'debito' ? `Débito em conta, ${banco.value}` : 'Boleto bancário';
    $('sum-dia').textContent = `Dia ${value('dia')}`;
    $('sum-recebimento').textContent = value('recebimento') === 'email' ? `Por e-mail, ${emailFatura}` : 'Por correio';
    showSummary(true);
    $('step-title').focus();
    window.scrollTo({ top: 0 });
  });
  $('editar').addEventListener('click', () => { showSummary(false); $('step-title').focus(); });

  /* ---------- Itens ainda não desenhados ---------- */
  let toastTimer;
  document.querySelectorAll('[data-todo]').forEach((b) => b.addEventListener('click', () => {
    $('toast').textContent = b.dataset.todo;
    $('toast').classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('is-visible'), 4000);
  }));

  /* ---------- Cenários ---------- */
  const toggle = $('scenario-toggle'), panel = $('scenario-panel');
  const openPanel = (open) => { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); };
  function apply(name) {
    const s = SCENARIOS[name] || SCENARIOS.inicial;
    form.reset();
    [...inputs, email].forEach(syncLabel);
    setError(agencia, '');
    emailFatura = EMAIL_DADOS;
    editarEmail(name === 'editar-email');
    Object.entries(s).forEach(([k, v]) => { form.querySelector(`input[name="${k}"][value="${v}"]`).checked = true; });
    panel.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scenario === name)));
    showSummary(false);
    update();
  }
  toggle.addEventListener('click', () => openPanel(panel.hidden));
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-scenario]');
    if (!b) return;
    apply(b.dataset.scenario);
    openPanel(false);
    toggle.focus();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); toggle.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) openPanel(false); });

  const asked = new URLSearchParams(location.search).get('cenario');
  apply(Object.hasOwn(SCENARIOS, asked || '') ? asked : 'inicial');
})();
