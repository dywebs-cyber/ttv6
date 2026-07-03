
(() => {
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];
  const toast = $('[data-toast]');
  const vibrate = (ms=12) => { if ('vibrate' in navigator) navigator.vibrate(ms); };
  const showToast = (msg) => { if(!toast) return; toast.textContent = msg; toast.classList.add('show'); setTimeout(()=>toast.classList.remove('show'), 2400); };

  const header = $('[data-header]');
  const onScroll = () => header?.classList.toggle('scrolled', scrollY > 8);
  onScroll(); addEventListener('scroll', onScroll, {passive:true});

  const menuBtn = $('[data-menu-toggle]');
  const panel = $('[data-nav-panel]');
  menuBtn?.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    vibrate(14);
  });

  $$('[data-haptic], .btn, button, .nav-link').forEach(el => el.addEventListener('pointerdown', () => vibrate(8), {passive:true}));

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => { if(entry.isIntersecting){ entry.target.classList.add('visible'); io.unobserve(entry.target); } });
  }, {threshold:.12}) : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('visible'));

  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); showToast('Email copied'); vibrate(20); }
    catch { showToast(btn.dataset.copy); }
  }));

  const drawer = $('[data-support-drawer]');
  const openSupport = () => { drawer?.classList.add('open'); drawer?.setAttribute('aria-hidden','false'); vibrate(18); };
  const closeSupport = () => { drawer?.classList.remove('open'); drawer?.setAttribute('aria-hidden','true'); };
  $('[data-support-open]')?.addEventListener('click', openSupport);
  $('[data-support-close]')?.addEventListener('click', closeSupport);
  drawer?.addEventListener('click', e => { if(e.target === drawer) closeSupport(); });
  addEventListener('keydown', e => { if(e.key === 'Escape') closeSupport(); });

  $('[data-mini-chat]')?.addEventListener('submit', e => {
    e.preventDefault();
    const input = e.currentTarget.querySelector('input');
    const log = $('[data-chat-log]');
    const q = input.value.trim();
    if(!q) return;
    log.insertAdjacentHTML('beforeend', `<p><strong>You:</strong> ${escapeHtml(q)}</p><p><strong>DYW:</strong> For the fastest response, open a support ticket or email designyourweb.official@gmail.com.</p>`);
    input.value=''; showToast('Quick question noted'); vibrate(18);
  });

  $$('[data-smart-form]').forEach(form => {
    form.addEventListener('submit', () => {
      const btn = form.querySelector('button[type="submit"]');
      if(btn){ btn.disabled = true; btn.textContent = 'Sending…'; }
      try { localStorage.setItem('dyw-last-form', new Date().toISOString()); } catch {}
      vibrate(22);
    });
  });

  $('[data-demo-login]')?.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const code = String(data.get('code') || '').trim();
    if(code === 'DYW-DEMO-2026'){
      sessionStorage.setItem('dyw-demo-login','true');
      showToast('Demo access granted');
      vibrate([20,35,20]);
      setTimeout(()=>location.href='dashboard.html', 500);
    } else {
      showToast('Wrong demo code'); vibrate([40,30,40]);
    }
  });

  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  $$('.tilt-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  function escapeHtml(str){ return str.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
})();
