"""yfinance 로 최근 주가와 시세를 JSON 으로 출력한다. market.mjs 가 실행한다."""
import json
import os
import shutil
import sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo


def use_ascii_ca_bundle():
    # curl 은 한글이 들어간 경로의 인증서 파일을 읽지 못한다. 검증은 그대로 두고 영문 경로에 복사해 쓴다.
    import certifi

    source = certifi.where()
    if source.isascii():
        return
    base = os.environ.get("LOCALAPPDATA", "")
    if not base or not base.isascii():
        base = os.environ.get("PUBLIC", r"C:\Users\Public")
    target = Path(base) / "stock-friends" / "cacert.pem"
    if not target.exists() or target.stat().st_size != os.path.getsize(source):
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
    os.environ["CURL_CA_BUNDLE"] = str(target)


use_ascii_ca_bundle()

import logging  # noqa: E402

import yfinance as yf  # noqa: E402

logging.getLogger("yfinance").setLevel(logging.CRITICAL)

DAYS = 30
STOCKS = [("005930.KS", "삼성전자"), ("NVDA", "엔비디아"), ("AAPL", "애플"), ("TSLA", "테슬라")]
MARKETS = [("GC=F", "gold"), ("CL=F", "oil"), ("KRW=X", "fx"), ("BTC-USD", "btc")]


def load(symbol):
    ticker = yf.Ticker(symbol)
    frame = ticker.history(period="3mo", interval="1d", auto_adjust=False)
    meta = ticker.history_metadata
    closes = [(d.date(), float(v)) for d, v in frame["Close"].dropna().items()]
    # 야후가 가장 최근 일봉의 종가를 비워 보낼 때가 있다. 같은 날짜의 시장 가격이 있을 때만 그 값을 쓴다.
    if len(frame) and frame["Close"].isna().iloc[-1] and meta.get("regularMarketPrice"):
        day = frame.index[-1].date()
        if market_time(meta).date() == day:
            closes.append((day, float(meta["regularMarketPrice"])))
    if len(closes) < 2:
        raise ValueError("no price data")
    return closes, meta


def market_time(meta):
    # yfinance 버전에 따라 초 단위 숫자이거나 Timestamp 이다
    value = meta["regularMarketTime"]
    zone = ZoneInfo(meta["exchangeTimezoneName"])
    if isinstance(value, datetime):
        return value.astimezone(zone)
    return datetime.fromtimestamp(int(value), zone)


def recent(closes):
    since = closes[-1][0] - timedelta(days=DAYS)
    return [{"date": d.isoformat(), "close": round(v, 4)} for d, v in closes if d >= since]


def stock(symbol, name):
    closes, meta = load(symbol)
    return {"symbol": symbol, "name": name, "currency": meta.get("currency"), "points": recent(closes)}


def market(symbol, key):
    closes, meta = load(symbol)
    price = float(meta["regularMarketPrice"])
    at = market_time(meta)
    before = [v for d, v in closes if d < at.date()]
    if not before:
        raise ValueError("no previous close")
    return {
        "key": key,
        "symbol": symbol,
        "price": round(price, 4),
        "previous": round(before[-1], 4),
        "at": at.isoformat(),
        "points": recent(closes),
    }


def safe(load_one, symbol, label):
    # 하나가 실패해도 나머지는 보여준다. 실패한 값은 만들어 넣지 않는다.
    try:
        return load_one(symbol, label)
    except Exception as error:  # noqa: BLE001
        print(f"{symbol}: {type(error).__name__}: {error}", file=sys.stderr)
        failed = {"symbol": symbol, "error": True}
        failed["name" if load_one is stock else "key"] = label
        return failed


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(
        {
            "stocks": [safe(stock, s, n) for s, n in STOCKS],
            "markets": [safe(market, s, k) for s, k in MARKETS],
        },
        ensure_ascii=False,
        allow_nan=False,
    ))
