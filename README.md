<p align="middle" >
  <img width="200px;" src="public/images/logo.png"/>
</p>
<h1 align="middle">MathLLM</h1>
<p align="middle">AI와 함께하는 수학 문제 풀이 학습 플랫폼</p>

## 프로젝트 소개 📝

MathLLM은 학생들이 수학 문제를 풀고 AI의 도움을 받아 학습할 수 있는 혁신적인 교육 플랫폼입니다.

### 주요 기능 🌟

- **PDF 문제 업로드**: 학생들이 PDF 형식의 수학 문제를 쉽게 업로드할 수 있습니다.
- **AI 튜터링**: GPT 기반의 AI가 학생들과 실시간 대화하며 맞춤형 학습 지원을 제공합니다.
- **인터랙티브 학습**: 문제 풀이 과정에서 AI와 양방향 소통하며 깊이 있는 이해를 도모합니다.
- **맞춤형 힌트 시스템**: 학생의 수준과 진도에 맞는 적절한 힌트를 제공합니다.
- **답안 검증 시스템**: 학생들의 답안을 자동으로 검증하고 피드백을 제공합니다.

### 사용 방법 💫

1. PDF 문서 업로드
2. 풀고 싶은 문제 선택
3. AI와 대화하며 문제 해결
4. 답안 제출 및 피드백 확인
5. AI의 상세한 해설 확인

## 기술 스택 💡

### Frontend
- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **UI Components**: Shadcn UI
- **PDF Handling**: PDF.js

### Backend
- **Framework**: FastAPI
- **Database**: PostgreSQL
- **AI Integration**: OpenAI API
- **Authentication**: NextAuth.js

## 주요 컴포넌트 구조 🏗

```
src/
├── app/
│   ├── api/         # API 라우트   
│   ├── classroom/   # 학습 페이지
│   └── page.tsx     # 메인 페이지
├── components/
│   ├── AIBook.tsx           # AI 대화 인터페이스
│   ├── PDFViewer.tsx        # PDF 뷰어
│   ├── ProblemDisplay.tsx   # 문제 표시
│   └── InteractionPanel.tsx # 사용자 상호작용
└── utils/
    └── problemPopup.ts      # 문제 관리 유틸리티
```

## 환경 설정 ⚙️

1. 저장소 클론
```bash
git clone https://github.com/your-username/mathllm-web.git
cd mathllm-web
```

2. 의존성 설치
```bash
npm install
```

3. 환경 변수 설정
```bash
cp .env.example .env.local
# .env.local 파일에 필요한 환경 변수 설정
```

4. 개발 서버 실행
```bash
npm run dev
```

## 팀원 👨‍👨‍👧‍👧

|                                         Frontend                                          |                                         Backend                                          |
| :--------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------: |
| <img src="https://avatars.githubusercontent.com/u/12345678?v=4" width=400px alt="개발자1"/> | <img src="https://avatars.githubusercontent.com/u/87654321?v=4" width=400px alt="개발자2"/> |
|                       [개발자1](https://github.com/developer1)                        |                            [개발자2](https://github.com/developer2)                            |

## 라이선스 📜

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 기여하기 🤝

1. 이 저장소를 포크합니다
2. 새로운 브랜치를 생성합니다
3. 변경사항을 커밋합니다
4. 브랜치에 푸시합니다
5. Pull Request를 생성합니다
