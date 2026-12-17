// Tests for track.js's first-touch source: utm_* or the external referrer is
// kept in localStorage and carried onto Stripe links (client_reference_id +
// utm_*) and the begin_checkout event. Same vm sandbox approach as
// track-lead-events.test.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = readFileSync(resolve(ROOT, 'public/track.js'), 'utf8');
const LINK = 'https://checkout.shanegring.com/b/4gM14ma9J3ZSarIcaDfbq08';

function memoryStorage(seed = {}) {
  const data = { ...seed };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
}

function load({ url, referrer = '', storage = memoryStorage(), href = LINK }) {
  const u = new URL(url);
  const link = {
    href,
    getAttribute(name) { return name === 'href' ? this.href : null; },
    setAttribute(name, v) { if (name === 'href') this.href = v; },
  };
  const listeners = { click: [], message: [] };
  const sandbox = {
    URL,
    Date,
    JSON,
    window: {
      dataLayer: [],
      localStorage: storage,
      location: { pathname: u.pathname, search: u.search, hostname: u.hostname, href: u.href },
      addEventListener(type, h) { (listeners[type] ||= []).push(h); },
    },
    document: {
      referrer,
      querySelectorAll: () => [link],
      addEventListener(type, h) { (listeners[type] ||= []).push(h); },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox);
  return { sandbox, link, storage, listeners };
}

function clickCheckout({ sandbox, link, listeners }) {
  const closest = (sel) => (sel.indexOf('checkout.shanegring.com') !== -1 ? link : null);
  for (const h of listeners.click) h({ target: { closest } });
  return sandbox.window.dataLayer.filter((e) => e.event === 'begin_checkout');
}

test('an external referrer becomes ref-<host> on the Stripe link and begin_checkout', () => {
  const env = load({ url: 'https://shanegring.com/handled', referrer: 'https://www.imaginethattherapy.com/about' });
  const out = new URL(env.link.href);
  assert.equal(out.searchParams.get('client_reference_id'), 'ref-imaginethattherapy-com__none__x');
  assert.equal(out.searchParams.get('utm_source'), 'imaginethattherapy.com');
  assert.equal(out.searchParams.get('utm_medium'), 'referral');
  const events = clickCheckout(env);
  assert.equal(events.length, 1);
  assert.equal(events[0].checkout_source, 'ref-imaginethattherapy-com');
});

test('the first touch survives a later internal page and wins over a later source', () => {
  const storage = memoryStorage();
  load({ url: 'https://shanegring.com/?utm_source=linkedin&utm_medium=paid&utm_campaign=Handled Q4', storage });
  const later = load({ url: 'https://shanegring.com/handled', referrer: 'https://shanegring.com/', storage });
  const out = new URL(later.link.href);
  assert.equal(out.searchParams.get('client_reference_id'), 'linkedin__handled-q4__x');
  assert.equal(out.searchParams.get('utm_campaign'), 'Handled Q4');
  const other = load({ url: 'https://shanegring.com/handled', referrer: 'https://example.org/', storage });
  assert.equal(new URL(other.link.href).searchParams.get('utm_source'), 'linkedin');
});

test('a direct visit stores nothing and reads direct', () => {
  const env = load({ url: 'https://shanegring.com/handled' });
  assert.equal(new URL(env.link.href).searchParams.get('client_reference_id'), 'direct__none__x');
  assert.equal(new URL(env.link.href).searchParams.has('utm_source'), false);
  assert.deepEqual(env.storage.data, {});
});

test('an expired first touch is replaced', () => {
  const storage = memoryStorage({ sg_src: JSON.stringify({ source: 'old', medium: 'referral', exp: Date.now() - 1 }) });
  const env = load({ url: 'https://shanegring.com/handled?gclid=abc.123', storage });
  assert.equal(new URL(env.link.href).searchParams.get('client_reference_id'), 'direct__none__abc-123');
});

test('utm_* already on a link are kept, and a page-set client_reference_id is replaced, not duplicated', () => {
  const env = load({
    url: 'https://shanegring.com/read?utm_source=newsletter',
    href: LINK + '?utm_source=fixed&client_reference_id=old',
  });
  const out = new URL(env.link.href);
  assert.equal(out.searchParams.getAll('client_reference_id').length, 1);
  assert.equal(out.searchParams.get('client_reference_id'), 'newsletter__none__x');
  assert.equal(out.searchParams.get('utm_source'), 'fixed');
});

test('our own hosts and Stripe are not a referral', () => {
  for (const referrer of ['https://checkout.shanegring.com/b/x', 'https://www.shanegring.com/', 'https://checkout.stripe.com/c/pay']) {
    const env = load({ url: 'https://shanegring.com/handled?checkout=success', referrer });
    assert.equal(new URL(env.link.href).searchParams.get('client_reference_id'), 'direct__none__x', referrer);
  }
});
