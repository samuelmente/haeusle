# Base images from the ECR mirror, Docker Hub rate-limits anonymous pulls per IP
FROM public.ecr.aws/docker/library/node:26-alpine
WORKDIR /app

# Keep the root package.json: its "type": "module" makes Node load src as ES modules
COPY package.json package-lock.json ./
COPY jobs/package.json jobs/
# Nothing runs npm later, its own dependencies only bring known vulnerabilities
RUN npm ci --workspace=jobs --include-workspace-root=false --omit=dev \
  && npm cache clean --force \
  && rm -r /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

# A new value such as the week rebuilds from here on, otherwise the cache keeps the old packages
ARG UPGRADE_WEEK
# Info-ZIP for checkZip, the unzip of BusyBox is not checked against broken zips
RUN apk upgrade --no-cache && apk add --no-cache unzip

COPY src/lib src/lib
COPY src/data/pocketbase-types.ts src/data/
COPY jobs/src jobs/src
COPY THIRD-PARTY-NOTICES.md ./

ARG BUILD_ID
RUN printf '%s\n' "${BUILD_ID:-version-$(node -p "require('./package.json').version")}" > /app/BUILD_ID

USER node
# Node runs as PID 1 and receives the SIGTERM from docker stop
CMD ["node", "--experimental-eventsource", "jobs/src/main.ts"]
