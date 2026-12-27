# Base images from the ECR mirror, Docker Hub rate-limits anonymous pulls per IP
FROM public.ecr.aws/docker/library/node:26-alpine AS frontend
WORKDIR /app
# npm ci also needs the package.json of the jobs workspace
COPY package.json package-lock.json ./
COPY jobs/package.json jobs/
RUN npm ci
COPY . .
RUN npm run build && node -p "require('./package.json').version" > VERSION

# Empty, --build-context pocketbase-zip=<folder> brings a zip that was downloaded before
FROM scratch AS pocketbase-zip

FROM public.ecr.aws/docker/library/alpine:3.25 AS pocketbase
WORKDIR /app
# perl-utils brings shasum
RUN apk add --no-cache curl perl-utils unzip
COPY scripts/pocketbase.sh scripts/
RUN --mount=type=bind,from=pocketbase-zip,target=/zip,rw PB_ZIP_DIR=/zip sh scripts/pocketbase.sh

FROM public.ecr.aws/docker/library/alpine:3.25
# A new value such as the week rebuilds from here on, otherwise the cache keeps the old packages
ARG UPGRADE_WEEK
# jobs reads the backups through group 101, see group_add in the Compose files. The upgrade of BusyBox would take it
RUN addgroup -S -g 101 pocketbase \
  && adduser -S -D -H -h /pb -G pocketbase pocketbase \
  && apk upgrade --no-cache \
  && apk add --no-cache ca-certificates tzdata su-exec \
  && mkdir -p /pb/pb_data
COPY --from=pocketbase /app/.pocketbase/pocketbase /pb/pocketbase
COPY pb_migrations /pb/pb_migrations
COPY pb_hooks /pb/pb_hooks
COPY --from=frontend /app/dist /pb/pb_public
COPY THIRD-PARTY-NOTICES.md /pb/
COPY --from=frontend /app/VERSION /pb/VERSION
# Internal deployments use the commit SHA; standalone release builds can use their version.
ARG BUILD_ID
RUN printf '%s\n' "${BUILD_ID:-version-$(cat /pb/VERSION)}" > /pb/BUILD_ID
COPY --chmod=755 deploy/pocketbase/start.sh /pb/start.sh
WORKDIR /pb
EXPOSE 8090
# Starts as root to hand pb_data to the user pocketbase, then runs PocketBase as that user
CMD ["/pb/start.sh"]
