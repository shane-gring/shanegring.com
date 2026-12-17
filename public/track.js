/* Lead and intent events. Pushed to dataLayer, picked up by GTM, sent to GA4.
   GTM only loads on the production host (see the head snippet on each page), so
   every push here is a harmless no-op on localhost and on preview builds. */
(function () {
  var dl = (window.dataLayer = window.dataLayer || []);

  function push(name, params) {
    var payload = { event: name, page_path: window.location.pathname };
    if (params) {
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k)) payload[k] = params[k];
      }
    }
    dl.push(payload);
  }

  // Let page-level scripts (the Scan) fire events without repeating this.
  window.sgTrack = push;

  /* ── FIRST-TOUCH SOURCE ──────────────────────────────────────────────────
     Where this visitor first came from, kept for 30 days in localStorage
     (sg_src) so it survives the walk from the landing page to a checkout
     link, and a return visit. Set once and never overwritten until it
     expires: utm_* from the landing URL if present, otherwise the external
     referrer's hostname. A direct or internal landing stores nothing, so a
     later tagged or referred visit can still fill it. Storage blocked =
     falls back to this page's own URL and referrer. */
  var SRC_KEY = 'sg_src';
  var SRC_DAYS = 30;

  function qp(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec((window.location && window.location.search) || '');
    if (!m) return '';
    try {
      return decodeURIComponent(m[1].replace(/\+/g, ' '));
    } catch (err) {
      return '';
    }
  }

  function sourceFromThisPage() {
    var utm = {
      source: qp('utm_source'),
      medium: qp('utm_medium'),
      campaign: qp('utm_campaign'),
      content: qp('utm_content'),
      // Ad click ids: no utm_* of their own, but they mark a paid landing.
      click: qp('gclid') || qp('fbclid') || qp('li_fat_id')
    };
    if (utm.source || utm.medium || utm.campaign || utm.content || utm.click) return utm;

    var ref = '';
    try {
      ref = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, '');
    } catch (err) {}
    // Our own hosts don't count, checkout.shanegring.com included (a buyer
    // coming back from Stripe), and neither does Stripe itself.
    var self = String((window.location && window.location.hostname) || '').toLowerCase();
    var root = self.split('.').slice(-2).join('.');
    var ours = ref === root || ref.slice(-(root.length + 1)) === '.' + root || /(^|\.)stripe\.com$/.test(ref);
    if (ref && !ours) return { source: ref, medium: 'referral', campaign: '', content: '', click: '' };
    return null;
  }

  function firstTouch() {
    var store = null;
    try {
      store = window.localStorage;
    } catch (err) {}
    var now = Date.now();
    if (store) {
      try {
        var saved = JSON.parse(store.getItem(SRC_KEY) || 'null');
        if (saved && saved.exp > now) return saved;
      } catch (err) {}
    }
    var found = sourceFromThisPage();
    if (found && store) {
      found.exp = now + SRC_DAYS * 864e5;
      try {
        store.setItem(SRC_KEY, JSON.stringify(found));
      } catch (err) {}
    }
    return found;
  }

  var src = null;
  try {
    src = firstTouch();
  } catch (err) {}

  // Stripe allows only letters, digits, - and _ in client_reference_id, max
  // 200. Dots become dashes so a hostname stays readable; runs of _ collapse
  // so a value can't fake the __ separator.
  function clean(s) {
    return String(s || '').toLowerCase().replace(/[.\s]+/g, '-').replace(/[^a-z0-9_-]/g, '').replace(/_+/g, '_').slice(0, 60);
  }

  // source__campaign__content, the shape functions/lib/ga4-purchase.js splits
  // back apart. A referral source reads ref-<host>, e.g. ref-example-com.
  var srcParts = {
    checkout_source: (src && (src.medium === 'referral' ? 'ref-' : '') + clean(src.source || src.medium)) || 'direct',
    checkout_campaign: (src && clean(src.campaign)) || 'none',
    checkout_content: (src && clean(src.content || src.click)) || 'x'
  };
  var clientRef = [srcParts.checkout_source, srcParts.checkout_campaign, srcParts.checkout_content]
    .join('__')
    .slice(0, 200);

  /* Carry the source onto every Stripe link (Payment Links on buy.stripe.com
     and the custom checkout.shanegring.com domain): client_reference_id comes
     back on checkout.session.completed, and Payment Links record utm_* on the
     payment. utm_* already on a link are left alone. Runs once here: this
     script is deferred, so the page is parsed, and page scripts that read a
     link's href at click time (the LinkedIn handler on /handled) see this. */
  var CHECKOUT_LINKS = 'a[href*="buy.stripe.com"], a[href*="checkout.shanegring.com"]';
  var links = [];
  try {
    links = document.querySelectorAll(CHECKOUT_LINKS);
  } catch (err) {}
  for (var i = 0; i < links.length; i++) {
    try {
      var u = new URL(links[i].getAttribute('href'), window.location.href);
      u.searchParams.set('client_reference_id', clientRef);
      if (src) {
        var utm = { utm_source: src.source, utm_medium: src.medium, utm_campaign: src.campaign, utm_content: src.content };
        for (var k in utm) {
          if (utm[k] && !u.searchParams.has(k)) u.searchParams.set(k, String(utm[k]).slice(0, 100));
        }
      }
      links[i].setAttribute('href', u.toString());
    } catch (err) {}
  }

  // One generate_lead per completion per pageview, no matter how many times
  // the source (Tally postMessage, Cal callback) reports it.
  var firedLeads = {};
  function leadOnce(key, params) {
    if (firedLeads[key]) return;
    firedLeads[key] = true;
    push('generate_lead', params);
  }
  window.sgTrackLeadOnce = leadOnce;

  // All forms on the site are Tally embeds now (contact, read intake, the
  // three "inquiry" pages share one Tally form). Tally posts a message to
  // the parent window on real submission; this is what generate_lead should
  // track, not the FormSubmit hash-redirect this site used before the Tally
  // move — no page has set that hash since, so the old check never fired.
  var tallyForms = {
    'MepBpY': { form_name: 'contact', lead_source: 'contact_form' },
    'XxPXPO': { form_name: 'read_intake', lead_source: 'read_intake_form' },
    'yP5L50': { form_name: 'work_inquiry', lead_source: 'inquiry_form' }
  };
  window.addEventListener('message', function (e) {
    var data;
    try {
      data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
    } catch (err) {
      return;
    }
    if (!data || data.event !== 'Tally.FormSubmitted') return;
    var formId = data.payload && data.payload.formId;
    var known = formId && tallyForms[formId];
    if (known) leadOnce('tally_' + formId, known);
  });

  // Booking and checkout both leave the site, so the click is the only signal
  // for the external cal.com booking pages (session, map, install). The
  // index.html inline embed reports a real bookingSuccessful separately —
  // see the Cal.com block on that page.
  document.addEventListener('click', function (e) {
    var el = e.target;
    if (!el || typeof el.closest !== 'function') return;

    var booking = el.closest('a[href*="cal.com/shane-gring"], [data-cal-link]');
    if (booking) {
      var link = booking.getAttribute('data-cal-link') || booking.getAttribute('href') || '';
      push('book_call_click', { booking_type: link.split('/').pop(), link_url: link });
      return;
    }

    // Both hosts are Stripe: buy.stripe.com is the default Payment Link
    // domain (the Read), checkout.shanegring.com is the custom one (the
    // Session's block of four). Matching only the first meant every block
    // sale went untracked.
    var checkout = el.closest(CHECKOUT_LINKS);
    if (checkout) {
      push('begin_checkout', {
        link_url: checkout.getAttribute('href') || '',
        checkout_source: srcParts.checkout_source,
        checkout_campaign: srcParts.checkout_campaign,
        checkout_content: srcParts.checkout_content
      });
    }
  });
})();
