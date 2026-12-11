(() => {
  const input = document.getElementById('terrace-length');
  const output = document.getElementById('terrace-results');
  const fmt = n => n.toLocaleString('es-BO', {maximumFractionDigits: 3});
  const options = [
    [0.5, 'Escenario bajo las referencias citadas'],
    [1, 'RENISDA 2011 · ver alcance'],
    [1.5, 'Century · ver producto y soporte'],
    [2, 'Comparación · verificar sistema']
  ];
  function render() {
    const length = Number(input.value);
    if (input.value === '' || !input.checkValidity() || !Number.isFinite(length)) {
      output.textContent = 'Ingresá un recorrido entre 0 y 1000 m.';
      return;
    }
    output.innerHTML = options.map(([slope,note]) => `<div class="terrace-card${slope < 1 ? ' caution' : ''}"><strong>${fmt(slope)} %</strong><span>${fmt(slope*10)}‰ · ${fmt(slope*10)} por mil</span><span>${fmt(length*slope)} cm de caída</span><small>${note}</small><button type="button" data-slope="${slope}">Calcular ${fmt(slope)} %</button></div>`).join('');
    output.querySelectorAll('button').forEach(button => button.onclick = () => {
      const unit = document.getElementById('unit');
      unit.value = 'pct'; unit.dispatchEvent(new Event('change'));
      document.getElementById('dist').value = input.value;
      document.getElementById('direction').value = '-1';
      const slope = document.getElementById('slope');
      slope.value = button.dataset.slope; slope.dispatchEvent(new Event('input'));
      document.getElementById('calculator').scrollIntoView({behavior:'smooth'});
    });
    try { localStorage.setItem('fdc-terrace-length', input.value); } catch {}
  }
  try {
    const value = localStorage.getItem('fdc-terrace-length');
    if (value !== null && value !== '' && Number.isFinite(+value) && +value >= 0 && +value <= 1000) input.value = value;
  } catch {}
  input.addEventListener('input', render);
  render();

  let installPrompt;
  const button = document.getElementById('install-button');
  const status = document.getElementById('install-status');
  addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event; button.hidden = false;
  });
  button.onclick = async () => {
    if (!installPrompt) return;
    button.hidden = true;
    try { await installPrompt.prompt(); await installPrompt.userChoice; }
    catch { status.textContent = 'Usá el menú del navegador para instalar.'; }
    installPrompt = null;
  };
  const installed = () => {
    button.hidden = true; installPrompt = null;
    status.textContent = 'Pendientes está abierta o instalada como app en este navegador.';
  };
  addEventListener('appinstalled', installed);
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) installed();
})();
