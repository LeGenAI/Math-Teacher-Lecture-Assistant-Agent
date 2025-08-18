# 🚂 Ruby on Rails vs JavaScript for Zoom App Development

## 📌 결론부터 말씀드리면...

**Ruby on Rails로도 Zoom 앱 개발은 가능합니다!** 하지만 몇 가지 제약사항이 있습니다.

## 🎯 Zoom Apps의 기술적 요구사항

### Zoom Apps는 기본적으로 **Frontend 중심** 아키텍처
```
Zoom Client (브라우저 내장)
    ↓
HTML/CSS/JavaScript (필수)
    ↓
Backend API (선택 - Rails 가능!)
```

### 핵심 포인트
1. **Zoom Apps SDK는 JavaScript 전용**
   - `@zoom/appssdk`는 JavaScript 라이브러리
   - Zoom Client 내 임베디드 브라우저에서 실행
   - Frontend는 반드시 JavaScript 필요

2. **Backend는 자유롭게 선택 가능**
   - Ruby on Rails ✅
   - Node.js/Express ✅
   - Python/Django ✅
   - Java/Spring ✅

## 🛠️ Ruby on Rails로 Zoom App 개발하기

### 아키텍처 설계
```
┌─────────────────────────────────┐
│      Zoom Client (사용자)        │
└─────────────────────────────────┘
                ↓
┌─────────────────────────────────┐
│   Frontend (React/Vue/Vanilla)   │
│      + Zoom Apps SDK (JS)        │
└─────────────────────────────────┘
                ↓
┌─────────────────────────────────┐
│    Ruby on Rails Backend         │
│   - API 엔드포인트               │
│   - OpenAI 연동                  │
│   - 데이터베이스 관리            │
│   - Zoom REST API 호출           │
└─────────────────────────────────┘
```

### Rails 프로젝트 구조 예시
```ruby
# Gemfile
gem 'rack-cors'  # CORS 지원
gem 'jwt'        # Zoom JWT 인증
gem 'httparty'   # Zoom API 호출
gem 'openai'     # OpenAI API

# config/routes.rb
Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :problems
      post 'gpt/chat', to: 'gpt#chat'
      post 'zoom/webhook', to: 'zoom#webhook'
      get 'zoom/auth', to: 'zoom#auth'
    end
  end
  
  # Frontend는 별도 혹은 Rails View로 제공
  root 'home#index'
end

# app/controllers/api/v1/zoom_controller.rb
class Api::V1::ZoomController < ApplicationController
  def webhook
    # Zoom 웹훅 처리
    signature = request.headers['X-Zoom-Signature']
    if verify_zoom_webhook(signature)
      process_zoom_event(params)
      render json: { status: 'success' }
    else
      render json: { error: 'Invalid signature' }, status: :unauthorized
    end
  end
  
  def auth
    # Zoom OAuth 처리
    token = generate_zoom_token
    render json: { token: token }
  end
  
  private
  
  def generate_zoom_token
    JWT.encode(
      {
        iss: ENV['ZOOM_SDK_KEY'],
        exp: Time.now.to_i + 3600
      },
      ENV['ZOOM_SDK_SECRET'],
      'HS256'
    )
  end
end

# app/controllers/api/v1/gpt_controller.rb
class Api::V1::GptController < ApplicationController
  def chat
    client = OpenAI::Client.new(access_token: ENV['OPENAI_API_KEY'])
    
    response = client.chat(
      parameters: {
        model: "gpt-4-turbo-preview",
        messages: [
          { role: "system", content: "You are a math teacher assistant" },
          { role: "user", content: params[:prompt] }
        ],
        stream: true
      }
    )
    
    # Server-Sent Events로 스트리밍
    response.stream_with_callbacks do |chunk|
      render json: chunk
    end
  end
end
```

### Frontend 통합 옵션

#### 옵션 1: Rails + 별도 React 앱
```bash
# Rails API 모드
rails new math-teacher-api --api

# React 앱 별도 생성
npx create-react-app math-teacher-frontend
npm install @zoom/appssdk
```

#### 옵션 2: Rails + Webpacker/ImportMap
```ruby
# Rails 7 with ImportMap
# config/importmap.rb
pin "@zoom/appssdk", to: "https://appssdk.zoom.us/sdk.min.js"

# app/javascript/zoom_app.js
import zoomSdk from "@zoom/appssdk"

window.initZoomApp = async function() {
  await zoomSdk.config({
    capabilities: ['shareApp', 'getRunningContext']
  })
}
```

#### 옵션 3: Rails API + Next.js (하이브리드)
```ruby
# Rails는 API만 제공
class ApplicationController < ActionController::API
  # CORS 설정
  before_action :set_cors_headers
  
  private
  def set_cors_headers
    headers['Access-Control-Allow-Origin'] = ENV['FRONTEND_URL']
  end
end
```

## 📊 비교 분석

| 측면 | Ruby on Rails | Next.js/React |
|------|---------------|---------------|
| **Zoom SDK 지원** | Backend만 ✅ | Full Stack ✅ |
| **개발 속도** | 빠름 (Rails 매직) | 보통 |
| **커뮤니티 지원** | 제한적 | 풍부함 |
| **예제 코드** | 적음 | 많음 |
| **실시간 기능** | ActionCable 필요 | 내장 지원 |
| **배포 복잡도** | 높음 (2개 앱) | 낮음 (1개 앱) |

## 🎨 Rails로 개발 시 장단점

### 장점 ✅
- Rails의 강력한 MVC 구조
- ActiveRecord로 빠른 DB 개발
- 풍부한 Ruby Gem 생태계
- Convention over Configuration

### 단점 ❌
- Frontend는 여전히 JS 필요
- Zoom SDK 직접 통합 불가
- 2개 앱 관리 (Rails + JS Frontend)
- Zoom 관련 Ruby 문서 부족

## 💡 추천 접근 방법

### Rails를 사용하고 싶다면...

```ruby
# 1. Rails API + React Frontend 구조
rails new math-zoom-api --api --database=postgresql

# 2. 필요한 Gem 설치
bundle add rack-cors jwt httparty openai sidekiq

# 3. React 앱 생성
npx create-react-app math-zoom-frontend
cd math-zoom-frontend
npm install @zoom/appssdk axios

# 4. Docker Compose로 통합 개발환경
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  rails:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/math_zoom
  
  frontend:
    build: ./frontend  
    ports:
      - "3001:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:3000
  
  db:
    image: postgres:14
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

## 🚀 최종 추천

1. **Rails 경험을 살리고 싶다면**
   - Rails API + React/Vue Frontend
   - Rails로 비즈니스 로직 처리
   - JavaScript는 최소한만 사용

2. **빠른 개발이 목표라면**
   - Next.js 풀스택 (기존 프로젝트 활용)
   - Rails는 나중에 마이크로서비스로 추가

3. **하이브리드 접근**
   - 핵심 기능: Next.js + Zoom SDK
   - 관리자/분석: Rails Admin Dashboard
   - API Gateway로 통합

Rails로도 충분히 가능하지만, Zoom Apps의 특성상 **Frontend JavaScript는 필수**입니다. Rails의 강점을 백엔드에서 활용하면서 프론트엔드는 React/Vue를 사용하는 것이 현실적인 접근입니다!