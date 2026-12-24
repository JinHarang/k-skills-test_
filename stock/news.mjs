// 최신 뉴스: naver-news-search 스킬의 k-skill-proxy 사용 (https://github.com/NomaDamas/k-skill)
// 지침: 최신순은 sort=date, 실패해도 재시도하지 않음, 결과를 저장하지 않음(메모리에 잠깐만), 원문 링크 우선
import { createHash } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

const PROXY = process.env.KSKILL_PROXY_BASE_URL || 'https://k-skill-proxy.nomadamas.org';
const COMPANIES = {
  '005930': { q: '삼성전자', names: ['삼성전자'] },
  '035420': { q: '네이버', names: ['네이버', 'NAVER'] },
  '035720': { q: '카카오', names: ['카카오'] },
};
export const NEWS_CODES = new Set(Object.keys(COMPANIES));
const TTL = 5 * 60_000;

export class NewsError extends Error {}

const pools = new Map();   // code -> { at, items }
const links = new Map();   // id -> 기사 주소 (썸네일은 이 목록에 있는 기사만 찾는다)
let blockedUntil = 0;

function webUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch { return null; }
}

const words = t => new Set(t.replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(w => w.length > 1));
function sameStory(a, b) {
  const shared = [...a].filter(w => b.has(w)).length;
  return shared / Math.min(a.size, b.size) >= .5;
}

export async function news(code) {
  const hit = pools.get(code);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  if (Date.now() < blockedUntil) throw new NewsError('뉴스 조회 횟수가 한도를 넘었어요. 잠시 뒤 다시 눌러 주세요.');

  const { q, names } = COMPANIES[code];
  const url = `${PROXY}/v1/naver-news/search?${new URLSearchParams({ q, display: '100', sort: 'date' })}`;
  let res, body;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    body = await res.json();
  } catch {
    throw new NewsError('뉴스 서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
  }
  if (res.status === 429) {
    const wait = Number(res.headers.get('retry-after') ?? body?.upstream?.retry_after) || 60;
    blockedUntil = Date.now() + wait * 1000;
    throw new NewsError('뉴스 조회 횟수가 한도를 넘었어요. 잠시 뒤 다시 눌러 주세요.');
  }
  if (res.status === 400) throw new NewsError(`뉴스 검색 요청이 거절됐어요. ${body?.message ?? ''}`.trim());
  if (!res.ok || !Array.isArray(body?.items)) throw new NewsError('지금은 네이버 뉴스를 조회할 수 없어요. 잠시 뒤 다시 눌러 주세요.');

  const all = body.items
    .map(i => ({ title: i.title, summary: i.description, url: webUrl(i.original_link) ?? webUrl(i.link), at: i.pub_date_iso }))
    .filter(i => i.title && i.url);
  // 회사 이름이 스치듯 나온 기사보다 제목에 나온 기사를 고른다
  const about = all.filter(i => names.some(n => i.title.includes(n)));
  const kept = [];
  for (const item of about.length >= 3 ? about : all) {
    const w = words(item.title);
    if (!kept.some(k => sameStory(k.w, w))) kept.push({ item, w });
  }
  const items = kept.map(({ item }) => ({ id: createHash('sha256').update(item.url).digest('hex').slice(0, 16), ...item }));
  for (const i of items) links.set(i.id, i.url);
  while (links.size > 600) links.delete(links.keys().next().value);
  pools.set(code, { at: Date.now(), items });
  return items;
}

/* 썸네일: 기사 페이지 <head>의 공유용 이미지 주소만 읽는다. 본문과 이미지는 받거나 저장하지 않는다. */
const inner = new BlockList();
for (const [ip, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3]]) inner.addSubnet(ip, bits, 'ipv4');
for (const [ip, bits] of [['::', 127], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) inner.addSubnet(ip, bits, 'ipv6');

async function assertPublic(url) {
  const host = new URL(url).hostname.replace(/^\[|\]$/g, '');
  const found = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true });
  if (found.some(a => inner.check(a.address, a.family === 6 ? 'ipv6' : 'ipv4'))) throw new Error('private address');
}

async function readHead(start) {
  const signal = AbortSignal.timeout(7000);
  let url = start;
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(url);
    const res = await fetch(url, { redirect: 'manual', signal, headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'text/html' } });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      await res.body?.cancel();
      url = webUrl(new URL(res.headers.get('location'), url).href);
      if (!url) throw new Error('bad redirect');
      continue;
    }
    if (!res.ok || !res.headers.get('content-type')?.includes('html')) { await res.body?.cancel(); throw new Error(`HTTP ${res.status}`); }
    const decoder = new TextDecoder();
    let html = '';
    for await (const chunk of res.body) {
      html += decoder.decode(chunk, { stream: true });
      if (/<\/head>/i.test(html) || html.length > 400_000) break;
    }
    return { html: html.split(/<\/head>/i)[0], url };
  }
  throw new Error('too many redirects');
}

export async function thumbnail(id) {
  const link = links.get(id);
  if (!link) return { image: null };
  try {
    const { html, url } = await readHead(link);
    for (const key of ['og:image', 'og:image:url', 'twitter:image']) {
      for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
        const attr = name => tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find(v => v !== undefined);
        const value = (attr('property') ?? attr('name'))?.toLowerCase() === key && attr('content')?.trim();
        if (value) return { image: webUrl(new URL(value.replaceAll('&amp;', '&'), url).href) };
      }
    }
  } catch (e) {
    console.error('thumbnail', new URL(link).hostname, e.message);
  }
  return { image: null };
}
