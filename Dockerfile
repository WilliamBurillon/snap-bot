FROM node:22-bookworm-slim

# Chromium (used instead of Puppeteer's bundled Chrome), a virtual X display
# so the bot can run with headless: false, and fonts for captions/emoji.
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      chromium xvfb xauth fonts-liberation fonts-noto-color-emoji \
 && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    CHROME_ARGS="--no-sandbox --disable-dev-shm-usage --use-fake-device-for-media-stream" \
    USER_DATA_DIR=/app/data/chrome-profile

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY snapbot.js index.js timeImage.js ./

# Runtime files (cookies, screenshot.png, Chrome profile) are written to the
# current directory, so run from a dedicated, mountable data folder.
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
WORKDIR /app/data
VOLUME /app/data

CMD ["xvfb-run", "--auto-servernum", "--server-args=-screen 0 1920x1080x24", "node", "/app/index.js"]
