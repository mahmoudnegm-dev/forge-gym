// Shared primitives for the FORGE API: responses, ids, text guards, password
// hashing, HMAC-signed session cookies and the in-process rate limiter.
// Nothing here touches a store directly; callers pass what they need.

const enc = new TextEncoder();

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

export const fail = (message, status = 400, extra = {}) => json({ error: message, ...extra }, status);

export const uid = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export const bool = (v) => v === true || v === 'true' || v === 1 || v === '1';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
export const PHONE_RE = /^[+0-9][0-9\s()-]{6,24}$/;

export function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password, saltHex) {
  const salt = saltHex
    ? Uint8Array.from(saltHex.match(/../g).map((h) => parseInt(h, 16)))
    : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256);
  return { salt: hex(salt), hash: hex(bits) };
}

export async function verifyPassword(password, stored) {
  if (!stored || !stored.salt || !stored.hash) return false;
  const { hash: candidate } = await hashPassword(password, stored.salt);
  if (candidate.length !== stored.hash.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) diff |= candidate.charCodeAt(i) ^ stored.hash.charCodeAt(i);
  return diff === 0;
}

export async function hmac(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

export function b64url(text) {
  return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unb64url(text) {
  const pad = text.length % 4 ? '='.repeat(4 - (text.length % 4)) : '';
  return decodeURIComponent(escape(atob(text.replace(/-/g, '+').replace(/_/g, '/') + pad)));
}

export function parseCookies(header) {
  const out = {};
  for (const part of (header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

/* ------------------------------------------------------------- rate limits */

const buckets = new Map();

export function rateLimited(key, limit, windowMs) {
  const now = Date.now();
  const b = buckets.get(key) || { count: 0, reset: now + windowMs };
  if (now > b.reset) {
    b.count = 0;
    b.reset = now + windowMs;
  }
  b.count += 1;
  buckets.set(key, b);
  return b.count > limit;
}

/* ---------------------------------------------------------------- sessions */

export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export async function sessionSecret(store) {
  const settings = await store.get('settings');
  return settings?.secret || 'insecure-development-secret';
}

export async function signSession(store, payload) {
  const secret = await sessionSecret(store);
  const body = b64url(JSON.stringify({ ...payload, exp: Date.now() + SESSION_MS }));
  return `${body}.${await hmac(secret, body)}`;
}

export async function readSession(store, req, cookieName) {
  const token = parseCookies(req.headers.get('cookie'))[cookieName];
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const secret = await sessionSecret(store);
  if ((await hmac(secret, payload)) !== sig) return null;
  try {
    const data = JSON.parse(unb64url(payload));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export function cookieHeader(name, token, secure, maxAgeMs = SESSION_MS) {
  const attrs = [`${name}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${Math.floor(maxAgeMs / 1000)}`];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export const clearCookie = (name) => `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
