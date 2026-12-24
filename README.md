# k-skills-test_

k-skill로 만든 것들을 모아 두는 첫 페이지입니다. **모두 연습용입니다.**

사이트: https://jinharang.github.io/k-skills-test_/

## 바로 볼 수 있는 것

| 이름 | 내용 |
| --- | --- |
| [영사실](https://yeongsasil.onrender.com) | 영화 추천 사이트. 무료 서버라 처음 열 때 1분쯤 걸립니다. [소개](https://github.com/JinHarang/movie-lab) |
| [서울 지하철 시간대별 흐름](https://jinharang.github.io/seoul-subway-analysis/) | 1~8호선의 승하차와 혼잡도. [코드](https://github.com/JinHarang/seoul-subway-analysis) |
| [판례 비교 카드뉴스](https://jinharang.github.io/k-skills-test_/law/cardnews/) | 스토킹 대법원 판결 2건 비교. 이미지 5장과 파워포인트는 `law/cardnews`에 있습니다. |
| [블로그 글로 기사 쓰기](https://jinharang.github.io/k-skills-test_/law/article/) | 블로그 글 20편을 주제로 새로 쓴 기사 초안을 고치고 저장합니다. 법령 검토는 서버가 필요해 공개 페이지에서는 되지 않습니다. |
| [블로그 글쓰기 도우미](https://jinharang.github.io/k-skills-test_/law/blog-editor.html) | 초안을 고쳐 복사하거나 저장합니다. 참고한 블로그 글은 제목과 링크만 넣었습니다. |
| [YouTube 영상 넣기 연습](https://jinharang.github.io/k-skills-test_/stock-lab/you.html) | 영상 퍼오기 연습 |

## 코드로 보는 것

### `stock`: 오늘 주가 어때?

Node.js와 Python이 필요합니다. `stock` 폴더에서 실행합니다.

```
npm install
npm run build:weather
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

`.env.example`을 `.env`로 복사해 키 3개(공공데이터포털, YouTube, OpenWeather)를 넣고 `npm start`를 실행한 뒤 http://localhost:4310 을 엽니다. 시세는 실제보다 늦을 수 있으며 투자 권유가 아닙니다.

### `maps`: 카카오 지도 연습

`kakao-auction.html`과 `kakaomap.html`의 `YOUR_KAKAO_JAVASCRIPT_KEY`를 [카카오 디벨로퍼스](https://developers.kakao.com)에서 받은 JavaScript 키로 바꾸고, 여는 주소를 카카오 앱 설정에 등록하세요. 경매 자료는 법원이 공고한 내용을 2026년 12월 20일에 모은 것이라 지금과 다를 수 있습니다.

### `law`: 법령 검토 서버

`law-review-server.py`와 `blog-law-server.py`는 Claude Code와 한국 법령 MCP로 글을 검토하는 서버 코드입니다. 내 컴퓨터에서 쓰려면 `article/index.html`을 서버 파일 옆에 `한국법령_블로그_응용_예시.html`이라는 이름으로 복사하고 `python blog-law-server.py`를 실행하세요. 법률 자문이 아닙니다.

## 뺀 것

API 키, 다른 사람의 글 본문과 사진, 회사 로고, 뉴스 발췌문은 올리지 않았습니다. 영사실 코드는 비공개입니다.
