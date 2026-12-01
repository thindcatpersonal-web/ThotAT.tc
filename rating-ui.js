/* ThotAT.tc — the ⭐ button under a reply and its 5-star popup.
 * Shared rules live in ratings.js; this file only draws and collects the rating. */

(function (global) {
  'use strict';

  const LIKED = (global.ThotRatings && global.ThotRatings.LIKED_OPTIONS) || [];
  const LOST = (global.ThotRatings && global.ThotRatings.LOST_OPTIONS) || [];
  const RATE_INTENTS = new Set([
    'answer',
    'web',
    'deepsearch',
    'weather',
    'define',
    'math',
    'note',
    'image',
    'groq',
    'ai',
    'joke',
  ]);

  const rated = new Set();
  let handlers = { submit: null, toast: null };
  let current = null;
  let stars = 0;
  const liked = new Set();
  const lost = new Set();
  let busy = false;
  let listening = false;

  const escapeHtml = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function sourceOf(message) {
    const data = (message && message.data) || {};
    const site = data.site && typeof data.site === 'object' ? data.site : null;
    if (!site) return { domain: '', url: '', title: '' };
    return {
      domain: String(site.domain || ''),
      url: String(site.url || ''),
      title: String(site.title || ''),
    };
  }

  function eligible(message) {
    if (!message || message.role !== 'thot' || !message.id) return false;
    if (!message.intent || !RATE_INTENTS.has(message.intent)) return false;
    return true;
  }

  function button(message) {
    if (!eligible(message)) return '';
    const site = sourceOf(message);
    const done = rated.has(String(message.id));
    return `<button class="rate-btn${done ? ' rated' : ''}" type="button"${
      done ? ' disabled' : ''
    } data-rate-open="${escapeHtml(message.id)}" data-rate-domain="${escapeHtml(
      site.domain,
    )}" data-rate-url="${escapeHtml(site.url)}" data-rate-title="${escapeHtml(site.title)}">${
      done ? '✅ Rated' : '⭐ Rate this answer'
    }</button>`;
  }

  const optionsHtml = (list, group) =>
    list
      .map(
        (option) => `<label class="rating-option"><input type="checkbox" data-rate-group="${group}" value="${escapeHtml(
          option.id,
        )}" /><span>${escapeHtml(option.label)}</span></label>`,
      )
      .join('');

  function ensureModal() {
    if (document.getElementById('ratingModal')) return;
    const modal = document.createElement('div');
    modal.className = 'rating-modal hidden';
    modal.id = 'ratingModal';
    modal.innerHTML = `
      <div class="rating-card" role="dialog" aria-modal="true" aria-labelledby="ratingTitle">
        <div class="rating-head">
          <h2 id="ratingTitle">How was Thot's answer?</h2>
          <button class="rating-x" type="button" data-rate-cancel aria-label="Close">✕</button>
        </div>
        <p class="rating-sub" id="ratingSource"></p>
        <div class="rating-stars" id="ratingStars" role="radiogroup" aria-label="Stars out of five">
          ${[1, 2, 3, 4, 5]
            .map(
              (value) =>
                `<button class="rating-star" type="button" data-rate-star="${value}" role="radio" aria-checked="false" aria-label="${value} star${
                  value === 1 ? '' : 's'
                }">★</button>`,
            )
            .join('')}
        </div>
        <p class="rating-effect" id="ratingEffect">Pick a star to tell Thot how this answer was.</p>
        <div class="rating-questions hidden" id="ratingQuestions">
          <section>
            <h3>What gave us the 3 stars?</h3>
            <p class="rating-hint">Pick as many as you like.</p>
            <div class="rating-options">${optionsHtml(LIKED, 'liked')}</div>
          </section>
          <section>
            <h3>What made us lose 2 stars?</h3>
            <p class="rating-hint">Pick as many as you like.</p>
            <div class="rating-options">${optionsHtml(LOST, 'lost')}</div>
          </section>
        </div>
        <p class="rating-status" id="ratingStatus" role="status"></p>
        <div class="rating-actions">
          <button class="ghost-btn small" type="button" data-rate-cancel>Cancel</button>
          <button class="primary-btn small" type="button" data-rate-submit disabled>Submit rating</button>
        </div>
        <p class="rating-note">5 stars mostly uses the website that answered · 4 uses it 60% · 2 uses it 20% · 1 uses it 5%.</p>
      </div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', (event) => {
      if (event.target === modal) close();
    });
  }

  function $id(id) {
    return document.getElementById(id);
  }

  function activeDomain() {
    return (current && current.source && current.source.domain) || '';
  }

  function effectText() {
    const domain = activeDomain();
    const site = domain || 'that website';
    if (!stars) return 'Pick a star to tell Thot how this answer was.';
    if (stars === 5) return `Thot will mostly use ${site} and clarify answers with it.`;
    if (stars === 4) return `Thot will use ${site} about 60% of the time and look for a better website the rest.`;
    if (stars === 3) return 'Answer the two questions below — pick as many as you like.';
    if (stars === 2) return `Thot will use ${site} only 20% of the time.`;
    return `Thot will use ${site} only 5% of the time.`;
  }

  function renderStars() {
    const questions = $id('ratingQuestions');
    const submitBtn = document.querySelector('[data-rate-submit]');
    document.querySelectorAll('[data-rate-star]').forEach((star) => {
      const value = Number(star.dataset.rateStar);
      star.classList.toggle('on', value <= stars);
      star.setAttribute('aria-checked', String(value === stars));
    });
    if (questions) questions.classList.toggle('hidden', stars !== 3);
    if (submitBtn) submitBtn.disabled = busy || !stars;
    const effect = $id('ratingEffect');
    if (effect) effect.textContent = effectText();
  }

  function renderOptions() {
    document.querySelectorAll('[data-rate-group]').forEach((box) => {
      const set = box.dataset.rateGroup === 'liked' ? liked : lost;
      box.checked = set.has(box.value);
    });
  }

  function showStatus(message) {
    const status = $id('ratingStatus');
    if (status) status.textContent = String(message || '');
  }

  function setRated(id) {
    rated.add(String(id));
    document.querySelectorAll('.rate-btn').forEach((btn) => {
      if (btn.dataset.rateOpen !== String(id)) return;
      btn.classList.add('rated');
      btn.disabled = true;
      btn.textContent = '✅ Rated';
    });
  }

  function refresh(ids) {
    (Array.isArray(ids) ? ids : []).forEach((id) => rated.add(String(id)));
    document.querySelectorAll('.rate-btn').forEach((btn) => {
      if (!rated.has(String(btn.dataset.rateOpen))) return;
      btn.classList.add('rated');
      btn.disabled = true;
      btn.textContent = '✅ Rated';
    });
  }

  function open(btn) {
    ensureModal();
    current = {
      id: String(btn.dataset.rateOpen || ''),
      source: {
        domain: btn.dataset.rateDomain || '',
        url: btn.dataset.rateUrl || '',
        title: btn.dataset.rateTitle || '',
      },
    };
    stars = 0;
    liked.clear();
    lost.clear();
    busy = false;
    renderStars();
    renderOptions();
    showStatus('');

    const source = $id('ratingSource');
    if (source) {
      source.textContent = current.source.domain
        ? `This answer used ${current.source.domain}. Your rating changes how much Thot trusts it.`
        : 'This answer did not use a website, but your rating still shapes how Thot replies.';
    }

    const submitBtn = document.querySelector('[data-rate-submit]');
    if (submitBtn) {
      submitBtn.textContent = 'Submit rating';
      submitBtn.disabled = true;
    }
    $id('ratingModal').classList.remove('hidden');
    const firstStar = document.querySelector('[data-rate-star="1"]');
    if (firstStar) firstStar.focus();
  }

  function close() {
    const modal = $id('ratingModal');
    if (modal) modal.classList.add('hidden');
    current = null;
    busy = false;
  }

  async function submit() {
    if (!current || !stars || busy) return;
    busy = true;
    renderStars();
    const submitBtn = document.querySelector('[data-rate-submit]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving…';
    }
    showStatus('');

    const payload = {
      stars,
      liked: [...liked],
      lost: [...lost],
      source: current.source,
      messageId: current.id,
    };

    let result = null;
    try {
      result = handlers.submit ? await handlers.submit(payload) : null;
    } catch (error) {
      result = { ok: false, message: error && error.message };
    }

    busy = false;
    if (!result || !result.ok) {
      showStatus((result && result.message) || 'Could not save that rating.');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit rating';
      }
      return;
    }

    setRated(current.id);
    showStatus(result.message || 'Rating saved. Thank you!');
    if (handlers.toast) {
      try {
        handlers.toast(result.message || 'Rating saved. Thank you!');
      } catch {
        /* the page may be closing */
      }
    }
    if (submitBtn) submitBtn.textContent = 'Saved';
    setTimeout(close, 1200);
  }

  function onDocumentClick(event) {
    const openButton = event.target.closest('[data-rate-open]');
    if (openButton && !openButton.disabled) {
      open(openButton);
      return;
    }

    const star = event.target.closest('[data-rate-star]');
    if (star) {
      stars = Number(star.dataset.rateStar) || 0;
      renderStars();
      return;
    }

    const option = event.target.closest('[data-rate-group]');
    if (option) {
      const set = option.dataset.rateGroup === 'liked' ? liked : lost;
      if (option.checked) set.add(option.value);
      else set.delete(option.value);
      return;
    }

    if (event.target.closest('[data-rate-submit]')) {
      submit();
      return;
    }

    if (event.target.closest('[data-rate-cancel]')) close();
  }

  function onKeydown(event) {
    if (event.key === 'Escape') close();
  }

  function init(options = {}) {
    handlers = {
      submit: typeof options.submit === 'function' ? options.submit : null,
      toast: typeof options.toast === 'function' ? options.toast : null,
    };
    ensureModal();
    if (!listening) {
      document.addEventListener('click', onDocumentClick);
      document.addEventListener('keydown', onKeydown);
      listening = true;
    }
    refresh(options.rated || []);
  }

  global.ThotRating = { button, init, refresh, eligible, sourceOf };
})(window);
