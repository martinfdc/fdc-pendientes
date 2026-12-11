(() => {
  const label = document.getElementById('offline');
  let generation = 0;
  function check(repair = false) {
    const id = ++generation;
    const worker = navigator.serviceWorker?.controller;
    const show = (text, ready = false) => {
      if (id !== generation) return;
      label.textContent = text;
      label.classList.toggle('ready', ready);
    };
    if (!worker) return show('Sin conexión no disponible');
    show('Verificando caché…');
    const channel = new MessageChannel();
    const timer = setTimeout(() => {
      channel.port1.close();
      show('Caché sin verificar · Reintentar');
    }, 12000);
    channel.port1.onmessage = ({data}) => {
      clearTimeout(timer);
      channel.port1.close();
      if (data === true) show('✓ Disponible sin conexión', true);
      else show('Caché incompleta · Reintentar');
    };
    worker.postMessage({type:'check-fdc', repair}, [channel.port2]);
  }
  const sw = navigator.serviceWorker;
  if (!sw) { check(); return; }
  let registration;
  const update = () => registration?.update().catch(() => {});
  sw.addEventListener('controllerchange', () => check(true));
  function start() {
    sw.register('./sw.js', {updateViaCache:'none'}).then(result => {
      registration = result;
      update();
      if (sw.controller) check(true);
      else {
        const timeout = setTimeout(() => check(), 12000);
        sw.ready.then(() => { clearTimeout(timeout); check(true); });
      }
    }).catch(() => check());
  }
  label.onclick = () => { if (sw.controller) { check(true); update(); } else start(); };
  addEventListener('online', () => { check(true); update(); });
  addEventListener('offline', () => check());
  addEventListener('pageshow', () => { if (sw.controller) check(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { check(true); update(); }
  });
  setInterval(() => { if (!document.hidden && sw.controller) check(); }, 60000);
  start();
})();

