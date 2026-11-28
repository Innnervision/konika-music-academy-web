/* Universe Invedors — Nine-Domain Interactive Core (SVG Icons, Nav, Domain Assistant, Real Forms) */
(function () {
  const ICONS = {
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    spark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg>',
    arrowUpRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    send: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
    copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  };

  window.UniverseNineDomain = {
    icons: ICONS,

    initNavigation() {
      const btn = document.getElementById('nd-menu-btn');
      const nav = document.getElementById('nd-nav-links');
      if (!btn || !nav) return;
      btn.innerHTML = ICONS.menu;

      const setOpen = (open) => {
        nav.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.innerHTML = open ? ICONS.close : ICONS.menu;
      };

      btn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
      nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) {
          setOpen(false);
          btn.focus();
        }
      });
    },

    initAssistant(config) {
      const { name, greeting, disclaimer, quickPrompts, resolveReply } = config;
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'nd-assistant-trigger';
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.innerHTML = `${ICONS.spark}<span>${name}</span>`;

      const panel = document.createElement('section');
      panel.className = 'nd-assistant-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', name);
      panel.innerHTML = `
        <div class="nd-assistant-head">
          <div>
            <strong>${name}</strong>
            <div style="font-size:12px;color:var(--muted);">${disclaimer}</div>
          </div>
          <button type="button" class="nd-menu-btn" style="display:inline-flex;" id="nd-ast-close" aria-label="Close ${name}">${ICONS.close}</button>
        </div>
        <div class="nd-assistant-body" id="nd-ast-body">
          <div class="nd-msg bot">
            <div>${greeting}</div>
            <div class="nd-assistant-chips">
              ${(quickPrompts || []).map((q) => `<button type="button" class="nd-chip-btn" data-prompt="${q.replace(/"/g, '&quot;')}">${q}</button>`).join('')}
            </div>
          </div>
        </div>
        <form class="nd-assistant-foot" id="nd-ast-form">
          <input class="nd-input" id="nd-ast-input" type="text" placeholder="Ask about verified pages or scope..." aria-label="Ask ${name}" required />
          <button type="submit" class="nd-btn nd-btn-primary" style="min-height:44px;padding:0 14px;" aria-label="Send">${ICONS.send}</button>
        </form>
      `;

      document.body.appendChild(panel);
      document.body.appendChild(trigger);

      const closeBtn = panel.querySelector('#nd-ast-close');
      const body = panel.querySelector('#nd-ast-body');
      const form = panel.querySelector('#nd-ast-form');
      const input = panel.querySelector('#nd-ast-input');

      const toggle = (open) => {
        const next = typeof open === 'boolean' ? open : !panel.classList.contains('is-open');
        panel.classList.toggle('is-open', next);
        trigger.setAttribute('aria-expanded', next ? 'true' : 'false');
        if (next) input.focus();
      };

      trigger.addEventListener('click', () => toggle());
      closeBtn.addEventListener('click', () => { toggle(false); trigger.focus(); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('is-open')) {
          toggle(false);
          trigger.focus();
        }
      });

      const handlePrompt = (text) => {
        const q = String(text || '').trim();
        if (!q) return;
        const u = document.createElement('div');
        u.className = 'nd-msg user';
        u.textContent = q;
        body.appendChild(u);

        const ans = resolveReply(q);
        const b = document.createElement('div');
        b.className = 'nd-msg bot';
        const p = document.createElement('div');
        p.textContent = ans.text;
        b.appendChild(p);
        if (Array.isArray(ans.links) && ans.links.length) {
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;';
          ans.links.forEach((lnk) => {
            const a = document.createElement('a');
            a.href = lnk.href;
            a.textContent = lnk.label;
            a.className = 'nd-chip-btn';
            a.style.textDecoration = 'none';
            if (lnk.href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
            wrap.appendChild(a);
          });
          b.appendChild(wrap);
        }
        body.appendChild(b);
        body.scrollTop = body.scrollHeight;
      };

      panel.querySelectorAll('.nd-chip-btn[data-prompt]').forEach((chip) => {
        chip.addEventListener('click', () => handlePrompt(chip.getAttribute('data-prompt')));
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value;
        input.value = '';
        handlePrompt(val);
      });
    },

    initLeadForm(formId, statusId, serviceName) {
      const form = document.getElementById(formId);
      const status = document.getElementById(statusId);
      if (!form || !status) return;

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = String(fd.get('name') || '').trim();
        const email = String(fd.get('email') || '').trim();
        const details = String(fd.get('message') || '').trim();
        const submitBtn = form.querySelector('button[type="submit"]');

        status.className = 'nd-status is-visible';
        if (!name || !email || !email.includes('@')) {
          status.classList.add('is-err');
          status.textContent = 'Please enter your name and a valid email address before submitting.';
          return;
        }

        if (submitBtn) submitBtn.disabled = true;
        status.textContent = 'Submitting enquiry to Universe Invedors intake...';

        const payload = {
          name,
          email,
          phone: String(fd.get('phone') || '').trim(),
          subject: `${serviceName} — ${String(fd.get('topic') || 'Enquiry')}`,
          service: serviceName,
          message: details || `Enquiry from ${window.location.hostname}`,
        };

        try {
          const res = await fetch('https://universeinvedors.tech/api/leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            const data = await res.json().catch(() => ({}));
            if (data && (data.success || data.ok || data.id)) {
              status.classList.add('is-ok');
              status.textContent = 'Enquiry submitted and logged. We will reply to your email directly.';
              form.reset();
              return;
            }
          }
          throw new Error(`HTTP ${res.status}`);
        } catch (_err) {
          const mailto = `mailto:contact@universeinvedors.tech?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\nPhone: ${payload.phone}\n\n${payload.message}`)}`;
          status.classList.add('is-err');
          status.innerHTML = `Direct API submission is unavailable from this preview origin. <a href="${mailto}" style="color:var(--accent);font-weight:700;">Open pre-filled email to contact@universeinvedors.tech</a>.`;
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    },
  };
})();
