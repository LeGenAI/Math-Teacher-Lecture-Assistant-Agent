# 📹 Math Teacher Assistant - Zoom App 마이그레이션 계획

## 🎯 프로젝트 목표
현재 웹 기반 Math Teacher Assistant를 Zoom 앱으로 마이그레이션하여 화상 강의 중 실시간으로 사용 가능한 교육 도구로 발전

## 🏗️ 아키텍처 설계

### 1. Zoom App 유형 선택
**✅ Zoom Apps (In-Client Apps)** - 추천
- Zoom 클라이언트 내에서 직접 실행
- 화상 회의 중 사이드 패널로 사용 가능
- 참가자와 실시간 상호작용 가능

### 2. 기술 스택 마이그레이션
```
현재 스택 → Zoom App 스택
--------------------------------
Next.js 15    → Next.js 15 (유지)
React 19      → React 19 (유지)
PDF.js        → PDF.js (유지)
OpenAI API    → OpenAI API (유지)
+ @zoom/appssdk (추가)
+ Zoom REST API (추가)
```

## 📋 개발 로드맵

### Phase 1: 환경 설정 및 기초 구축 (1-2주)

#### 1.1 Zoom 개발자 계정 설정
- [ ] Zoom Marketplace 계정 생성
- [ ] Zoom App 등록 및 credentials 획득
- [ ] 개발 환경 설정 (SDK Key, Secret)

#### 1.2 프로젝트 초기 설정
```bash
# Zoom Apps SDK 설치
npm install @zoom/appssdk

# 환경 변수 추가 (.env.local)
ZOOM_SDK_CLIENT_ID=JLr2zNHQTAmVEQvpe8btpQ
ZOOM_SDK_CLIENT_SECRET=vrUNMXxRKgCNzsrlZucB2xR5PCzmh1lk
ZOOM_SDK_KEY=your_sdk_key
ZOOM_SDK_SECRET_TOKEN=xjZ2XnkEQliJyjbX-1vwpQ
ZOOM_VERIFICATION_TOKEN=JCEUqAAjSSmdOgYwWHrFvg
```

#### 1.3 기본 Zoom App 래퍼 생성
```typescript
// src/components/ZoomAppWrapper.tsx
import { useEffect, useState } from 'react';
import zoomSdk from '@zoom/appssdk';

export default function ZoomAppWrapper({ children }) {
  const [isZoomReady, setIsZoomReady] = useState(false);
  
  useEffect(() => {
    async function initializeZoom() {
      try {
        await zoomSdk.config({
          capabilities: [
            'shareApp',
            'getRunningContext',
            'getMeetingContext',
            'getMeetingParticipants',
            'sendAppInvitation'
          ],
          popoutSize: { width: 480, height: 720 }
        });
        setIsZoomReady(true);
      } catch (error) {
        console.error('Zoom SDK initialization failed:', error);
      }
    }
    
    initializeZoom();
  }, []);
  
  if (!isZoomReady) return <div>Loading Zoom...</div>;
  return <>{children}</>;
}
```

### Phase 2: 핵심 기능 마이그레이션 (2-3주)

#### 2.1 UI/UX 최적화
- [ ] Zoom 사이드 패널에 맞는 반응형 디자인
- [ ] 컴팩트한 레이아웃으로 재구성
- [ ] Zoom 테마와 일치하는 스타일링

#### 2.2 PDF 뷰어 통합
```typescript
// src/components/ZoomPDFViewer.tsx
import PDFViewer from './PDFViewer';
import zoomSdk from '@zoom/appssdk';

export default function ZoomPDFViewer({ pdfUrl, currentPage }) {
  const shareScreen = async () => {
    // PDF를 화면 공유로 전환
    await zoomSdk.shareApp({
      action: 'start',
      withSound: false
    });
  };
  
  return (
    <div className="zoom-pdf-container">
      <PDFViewer url={pdfUrl} page={currentPage} />
      <button onClick={shareScreen}>화면 공유</button>
    </div>
  );
}
```

#### 2.3 AI 채팅 기능 강화
- [ ] 참가자별 개별 채팅 지원
- [ ] 강사-학생 모드 구분
- [ ] 실시간 문제 배포 기능

### Phase 3: Zoom 특화 기능 개발 (2-3주)

#### 3.1 참가자 관리
```typescript
// src/hooks/useZoomParticipants.ts
import { useEffect, useState } from 'react';
import zoomSdk from '@zoom/appssdk';

export function useZoomParticipants() {
  const [participants, setParticipants] = useState([]);
  
  useEffect(() => {
    async function getParticipants() {
      const { participants } = await zoomSdk.getMeetingParticipants();
      setParticipants(participants);
    }
    
    // 참가자 변경 이벤트 리스닝
    zoomSdk.onMeetingParticipantsChange((event) => {
      setParticipants(event.participants);
    });
    
    getParticipants();
  }, []);
  
  return participants;
}
```

#### 3.2 실시간 협업 기능
- [ ] 문제 실시간 배포 (강사 → 학생)
- [ ] 답안 수집 및 통계 표시
- [ ] 손들기/질문하기 기능
- [ ] 브레이크아웃 룸 지원

#### 3.3 화면 공유 연동
```typescript
// 교재 화면 공유 기능
const sharePDFPage = async (pageNumber: number) => {
  // Canvas로 PDF 페이지 렌더링
  const canvas = await renderPDFPage(pageNumber);
  
  // 화면 공유 시작
  await zoomSdk.shareApp({
    action: 'start',
    withSound: false
  });
  
  // 주석 도구 활성화
  await zoomSdk.setVirtualBackground({
    imageData: canvas.toDataURL()
  });
};
```

### Phase 4: 고급 기능 및 최적화 (2-3주)

#### 4.1 데이터 분석 대시보드
- [ ] 학생별 참여도 추적
- [ ] 문제 정답률 실시간 표시
- [ ] 수업 후 리포트 생성

#### 4.2 녹화 연동
- [ ] 수업 내용 자동 기록
- [ ] 타임스탬프별 문제/답변 매핑
- [ ] 수업 후 복습 자료 자동 생성

#### 4.3 성능 최적화
- [ ] 대규모 클래스 지원 (100+ 참가자)
- [ ] 네트워크 최적화
- [ ] 캐싱 전략 구현

### Phase 5: 배포 및 마케팅 (1-2주)

#### 5.1 Zoom Marketplace 출시
- [ ] 앱 설명 및 스크린샷 준비
- [ ] 보안 검토 통과
- [ ] 가격 정책 설정

#### 5.2 사용자 온보딩
- [ ] 튜토리얼 비디오 제작
- [ ] 사용 가이드 문서화
- [ ] 교사 커뮤니티 구축

## 🔧 주요 구현 예제

### Zoom Context 관리
```typescript
// src/contexts/ZoomContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import zoomSdk from '@zoom/appssdk';

interface ZoomContextType {
  isHost: boolean;
  meetingId: string;
  participants: any[];
  sendMessage: (message: string) => Promise<void>;
}

const ZoomContext = createContext<ZoomContextType>(null);

export function ZoomProvider({ children }) {
  const [zoomState, setZoomState] = useState({
    isHost: false,
    meetingId: '',
    participants: []
  });
  
  useEffect(() => {
    async function setupZoom() {
      const context = await zoomSdk.getRunningContext();
      const meeting = await zoomSdk.getMeetingContext();
      
      setZoomState({
        isHost: meeting.meetingRole === 'host',
        meetingId: meeting.meetingID,
        participants: []
      });
    }
    
    setupZoom();
  }, []);
  
  const sendMessage = async (message: string) => {
    await zoomSdk.sendAppInvitation({
      participants: zoomState.participants,
      message
    });
  };
  
  return (
    <ZoomContext.Provider value={{ ...zoomState, sendMessage }}>
      {children}
    </ZoomContext.Provider>
  );
}
```

### API Routes 수정
```typescript
// src/app/api/zoom-webhook/route.ts
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: Request) {
  const body = await request.json();
  
  // Zoom webhook 검증
  const signature = request.headers.get('x-zoom-signature');
  const timestamp = request.headers.get('x-zoom-signature-timestamp');
  
  const message = `v0:${timestamp}:${JSON.stringify(body)}`;
  const hash = crypto
    .createHmac('sha256', process.env.ZOOM_WEBHOOK_SECRET!)
    .update(message)
    .digest('hex');
  
  const expectedSignature = `v0=${hash}`;
  
  if (signature !== expectedSignature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }
  
  // 이벤트 처리
  switch (body.event) {
    case 'meeting.participant_joined':
      // 새 참가자 환영 메시지
      break;
    case 'meeting.ended':
      // 수업 종료 처리
      break;
  }
  
  return NextResponse.json({ success: true });
}
```

## 📊 예상 타임라인

| 단계 | 기간 | 주요 산출물 |
|------|------|------------|
| Phase 1 | 1-2주 | Zoom App 기본 설정 완료 |
| Phase 2 | 2-3주 | 핵심 기능 마이그레이션 |
| Phase 3 | 2-3주 | Zoom 특화 기능 구현 |
| Phase 4 | 2-3주 | 고급 기능 및 최적화 |
| Phase 5 | 1-2주 | 마켓플레이스 출시 |
| **총 기간** | **7-11주** | **Production Ready Zoom App** |

## 🎯 성공 지표

1. **기술적 지표**
   - 응답 시간 < 200ms
   - 동시 접속 100+ 지원
   - 99.9% 가용성

2. **사용자 지표**
   - 교사 만족도 > 4.5/5
   - 학생 참여율 30% 향상
   - 월간 활성 사용자 1,000+

3. **비즈니스 지표**
   - Zoom Marketplace 평점 4.5+
   - 유료 전환율 10%
   - MRR $5,000 달성

## 🚀 다음 단계

1. Zoom 개발자 계정 생성
2. 프로토타입 개발 시작
3. 파일럿 테스트 그룹 모집
4. 피드백 수집 및 개선
5. 정식 출시

이 계획을 통해 Math Teacher Assistant를 강력한 Zoom 교육 도구로 발전시킬 수 있습니다!