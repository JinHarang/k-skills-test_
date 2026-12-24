# k-skills-test 놀이터

[k-skill](https://github.com/NomaDamas/k-skill)로 만든 연습 작품 여섯 개를 모아 둔 저장소입니다. **모두 연습용이며 실제 서비스가 아닙니다.**

### 바로 가기: https://jinharang.github.io/k-skills-test_/

![하늘 아래 꼬마 전철이 여섯 역이 있는 선로를 달리는 첫 페이지](assets/og.png)

## 작품

### 이 저장소에 있는 것

| 작품 | 내용 | 위치 |
| --- | --- | --- |
| [판례 비교 카드뉴스](https://jinharang.github.io/k-skills-test_/law/cardnews/) | 스토킹 대법원 판결 2건(2023도6411, 2025도36)의 기준을 카드 5장으로 비교합니다. | `law/cardnews/` |
| [블로그 글로 기사 쓰기](https://jinharang.github.io/k-skills-test_/law/article/) | 블로그 글 20편(금융·재테크 10편, 법률·부동산 10편) 중 하나를 고르면 기사 초안이 나옵니다. 고쳐서 저장하거나 파일로 받을 수 있습니다. | `law/article/` |
| [YouTube 영상 넣기](https://jinharang.github.io/k-skills-test_/stock-lab/you.html) | 같은 영상을 세 가지 크기로 웹페이지에 넣어 본 연습입니다. | `stock-lab/you.html` |

### 다른 곳에 있는 것

| 작품 | 내용 | 코드 |
| --- | --- | --- |
| [오늘 주가 어때?](https://stock-friends.onrender.com) | 삼성전자, 네이버, 카카오의 주가와 뉴스, 영상, 날씨를 한 화면에서 봅니다. | 비공개 |
| [영사실](https://yeongsasil.onrender.com) | 함께 볼 사람과 기분에 맞춰 영화를 골라 줍니다. 박스오피스와 영화 달력도 있습니다. | 비공개 ([소개](https://github.com/JinHarang/movie-lab)) |
| [서울 지하철 시간대별 흐름](https://jinharang.github.io/seoul-subway-analysis/) | 1~8호선의 시간대별 승하차와 혼잡도를 지도와 그래프로 봅니다. | [공개](https://github.com/JinHarang/seoul-subway-analysis) |

## 알아 두기

- **처음 열 때 느릴 수 있습니다.** 오늘 주가 어때?와 영사실은 무료 서버를 써서, 한동안 접속이 없었다면 1분쯤 걸립니다.
- **법령 검토는 공개 사이트에서 되지 않습니다.** 기사 쓰기의 이 기능은 내 컴퓨터에서 따로 켜는 서버가 필요하고, 그 서버 코드는 이 저장소에 없습니다.
- **카드뉴스는 일반 정보입니다.** 개별 사건의 법률 자문이 아닙니다. 두 판결 모두 2023. 7. 11. 개정 전 법률을 적용했습니다.

## 파일 구성

```text
k-skills-test_/
├─ index.html              첫 페이지
├─ assets/                 첫 페이지의 디자인, 동작, 아이콘, 미리보기 이미지
├─ law/
│  ├─ cardnews/            카드뉴스 웹페이지, 이미지 5장, 파워포인트
│  ├─ article/             기사 쓰기 화면
│  └─ blog-editor.html     예전 주소를 기사 쓰기 화면으로 연결
└─ stock-lab/
   └─ you.html             YouTube 영상 넣기
```

`.nojekyll`은 GitHub Pages가 파일을 그대로 보여주게 하는 빈 파일입니다.

## 내 컴퓨터에서 보기

설치할 것은 없습니다. 이 폴더에서 `python -m http.server 8080`을 실행하고 http://localhost:8080 을 엽니다.

`main`에 올리면 GitHub Pages가 사이트에 자동으로 반영합니다.

## 올리지 않은 것과 출처

- API 키, 다른 사람의 글 본문과 사진, 회사 로고, 뉴스 발췌문은 이 저장소에 올리지 않았습니다. 링크로 연결된 사이트에는 회사 로고나 뉴스 요약이 나올 수 있습니다.
- 판결 원문: [국가법령정보센터](https://www.law.go.kr)
- 첫 페이지의 지하철 그래프: 서울교통공사 [역별 일별 시간대별 승하차인원](https://www.data.go.kr/data/15048032/fileData.do) (2025년 평일 평균)
- 글꼴: Bagel Fat One, Gothic A1 (Google Fonts)
