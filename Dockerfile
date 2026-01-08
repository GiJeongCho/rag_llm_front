FROM node:20-alpine AS base
# pnpm 전역 설치
RUN npm install -g pnpm
WORKDIR /app

# 1. 개발 의존성 설치 (빌드용)
FROM base AS development-dependencies-env
COPY . /app
# npm ci 대신 pnpm install 사용
RUN pnpm install --frozen-lockfile

# 2. 프로덕션 의존성 설치 (런타임용)
FROM base AS production-dependencies-env
COPY ./package.json pnpm-lock.yaml /app/
RUN pnpm install --prod --frozen-lockfile

# 3. 빌드 실행
FROM base AS build-env
COPY . /app/
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
RUN pnpm run build

# 4. 최종 이미지 생성
FROM base
COPY ./package.json pnpm-lock.yaml /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
# 실행 명령어도 pnpm으로 변경
CMD ["pnpm", "run", "start"]