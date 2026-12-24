// yfinance(파이썬)를 실행해 결과를 1분 동안 다시 쓴다.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const local = path => fileURLToPath(new URL(path, import.meta.url));
const PYTHON = local(process.platform === 'win32' ? '.venv/Scripts/python.exe' : '.venv/bin/python');
const TTL = 60_000;

export class MarketError extends Error {}

let cached, pending;

function run() {
  if (!existsSync(PYTHON)) {
    throw new MarketError('yfinance가 설치되어 있지 않아요. stock-friends 폴더에서 python -m venv .venv 를 실행하고 requirements.txt를 설치해 주세요.');
  }
  return new Promise((resolve, reject) => {
    execFile(PYTHON, [local('market.py')], { timeout: 60_000, maxBuffer: 2_000_000, encoding: 'utf8', windowsHide: true }, (error, stdout, stderr) => {
      if (stderr) console.error('market', stderr.trim().slice(0, 600));
      try {
        if (error) throw error;
        resolve(JSON.parse(stdout));
      } catch (e) {
        console.error('market', e.message.slice(0, 300));
        reject(new MarketError('Yahoo Finance 시세를 가져오지 못했어요. 인터넷 연결을 확인해 주세요.'));
      }
    });
  });
}

export async function market() {
  if (cached && Date.now() - cached.at < TTL) return cached.value;
  pending ??= Promise.resolve().then(run).then(value => {
    cached = { at: Date.now(), value };
    return value;
  }).finally(() => { pending = undefined; });
  return pending;
}
