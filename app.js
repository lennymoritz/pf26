/* ============================================================
   Dhruv Deva — Portfolio Interactions
   ============================================================ */

// --- Custom cursor with magnetic hover ---
(function () {
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  document.body.appendChild(cursor);

  let cx = window.innerWidth / 2;
  let cy = window.innerHeight / 2;
  let tx = cx, ty = cy;

  document.addEventListener('mousemove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
  });

  function tick() {
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  }
  tick();

  // Hover targets
  const hoverSel = 'a, button, .magnetic, [data-cursor]';
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest(hoverSel);
    if (t) {
      cursor.classList.add('hover');
      const label = t.getAttribute('data-cursor');
      if (label) {
        cursor.classList.add('label');
        cursor.setAttribute('data-label', label);
      }
    }
  });
  document.addEventListener('mouseout', (e) => {
    const t = e.target.closest(hoverSel);
    if (t) {
      cursor.classList.remove('hover', 'label');
      cursor.removeAttribute('data-label');
    }
  });

  // Magnetic effect for .magnetic elements
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
    el.style.transition = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
  });
})();

// --- Reveal on scroll ---
(function () {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal, .reveal-stagger').forEach((el) =>
      el.classList.add('is-visible')
    );
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );
  document.querySelectorAll('.reveal, .reveal-stagger').forEach((el) => io.observe(el));
})();

// --- Live time in nav ---
(function () {
  const el = document.querySelector('[data-time]');
  if (!el) return;
  function update() {
    const now = new Date();
    const opts = {
      timeZone: 'America/Toronto',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    };
    el.textContent = now.toLocaleTimeString('en-CA', opts) + ' TOR';
  }
  update();
  setInterval(update, 1000);
})();

// --- Side-scroll project carousel (drag + wheel) ---
(function () {
  const carousels = document.querySelectorAll('[data-carousel]');
  carousels.forEach((carousel) => {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    carousel.addEventListener('mousedown', (e) => {
      isDown = true;
      carousel.classList.add('dragging');
      startX = e.pageX - carousel.offsetLeft;
      scrollLeft = carousel.scrollLeft;
    });
    carousel.addEventListener('mouseleave', () => {
      isDown = false;
      carousel.classList.remove('dragging');
    });
    carousel.addEventListener('mouseup', () => {
      isDown = false;
      carousel.classList.remove('dragging');
    });
    carousel.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - carousel.offsetLeft;
      const walk = (x - startX) * 1.4;
      carousel.scrollLeft = scrollLeft - walk;
    });

    // Wheel converts vertical to horizontal
    carousel.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          carousel.scrollLeft += e.deltaY;
        }
      },
      { passive: false }
    );
  });
})();

// --- Before/After image comparison slider ---
(function () {
  const compares = document.querySelectorAll('[data-compare]');
  compares.forEach((root) => {
    const after = root.querySelector('.compare__layer--after');
    const handle = root.querySelector('.compare__handle');
    if (!after || !handle) return;

    let isDown = false;

    function setPos(clientX) {
      const rect = root.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));
      after.style.width = pct + '%';
      handle.style.left = pct + '%';
    }

    root.addEventListener('mousedown', (e) => {
      isDown = true;
      setPos(e.clientX);
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      setPos(e.clientX);
    });
    window.addEventListener('mouseup', () => { isDown = false; });

    // Touch
    root.addEventListener('touchstart', (e) => {
      isDown = true;
      setPos(e.touches[0].clientX);
    }, { passive: true });
    root.addEventListener('touchmove', (e) => {
      if (!isDown) return;
      setPos(e.touches[0].clientX);
    }, { passive: true });
    root.addEventListener('touchend', () => { isDown = false; });

    // Click anywhere on bar to jump
    root.addEventListener('click', (e) => {
      if (!isDown) setPos(e.clientX);
    });
  });
})();
