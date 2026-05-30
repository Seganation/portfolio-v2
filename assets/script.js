/* ============================================
   PORTFOLIO — interactions + canvas FX
   ============================================ */

// -------- Custom cursor --------
(function initCursor() {
  if (matchMedia('(hover: none)').matches) return;
  const c = document.createElement('div');
  const t = document.createElement('div');
  c.className = 'cursor';
  t.className = 'cursor-trail';
  document.body.appendChild(t);
  document.body.appendChild(c);

  let mx = window.innerWidth/2, my = window.innerHeight/2;
  let tx = mx, ty = my;
  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    c.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  });
  function tick() {
    tx += (mx - tx) * 0.18;
    ty += (my - ty) * 0.18;
    t.style.transform = `translate(${tx}px, ${ty}px) translate(-50%,-50%)`;
    requestAnimationFrame(tick);
  }
  tick();

  const hoverSel = 'a, button, .btn, .proj, .tech-chip, .soc, .hero-name .ch, .contact-email, .nav .link';
  document.querySelectorAll(hoverSel).forEach(el => {
    el.addEventListener('mouseenter', () => { c.classList.add('hover'); t.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { c.classList.remove('hover'); t.classList.remove('hover'); });
  });
})();

// -------- Confetti / sticker canvas background --------
(function initConfetti() {
  const canvas = document.querySelector('.bg-canvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const COLORS = ['#FF2E93','#00D9FF','#C5FF3E','#FF6A1F','#B084FF','#FFD23F','#15101A'];
  const SHAPES = ['circle','triangle','square','star','squiggle','cross','ring'];

  const N = Math.min(Math.floor((W * H) / 22000), 70);
  const particles = [];
  for (let i = 0; i < N; i++) {
    particles.push(makeParticle());
  }
  function makeParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      size: 6 + Math.random() * 26,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.012,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      drift: Math.random() * Math.PI * 2,
      driftSpeed: 0.002 + Math.random() * 0.006,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      alpha: 0.5 + Math.random() * 0.45,
      stroke: Math.random() < 0.35,
    };
  }

  function drawShape(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    if (p.stroke) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
    } else {
      ctx.fillStyle = p.color;
    }
    const s = p.size;
    switch (p.shape) {
      case 'circle':
        ctx.beginPath();
        ctx.arc(0,0,s/2,0,Math.PI*2);
        p.stroke ? ctx.stroke() : ctx.fill();
        break;
      case 'ring':
        ctx.beginPath();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = p.color;
        ctx.arc(0,0,s/2,0,Math.PI*2);
        ctx.stroke();
        break;
      case 'triangle':
        ctx.beginPath();
        ctx.moveTo(0, -s/2);
        ctx.lineTo(s/2, s/2);
        ctx.lineTo(-s/2, s/2);
        ctx.closePath();
        p.stroke ? ctx.stroke() : ctx.fill();
        break;
      case 'square':
        if (p.stroke) ctx.strokeRect(-s/2,-s/2,s,s);
        else ctx.fillRect(-s/2,-s/2,s,s);
        break;
      case 'star': {
        const spikes = 5, outer = s/2, inner = s/4;
        ctx.beginPath();
        for (let i=0;i<spikes*2;i++) {
          const r = i%2===0 ? outer : inner;
          const a = (i/(spikes*2))*Math.PI*2 - Math.PI/2;
          const x = Math.cos(a)*r, y = Math.sin(a)*r;
          if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.closePath();
        p.stroke ? ctx.stroke() : ctx.fill();
        break;
      }
      case 'cross': {
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2.5, s*0.18);
        ctx.strokeStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(-s/2, -s/2); ctx.lineTo(s/2, s/2);
        ctx.moveTo(s/2, -s/2); ctx.lineTo(-s/2, s/2);
        ctx.stroke();
        break;
      }
      case 'squiggle': {
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2, s*0.15);
        ctx.strokeStyle = p.color;
        ctx.beginPath();
        const segs = 6;
        for (let i=0;i<=segs;i++) {
          const x = -s/2 + (s*i)/segs;
          const y = Math.sin(i*1.2) * (s*0.18);
          if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  let mx = W/2, my = H/2, mxv = 0, myv = 0, lastmx = mx, lastmy = my;
  window.addEventListener('mousemove', (e) => {
    mxv = e.clientX - lastmx;
    myv = e.clientY - lastmy;
    lastmx = e.clientX;
    lastmy = e.clientY;
    mx = e.clientX; my = e.clientY;
  });

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.drift += p.driftSpeed;
      p.x += p.vx + Math.sin(p.drift) * 0.4;
      p.y += p.vy + Math.cos(p.drift * 0.8) * 0.3;
      p.rot += p.vr;

      // mouse repulsion
      const dx = p.x - mx, dy = p.y - my;
      const d2 = dx*dx + dy*dy;
      if (d2 < 28000) {
        const d = Math.sqrt(d2) || 1;
        const f = (1 - d/170) * 1.6;
        p.x += (dx/d) * f;
        p.y += (dy/d) * f;
      }

      if (p.x < -40) p.x = W + 40;
      if (p.x > W + 40) p.x = -40;
      if (p.y < -40) p.y = H + 40;
      if (p.y > H + 40) p.y = -40;
      drawShape(p);
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

// -------- Hero name char wrapping --------
(function wrapHeroChars() {
  document.querySelectorAll('.hero-name .row').forEach((row, idx) => {
    const text = row.dataset.text;
    if (!text) return;
    const html = [...text].map(ch => {
      if (ch === ' ') return '<span class="gap"></span>';
      return `<span class="ch${idx===1?' r2':''}">${ch}</span>`;
    }).join('');
    row.innerHTML = html;
  });
  // random tilt
  document.querySelectorAll('.hero-name .ch').forEach(ch => {
    const tilt = (Math.random() - 0.5) * 4;
    ch.style.setProperty('--tilt', `${tilt}deg`);
  });
})();

// -------- Scroll reveal --------
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => io.observe(el));
})();

// -------- Copy email --------
(function initCopyEmail() {
  const btn = document.getElementById('copyEmail');
  if (!btn) return;
  const email = btn.dataset.email;
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(email);
    } catch (_) {}
    btn.classList.add('copied');
    setTimeout(() => btn.classList.remove('copied'), 1800);
    // confetti burst
    burstConfetti(e.clientX, e.clientY);
  });
})();

// -------- Confetti burst on demand --------
function burstConfetti(x, y) {
  const colors = ['#FF2E93','#00D9FF','#C5FF3E','#FF6A1F','#B084FF','#FFD23F'];
  const N = 26;
  for (let i = 0; i < N; i++) {
    const d = document.createElement('div');
    d.style.cssText = `
      position: fixed;
      left: ${x}px; top: ${y}px;
      width: ${6 + Math.random()*8}px;
      height: ${6 + Math.random()*8}px;
      background: ${colors[Math.floor(Math.random()*colors.length)]};
      border-radius: ${Math.random() < .5 ? '50%' : '2px'};
      pointer-events: none;
      z-index: 9998;
      transform: translate(-50%,-50%);
    `;
    document.body.appendChild(d);
    const angle = (Math.PI * 2 * i) / N + (Math.random()*.3);
    const dist = 80 + Math.random()*180;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    d.animate([
      { transform: 'translate(-50%,-50%) translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${tx}px, ${ty + 80}px) rotate(${Math.random()*720-360}deg)`, opacity: 0 }
    ], { duration: 900 + Math.random()*400, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => d.remove();
  }
}

// -------- Click anywhere -> small confetti --------
window.addEventListener('click', (e) => {
  // skip when on interactive things that already burst
  if (e.target.closest('#copyEmail')) return;
  burstConfetti(e.clientX, e.clientY);
});

// -------- Time/Status updater --------
(function initStatus() {
  const el = document.getElementById('liveClock');
  if (!el) return;
  function update() {
    const d = new Date();
    const offset = 3 * 60; // UTC+3
    const utc = d.getTime() + d.getTimezoneOffset() * 60000;
    const local = new Date(utc + offset * 60000);
    const hh = String(local.getHours()).padStart(2,'0');
    const mm = String(local.getMinutes()).padStart(2,'0');
    const ss = String(local.getSeconds()).padStart(2,'0');
    el.textContent = `${hh}:${mm}:${ss} UTC+3`;
  }
  update();
  setInterval(update, 1000);
})();

// -------- Tilt cards on mouse move --------
(function initTilt() {
  const cards = document.querySelectorAll('.proj, .about-card, .stat');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateX(${-py*4}deg) rotateY(${px*4}deg) translate(-6px,-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// -------- Konami-ish surprise: party mode on K key --------
window.addEventListener('keydown', (e) => {
  if (e.key === 'p' || e.key === 'P') {
    for (let i = 0; i < 60; i++) {
      setTimeout(() => burstConfetti(
        Math.random() * window.innerWidth,
        Math.random() * window.innerHeight * .8
      ), i * 30);
    }
  }
});
