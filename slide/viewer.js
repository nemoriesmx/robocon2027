// Local slide viewer. Keys: → / PageDown / Space next, ← / PageUp previous, Home / End,
// a number then Enter to jump, F fullscreen, N notes, P presenter window, M the 3D page.
// The presenter window (index.html?nguoinoi) and the main window follow each other through a BroadcastChannel.
(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  const S = [...stage.children].filter(e => e.tagName === 'SECTION');
  const N = S.length;
  const presenter = new URLSearchParams(location.search).has('nguoinoi');
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel(window.DECK_CHANNEL || 'robocon-slide') : null;
  let cur = -1, typed = '';

  if (presenter) {
    document.body.classList.add('presenter');
    document.title = 'Người nói · ' + document.title;
    const pp = document.createElement('div');
    pp.id = 'pp';
    pp.innerHTML = '<div class="clock"><span id="tm">00:00</span><button id="tmr">Đặt lại giờ</button></div>' +
      '<div class="lbl">Đang chiếu</div><div class="now" id="ppNow"></div>' +
      '<div class="txt" id="ppTxt"></div><div class="next" id="ppNext"></div>';
    document.body.appendChild(pp);
    let t0 = Date.now();
    $('tmr').onclick = () => { t0 = Date.now(); };
    setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      $('tm').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 500);
    $('bPres').style.display = 'none';
  }

  function fit() {
    let W = innerWidth, H = innerHeight, x0 = 0;
    if (presenter) { W = innerWidth * 0.6 - 32; x0 = 16; }
    const s = Math.min(W / 1920, H / 1080);
    const x = x0 + (W - 1920 * s) / 2, y = (H - 1080 * s) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }

  function show(i, from) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur) return;
    if (cur >= 0) S[cur].classList.remove('on');
    cur = i;
    S[cur].classList.add('on');
    $('pg').textContent = `${cur + 1} / ${N}`;
    $('notes').textContent = DECK.notes[cur] || '(không có ghi chú)';
    if (presenter) {
      $('ppNow').textContent = `${cur + 1}. ${DECK.titles[cur]}`;
      $('ppTxt').textContent = DECK.notes[cur] || '(không có ghi chú)';
      $('ppNext').textContent = cur + 1 < N ? `Tiếp theo: ${cur + 2}. ${DECK.titles[cur + 1]}` : 'Slide cuối.';
    }
    history.replaceState(null, '', location.pathname + location.search + '#' + (cur + 1));
    if (bc && from !== 'bc') bc.postMessage(cur);
  }

  const go = d => show(cur + d);
  if (bc) bc.onmessage = e => show(e.data, 'bc');

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (/^[0-9]$/.test(k)) { typed += k; return; }
    if (k === 'Enter' && typed) { show(parseInt(typed, 10) - 1); typed = ''; return; }
    typed = '';
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); go(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(-1); }
    else if (k === 'Home') show(0);
    else if (k === 'End') show(N - 1);
    else if (k === 'f' || k === 'F') full();
    else if (k === 'n' || k === 'N') document.body.classList.toggle('shownotes');
    else if (k === 'p' || k === 'P') openPresenter();
    else if (k === 'm' || k === 'M') location.href = '../index.html';
  });

  function full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }
  function openPresenter() {
    if (presenter) return;
    window.open(location.pathname + '?nguoinoi#' + (cur + 1), 'nguoinoi', 'width=1280,height=760');
  }

  $('bPrev').onclick = () => go(-1);
  $('bNext').onclick = () => go(1);
  $('bFull').onclick = full;
  $('bNotes').onclick = () => document.body.classList.toggle('shownotes');
  $('bPres').onclick = openPresenter;

  // hide the controls when the mouse rests
  let idle;
  const wake = () => { $('hud').classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => $('hud').classList.add('idle'), 2500); };
  addEventListener('mousemove', wake);
  wake();

  addEventListener('resize', fit);
  addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n) show(n - 1); });
  fit();
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
