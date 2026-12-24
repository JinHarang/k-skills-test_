// YouTube Data API v3 검색. 영상 파일은 받지 않고, 검색 정보만 메모리에 잠깐 둔다.
const API = 'https://www.googleapis.com/youtube/v3';
const TTL = 6 * 60 * 60_000; // 검색 한 번의 할당량 비용이 커서 6시간 동안 다시 쓴다
const COMPANIES = {
  '005930': { q: '삼성전자', names: /삼성전자|samsung electronics/i },
  '035420': { q: '네이버|NAVER', names: /네이버|naver/i },
  // '카카오'는 초콜릿 원료 이름이기도 하다
  '035720': { q: '카카오|카카오톡 -초콜릿 -카카오닙스', names: /카카오|kakao/i, not: /초콜릿|초콜렛|닙스|카카오\s?(매스|파우더|버터|농장|나무|열매)|cacao/i },
};

export class VideoError extends Error {}

const cache = new Map();   // code -> { at, items }
const pending = new Map(); // code -> Promise
const known = new Set();   // 검색 결과로 보여준 영상만 재생 확인을 받는다

async function call(path, params) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new VideoError('YouTube API 키가 없어요. .env 파일에 YOUTUBE_API_KEY를 넣고 서버를 다시 켜 주세요.');
  let res, body;
  try {
    res = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, { headers: { 'X-goog-api-key': key }, signal: AbortSignal.timeout(12000) });
    body = await res.json();
  } catch {
    throw new VideoError('YouTube에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
  }
  if (res.ok) return body;
  const reasons = [...(body?.error?.errors ?? []), ...(body?.error?.details ?? [])].map(e => e.reason).filter(Boolean).join(' ');
  console.error('youtube', path, res.status, reasons);
  if (/quota|rateLimit/i.test(reasons) || res.status === 429) throw new VideoError('오늘 쓸 수 있는 YouTube 검색 횟수를 다 썼어요. 내일 다시 시도해 주세요.');
  if (/API_KEY_INVALID|keyInvalid|keyExpired/.test(reasons)) throw new VideoError('YouTube API 키가 올바르지 않아요. .env의 YOUTUBE_API_KEY를 확인해 주세요.');
  if (/accessNotConfigured|SERVICE_DISABLED|API_KEY_\w+_BLOCKED|ipRefererBlocked/.test(reasons)) throw new VideoError('이 API 키로는 YouTube Data API를 쓸 수 없어요. Google Cloud에서 API 사용 설정과 키 제한을 확인해 주세요.');
  throw new VideoError('지금은 YouTube 영상을 조회할 수 없어요. 잠시 뒤 다시 눌러 주세요.');
}

const details = ids => call('videos', { part: 'snippet,status,contentDetails', id: ids.join(',') });

// 재생할 수 없는 이유. 문제가 없으면 null
function problem(v) {
  if (!v) return '영상이 삭제됐거나 비공개로 바뀌었어요.';
  const { status, contentDetails, snippet } = v;
  if (status?.privacyStatus !== 'public') return '공개 영상이 아니에요.';
  if (status.license !== 'creativeCommon') return 'CC 라이선스 영상이 아니에요.';
  if (status.embeddable !== true) return '다른 사이트에서 재생하는 것이 허용되지 않은 영상이에요.';
  if (status.uploadStatus !== 'processed' || snippet?.liveBroadcastContent !== 'none') return '아직 재생할 수 없는 영상이에요.';
  if (contentDetails?.contentRating?.ytRating === 'ytAgeRestricted') return '연령 제한이 있는 영상이에요.';
  const region = contentDetails?.regionRestriction;
  if (region?.blocked?.includes('KR') || (region?.allowed && !region.allowed.includes('KR'))) return '한국에서 재생할 수 없는 영상이에요.';
  return null;
}

export function searchPage(code) {
  // sp: YouTube 검색 화면의 크리에이티브 커먼즈 필터
  return `https://www.youtube.com/results?${new URLSearchParams({ search_query: COMPANIES[code].q.split('|')[0], sp: 'EgIwAQ==' })}`;
}

async function search(code) {
  const { q, names, not } = COMPANIES[code];
  const found = await call('search', {
    part: 'snippet', type: 'video', q, maxResults: '25', order: 'relevance', regionCode: 'KR', relevanceLanguage: 'ko',
    videoLicense: 'creativeCommon', videoEmbeddable: 'true', videoSyndicated: 'true', safeSearch: 'moderate',
  });
  const ids = [...new Set((found.items ?? []).map(i => i.id?.videoId).filter(Boolean))];
  if (!ids.length) return [];
  // 검색 필터만 믿지 않고 영상별 상태를 다시 확인한다
  const byId = new Map(((await details(ids)).items ?? []).map(v => [v.id, v]));
  return ids.map(id => byId.get(id))
    .filter(v => {
      if (problem(v)) return false;
      const text = `${v.snippet.title} ${v.snippet.channelTitle}`;
      return names.test(text) && !not?.test(text);
    })
    .slice(0, 3)
    .map(({ id, snippet: s }) => ({
      id, title: s.title, channel: s.channelTitle, at: s.publishedAt,
      channelUrl: `https://www.youtube.com/channel/${s.channelId}`,
      thumb: (s.thumbnails?.medium ?? s.thumbnails?.high ?? s.thumbnails?.default)?.url ?? null,
    }));
}

export async function videos(code) {
  const hit = cache.get(code);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  if (!pending.has(code)) {
    pending.set(code, search(code).then(items => {
      for (const v of items) known.add(v.id);
      cache.set(code, { at: Date.now(), items });
      return items;
    }).finally(() => pending.delete(code)));
  }
  return pending.get(code);
}

// 재생 직전에 라이선스와 퍼가기 허용을 다시 확인한다
export async function checkVideo(id) {
  if (!known.has(id)) return { ok: false, message: '목록을 다시 불러와야 해요. 종목 버튼을 다시 눌러 주세요.' };
  const reason = problem((await details([id])).items?.[0]);
  return reason ? { ok: false, message: reason } : { ok: true };
}
