/* ThotAT.tc — the Thot AI 2.3 rating engine, running in the browser.
 *
 * Five stars make Thot mostly use the website that answered. Four uses it about
 * 60% of the time, three opens the two extra questions, two uses it 20% and one
 * star uses it 5%. The rules are the same as the desktop app. */

(function (global) {
  'use strict';

  const MAX_HISTORY = 300;
  const DEFAULT_WEIGHT = 1;

  const STAR_USAGE = Object.freeze({ 1: 0.05, 2: 0.2, 4: 0.6, 5: 1 });

  const LIKED_OPTIONS = Object.freeze([
    { id: 'very-explanative', label: 'Very Explanative' },
    { id: 'quick-simple', label: 'Quick and Simple' },
    { id: 'no-bugs', label: 'No bugs' },
    { id: 'revealed-lot', label: 'Revealed a lot' },
    { id: 'cheap', label: 'It is Cheap' },
    { id: 'loved-voice', label: 'Loved the voice' },
  ]);

  const LOST_OPTIONS = Object.freeze([
    { id: 'not-explanative', label: 'Not Explanative' },
    { id: 'too-long', label: 'Too long and confusing' },
    { id: 'bugs', label: 'So much Bugs' },
    { id: 'knew-everything', label: 'Knew everything already' },
    { id: 'voice', label: 'THE VOICE!!!' },
    { id: 'mis-information', label: 'Mis-Information' },
  ]);

  const LIKED_IDS = new Set(LIKED_OPTIONS.map((option) => option.id));
  const LOST_IDS = new Set(LOST_OPTIONS.map((option) => option.id));

  const SUPPORT_MESSAGE =
    '🛠️ You told me my answer had bugs. Please meet Nathaniel, my creator, for help — ' +
    'tell him which answer went wrong and he will fix me.';

  function domainOf(value) {
    const text = String(value == null ? '' : value).trim();
    if (!text) return '';
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
      return url.hostname.replace(/^www\./i, '').toLowerCase().slice(0, 160);
    } catch {
      return '';
    }
  }

  function siteFrom(source) {
    if (!source) return { domain: '', url: '', title: '' };
    if (typeof source === 'string') {
      return {
        domain: domainOf(source),
        url: /^https?:\/\//i.test(source) ? source : '',
        title: '',
      };
    }
    const url = String(source.url || '');
    return {
      domain: String(source.domain || '') ? domainOf(source.domain) : domainOf(url),
      url,
      title: String(source.title || '').slice(0, 200),
    };
  }

  function clampWeight(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return DEFAULT_WEIGHT;
    return Math.max(0, Math.min(1, Math.round(number * 100) / 100));
  }

  function weightOf(weights, value) {
    const domain = domainOf(value);
    if (!domain) return DEFAULT_WEIGHT;
    if (!weights || typeof weights !== 'object') return DEFAULT_WEIGHT;
    if (!Object.prototype.hasOwnProperty.call(weights, domain)) return DEFAULT_WEIGHT;
    return clampWeight(weights[domain]);
  }

  function policyFor(state) {
    const source = state && typeof state === 'object' ? state : {};
    const weights = source.siteWeights && typeof source.siteWeights === 'object' ? source.siteWeights : {};
    const favourites = Array.isArray(source.favouriteSites) ? source.favouriteSites : [];
    const replyStyle = source.replyStyle;
    return {
      weights: { ...weights },
      favourites: favourites.map(domainOf).filter(Boolean),
      replyStyle: replyStyle === 'long' || replyStyle === 'short' ? replyStyle : 'normal',
      voiceVariation: Boolean(source.voiceVariation),
      lowCredit: Boolean(source.lowCreditMode),
    };
  }

  function weightFor(policy, value) {
    return weightOf(policy && policy.weights, value);
  }

  function isFavourite(policy, value) {
    const domain = domainOf(value);
    if (!domain) return false;
    if (policy && Array.isArray(policy.favourites) && policy.favourites.includes(domain)) return true;
    const weights = (policy && policy.weights) || {};
    if (!Object.prototype.hasOwnProperty.call(weights, domain)) return false;
    return clampWeight(weights[domain]) >= 0.95;
  }

  function shouldUseSite(policy, value, roll = Math.random()) {
    const weight = weightFor(policy, value);
    if (weight >= 1) return true;
    return Number(roll) < weight;
  }

  function preferSites(candidates, policy) {
    const list = Array.isArray(candidates) ? [...candidates] : [];
    const weights = (policy && policy.weights) || {};
    return list
      .map((candidate, index) => {
        const value = candidate && (candidate.url || candidate.domain);
        const domain = domainOf(value);
        return {
          candidate,
          index,
          // A website the user rated is tried before an unrated fallback, so
          // 4 stars actually means 60% of answers instead of "never".
          rated: domain && Object.prototype.hasOwnProperty.call(weights, domain) ? 1 : 0,
          favourite: isFavourite(policy, value) ? 1 : 0,
          weight: weightFor(policy, value),
        };
      })
      .sort((a, b) => b.rated - a.rated || b.favourite - a.favourite || b.weight - a.weight || a.index - b.index)
      .map((entry) => entry.candidate);
  }

  function validStars(value) {
    const stars = Math.round(Number(value));
    return Number.isFinite(stars) && stars >= 1 && stars <= 5 ? stars : 0;
  }

  function cleanChoice(list, allowed) {
    if (!Array.isArray(list)) return [];
    return [...new Set(list.map((item) => String(item || '').trim()).filter((item) => allowed.has(item)))];
  }

  function summaryFor({ stars, liked, lost, domain, weight }) {
    const site = domain ? ` ${domain}` : ' that website';
    if (stars === 5) return `⭐⭐⭐⭐⭐ Thank you! I will mostly use${site} from now on and clarify my answers with it.`;
    if (stars === 4) return `⭐⭐⭐⭐ I will use${site} about 60% of the time and look for a better website the rest.`;
    if (stars === 2) return `⭐⭐ I will use${site} only 20% of the time now.`;
    if (stars === 1) return `⭐ I will use${site} only 5% of the time now.`;

    const parts = [];
    if (liked.includes('very-explanative')) parts.push('use it more');
    if (liked.includes('quick-simple')) parts.push('keep the same simple style');
    if (liked.includes('cheap')) parts.push('use fewer credits');
    if (liked.includes('loved-voice')) parts.push('keep this voice');
    if (lost.includes('not-explanative')) parts.push('search a better website and write about 10 lines');
    if (lost.includes('too-long')) parts.push('write shorter answers');
    if (lost.includes('bugs')) parts.push('ask you to meet Nathaniel for help');
    if (lost.includes('knew-everything')) parts.push('look for a better website');
    if (lost.includes('voice')) parts.push('change the pitch and deepness of the voice');
    if (lost.includes('mis-information')) parts.push('use it only 20% of the time');

    const detail = parts.length ? parts.join(', ') : 'remember the rating';
    return `⭐⭐⭐ Noted — I will ${detail}.${
      domain ? ` (${domain} is now used ${Math.round(weight * 100)}% of the time.)` : ''
    }`;
  }

  /**
   * Applies one rating to the state object in place. The caller saves it.
   * @returns {object} { ok, message, support, supportMessage, ... }
   */
  function applyRating(state, payload = {}, now = Date.now()) {
    const stars = validStars(payload.stars);
    if (!stars) return { ok: false, message: 'Pick a rating from 1 to 5 stars first.' };
    if (!state || typeof state !== 'object') return { ok: false, message: 'I cannot save a rating right now.' };

    const source = siteFrom(payload.source);
    const liked = stars === 3 ? cleanChoice(payload.liked, LIKED_IDS) : [];
    const lost = stars === 3 ? cleanChoice(payload.lost, LOST_IDS) : [];
    const messageId = String(payload.messageId || '');
    const previous = Array.isArray(state.ratings) ? state.ratings : [];

    if (messageId) {
      const existing = previous.find((entry) => String((entry && entry.messageId) || '') === messageId);
      if (existing) {
        return { ok: false, alreadyRated: true, message: 'You already rated this answer. Thank you!' };
      }
    }

    const weights = { ...(state.siteWeights || {}) };
    const favourites = new Set((state.favouriteSites || []).map(domainOf).filter(Boolean));
    const existingStyle = state.replyStyle;
    let replyStyle = existingStyle === 'long' || existingStyle === 'short' ? existingStyle : 'normal';
    let voiceVariation = Boolean(state.voiceVariation);
    let lowCredit = Boolean(state.lowCreditMode);

    const domain = source.domain;
    const current = domain ? weightOf(weights, domain) : DEFAULT_WEIGHT;
    let weight = current;

    if (domain) {
      if (stars === 5) {
        weight = 1;
        favourites.add(domain);
      } else if (stars === 4) {
        weight = STAR_USAGE[4];
        favourites.delete(domain);
      } else if (stars === 3) {
        weight = current;
      } else {
        weight = STAR_USAGE[stars];
        favourites.delete(domain);
      }
    }

    if (stars === 3) {
      if (liked.includes('very-explanative') && domain) {
        weight = clampWeight(weight + 0.3);
        favourites.add(domain);
      }
      if (liked.includes('quick-simple') && domain) weight = clampWeight(weight + 0.15);
      if (liked.includes('no-bugs') && domain) weight = clampWeight(weight + 0.1);
      if (liked.includes('revealed-lot') && domain) {
        weight = clampWeight(weight + 0.35);
        favourites.add(domain);
      }
      if (liked.includes('cheap')) lowCredit = true;
      if (liked.includes('loved-voice')) voiceVariation = false;

      if (lost.includes('not-explanative')) {
        replyStyle = 'long';
        if (domain) weight = Math.min(weight, 0.5);
        if (domain) favourites.delete(domain);
      }
      if (lost.includes('too-long')) replyStyle = 'short';
      if (lost.includes('knew-everything') && domain) {
        weight = Math.min(weight, 0.5);
        favourites.delete(domain);
      }
      if (lost.includes('voice')) voiceVariation = true;
      if (lost.includes('mis-information') && domain) {
        weight = Math.min(weight, STAR_USAGE[2]);
        favourites.delete(domain);
      }
    }

    if (domain) {
      weights[domain] = clampWeight(weight);
      weight = weights[domain];
    }

    const entry = {
      id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      messageId,
      stars,
      liked,
      lost,
      domain,
      url: source.url,
      title: source.title,
      weight: domain ? weight : null,
      at: now,
    };

    const support = lost.includes('bugs');
    state.ratings = [...previous, entry].slice(-MAX_HISTORY);
    state.siteWeights = weights;
    state.favouriteSites = [...favourites];
    state.replyStyle = replyStyle;
    state.voiceVariation = voiceVariation;
    state.lowCreditMode = lowCredit;
    state.supportRequests = support
      ? Number(state.supportRequests || 0) + 1
      : Number(state.supportRequests || 0);

    return {
      ok: true,
      stars,
      domain,
      weight: domain ? weight : null,
      liked,
      lost,
      replyStyle,
      voiceVariation,
      lowCredit,
      support,
      supportMessage: support ? SUPPORT_MESSAGE : '',
      message: summaryFor({ stars, liked, lost, domain, weight }),
      entry,
    };
  }

  function ratedMessageIds(state) {
    const history = state && Array.isArray(state.ratings) ? state.ratings : [];
    return history.map((entry) => String((entry && entry.messageId) || '')).filter(Boolean);
  }

  function shapeAnswer(lines, style, extras = []) {
    const cleaned = (Array.isArray(lines) ? lines : [])
      .map((line) => String(line == null ? '' : line).trim())
      .filter(Boolean);
    if (!cleaned.length) return cleaned;
    if (style === 'short') {
      const first = cleaned[0];
      return [first.length > 240 ? `${first.slice(0, 237).trim()}…` : first];
    }
    if (style !== 'long') return cleaned;

    const out = [];
    for (const line of cleaned) {
      const sentences = line.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [line];
      for (const sentence of sentences) {
        if (out.length >= 6) break;
        const text = sentence.trim();
        if (text && !out.includes(text)) out.push(text);
      }
    }
    for (const extra of extras) {
      if (out.length >= 10) break;
      const text = String(extra || '').replace(/\s+/g, ' ').trim();
      if (text.length >= 25 && !out.includes(text)) out.push(text);
    }
    return out;
  }

  global.ThotRatings = {
    MAX_HISTORY,
    DEFAULT_WEIGHT,
    STAR_USAGE,
    LIKED_OPTIONS,
    LOST_OPTIONS,
    SUPPORT_MESSAGE,
    domainOf,
    siteFrom,
    weightOf,
    weightFor,
    isFavourite,
    policyFor,
    shouldUseSite,
    preferSites,
    shapeAnswer,
    applyRating,
    ratedMessageIds,
  };
})(window);
