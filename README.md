# 🐳 Cloud Resource Manager  
Docker 기반 컨테이너 모니터링 웹 서비스

## 📌 프로젝트 개요

**Cloud Resource Manager**는  
Docker 환경에서 실행 중인 컨테이너 상태를 조회하고 모니터링할 수 있는 **웹 기반 관리 대시보드**입니다.

단순한 프론트엔드 화면 구현을 넘어,  
**Linux 서버 환경에서의 배포, Docker Compose, Nginx 리버스 프록시, HTTPS, CI/CD 자동 배포**까지  
서비스 운영 흐름 전반을 직접 경험하는 것을 목표로 제작했습니다.

---

## 🎯 프로젝트 목적

- Docker 컨테이너 기반 서비스의 **실행 상태 모니터링**
- 프론트엔드 관점에서 **클라우드 관리(CMP) 서비스 구조 이해**
- 로컬 개발 → 서버 배포 → HTTPS 적용 → CI/CD 자동화까지의 **전체 흐름 경험**
- Linux 서버 환경에서의 네트워크, 포트, 프록시 동작 원리 학습

---

## 🛠️ 기술 스택

### Frontend
- Vue 3
- Vite
- JavaScript
- REST API 연동
- Polling 기반 데이터 갱신

### Backend
- Node.js (Express)
- Docker CLI 연동 (`docker ps`)
- REST API 제공

### Infra / DevOps
- Docker / Docker Compose
- Nginx (Reverse Proxy)
- HTTPS (Let’s Encrypt + Certbot)
- Google Cloud Platform (Compute Engine)
- GitHub Actions (CI/CD)

---

## 🧱 시스템 아키텍처
### 전체 흐름

Client → Nginx → Docker Containers
```
┌────────────────────┐
│   Client Browser   │
│ (PC / Mobile Web)  │
└─────────┬──────────┘
          │ HTTPS (443)
          ▼
┌──────────────────────────┐
│   Nginx Reverse Proxy    │
│ (SSL Termination + Route)│
└─────────┬─────────┬──────┘
          │         │
          │ /       │ /api/*
          ▼         ▼
┌────────────────┐  ┌────────────────┐
│ Frontend       │  │ Backend        │
│ Nginx :80      │  │ Node.js :3000  │
│ (Vue Build)    │  │ Docker CLI     │
└────────────────┘  └────────────────┘
```
- 외부 요청은 HTTPS(443)로 수신
- Nginx가 요청 경로에 따라 프론트엔드 / 백엔드로 라우팅
- 내부 통신은 `127.0.0.1` 기반 로컬 네트워크 사용

---

## 📊 주요 기능

### 1️⃣ Docker 컨테이너 상태 조회
- 실행 중인 컨테이너 목록 확인
- 컨테이너 ID, 이미지, 이름, 상태 정보 표시

### 2️⃣ 실시간 모니터링 (Polling)
- 일정 주기마다 서버 상태 갱신
- 컨테이너 상태 변경 시 UI 자동 반영

### 3️⃣ 프론트엔드 대시보드 UI
- 서버 상태를 한눈에 확인 가능한 관리 화면
- CMP 스타일의 대시보드 구성

---

## 🚀 배포 환경

- GCP Compute Engine (Ubuntu)
- Docker & Docker Compose 기반 컨테이너 실행
- Nginx Reverse Proxy를 통한 서비스 제공
- 도메인 연결 및 HTTPS 적용

---

## 🔄 CI/CD 파이프라인

### CI (GitHub Actions)
- `main` 브랜치 push 시 자동 실행
- Frontend / Backend 빌드 검증
- Lint 및 Build 단계 수행

### CD (GitHub Actions + SSH)
- CI 성공 시 서버로 자동 배포
- 서버에서 최신 코드 반영
- Docker 이미지 재빌드 및 컨테이너 재시작

```bash
git fetch --all
git reset --hard origin/main
docker compose up -d --build
