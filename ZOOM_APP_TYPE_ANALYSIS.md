# 🎯 Zoom App 유형 선택 가이드

## 📊 Math Teacher Assistant 프로젝트 분석

### 필요한 기능들
1. ✅ **사용자 인증** - 교사/학생 구분
2. ✅ **회의 중 상호작용** - 실시간 문제 배포
3. ✅ **화면 공유** - PDF 교재 공유
4. ✅ **참가자 정보 접근** - 학생 관리
5. ✅ **채팅 기능** - AI 튜터링
6. ✅ **이벤트 수신** - 참가자 입장/퇴장

## 🔍 각 App 유형 상세 분석

### 1️⃣ General App (OAuth 2.0) ⭐ **추천**

#### 특징
- 사용자 대신 Zoom API 호출 가능
- OAuth 2.0으로 사용자 인증/인가
- Zoom Client 내에서 실행 가능
- 제3자 서비스 연동 가능

#### 장점
✅ **완전한 기능 접근**
```javascript
// 사용자 정보 접근
const user = await zoomSdk.getUserContext()

// 회의 제어
const meeting = await zoomSdk.getMeetingContext()

// 참가자 관리
const participants = await zoomSdk.getMeetingParticipants()

// 화면 공유
await zoomSdk.shareApp()
```

✅ **사용자별 맞춤 경험**
- 교사 권한: 문제 배포, 전체 관리
- 학생 권한: 문제 풀이, 질문하기

✅ **Zoom Apps 지원**
- In-Client Apps 개발 가능
- 사이드 패널로 실행
- 실시간 상호작용

#### 필요한 Scope
```json
{
  "scopes": [
    "user:read",
    "meeting:read",
    "meeting:write",
    "chat:write",
    "recording:read",
    "dashboard:meetings:read"
  ]
}
```

### 2️⃣ Server to Server OAuth App

#### 특징
- 사용자 상호작용 없이 API 호출
- 계정 레벨 접근
- 백그라운드 작업용

#### 장점
✅ 자동화된 백엔드 작업
✅ 스케줄링, 보고서 생성

#### 단점
❌ **Zoom Client 통합 불가**
❌ 사용자별 권한 관리 어려움
❌ 실시간 상호작용 제한

#### 사용 예시
```ruby
# Rails 백엔드에서 직접 호출
class ZoomService
  def create_meeting
    # 서버 인증으로 회의 생성
    HTTParty.post(
      "https://api.zoom.us/v2/users/me/meetings",
      headers: { 
        'Authorization' => "Bearer #{server_token}"
      }
    )
  end
end
```

### 3️⃣ Webhook Only App

#### 특징
- 이벤트 수신만 가능
- API 호출 불가
- 실시간 알림용

#### 장점
✅ 간단한 설정
✅ 실시간 이벤트 수신

#### 단점
❌ **API 호출 불가**
❌ 단방향 통신만 가능
❌ 제한적인 기능

## 🎯 최종 추천: General App

### 선택 이유

1. **Zoom Client 통합 필수**
   ```javascript
   // General App만 가능
   import zoomSdk from '@zoom/appssdk'
   
   // 앱 초기화
   await zoomSdk.config({
     capabilities: ['shareApp', 'getRunningContext']
   })
   ```

2. **사용자별 권한 관리**
   ```javascript
   // OAuth로 사용자 인증
   const token = await getOAuthToken(userId)
   
   // 사용자별 API 호출
   const userMeetings = await fetchUserMeetings(token)
   ```

3. **실시간 상호작용**
   ```javascript
   // 실시간 문제 배포
   await zoomSdk.sendAppInvitation({
     participants: studentIds,
     message: 'New problem available!'
   })
   ```

4. **완전한 기능 구현**
   - ✅ PDF 뷰어 + 화면 공유
   - ✅ AI 채팅 + 실시간 피드백
   - ✅ 참가자 관리 + 통계
   - ✅ 녹화 연동 + 리포트

## 📋 General App 생성 단계

### Step 1: Zoom Marketplace 접속
```
https://marketplace.zoom.us/develop/create
```

### Step 2: App 정보 입력
```yaml
App Name: "Math Teacher Assistant"
App Type: "General App"
OAuth Redirect URL: "https://your-domain.com/api/zoom/callback"
```

### Step 3: 필요한 Scopes 선택
```yaml
Required Scopes:
  User:
    - user:read
    - user:read:email
  Meeting:
    - meeting:read
    - meeting:write
  Chat:
    - chat:write
    - chat:read
  Recording:
    - recording:read
  Dashboard:
    - dashboard:meetings:read
```

### Step 4: App Credentials 저장
```bash
# .env.local
ZOOM_CLIENT_ID=your_client_id
ZOOM_CLIENT_SECRET=your_client_secret
ZOOM_REDIRECT_URI=https://your-domain.com/api/zoom/callback
```

### Step 5: OAuth 플로우 구현

#### Frontend (React)
```javascript
// 사용자 인증 시작
const authorizeZoom = () => {
  const authUrl = `https://zoom.us/oauth/authorize?
    response_type=code&
    client_id=${ZOOM_CLIENT_ID}&
    redirect_uri=${ZOOM_REDIRECT_URI}`
  
  window.location.href = authUrl
}
```

#### Backend (Rails)
```ruby
class Api::V1::ZoomController < ApplicationController
  def callback
    # OAuth 콜백 처리
    code = params[:code]
    
    # Access Token 교환
    response = HTTParty.post(
      'https://zoom.us/oauth/token',
      body: {
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: ENV['ZOOM_REDIRECT_URI']
      },
      basic_auth: {
        username: ENV['ZOOM_CLIENT_ID'],
        password: ENV['ZOOM_CLIENT_SECRET']
      }
    )
    
    # Token 저장
    access_token = response['access_token']
    refresh_token = response['refresh_token']
    
    # 사용자 정보 저장
    current_user.update(
      zoom_access_token: access_token,
      zoom_refresh_token: refresh_token
    )
    
    redirect_to '/classroom?zoom_connected=true'
  end
end
```

## 🚀 다음 단계

1. **General App 생성**
   - Zoom Marketplace에서 앱 등록
   - OAuth 설정 완료

2. **개발 환경 구축**
   - ngrok으로 로컬 HTTPS 터널링
   - Zoom SDK 통합

3. **핵심 기능 구현**
   - OAuth 인증 플로우
   - Zoom Client 통합
   - 실시간 상호작용

4. **테스트 및 배포**
   - 개발자 테스트
   - Beta 테스트
   - Marketplace 제출

## 💡 Pro Tips

### 개발 중 테스트
```bash
# ngrok으로 로컬 개발
ngrok http 3000

# Zoom App 테스트 URL 설정
https://your-ngrok-url.ngrok.io
```

### 디버깅
```javascript
// Zoom SDK 디버그 모드
zoomSdk.config({
  debug: true,
  capabilities: [...]
})
```

### 에러 처리
```javascript
try {
  const result = await zoomSdk.someMethod()
} catch (error) {
  if (error.code === 'INVALID_PARAMETER') {
    // 파라미터 에러 처리
  } else if (error.code === 'NO_PERMISSION') {
    // 권한 에러 처리
  }
}
```

**결론: General App을 선택하시면 Math Teacher Assistant의 모든 기능을 구현할 수 있습니다!** 🎯