# --- 1. 빌드 스테이지 ---
FROM node:20-alpine AS build-stage
# pnpm 설치
RUN npm install -g pnpm
WORKDIR /app

# 의존성 파일 복사 및 설치
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# 소스 코드 복사 및 빌드
COPY . .
RUN pnpm run build

# --- 2. 실행 스테이지 (Nginx) ---
FROM nginx:alpine
# 빌드 결과물(build/client)을 Nginx 웹 루트로 복사
COPY --from=build-stage /app/build/client /usr/share/nginx/html

# 작성한 Nginx 설정 파일 복사
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 80번 포트 노출
EXPOSE 80

# Nginx 실행 (데몬 끄고 포그라운드 실행)
CMD ["nginx", "-g", "daemon off;"]