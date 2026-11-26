import puppeteer from "puppeteer";
import path from "path";

/**
 * Renders the current time in white on a black background and saves it as a
 * single-frame MJPEG file, usable by Chromium as a fake webcam feed
 * (--use-fake-device-for-media-stream --use-file-for-fake-video-capture=...).
 *
 * The text is drawn mirrored because Snapchat Web flips the (selfie) camera
 * feed, so it reads correctly on the snap.
 *
 * The time is formatted in the TZ environment variable's timezone when set
 * (e.g. TZ=Europe/Paris), otherwise in the system timezone.
 */
export async function renderTimeImage(file = "time-snap.mjpeg", chromeArgs = []) {
  const time = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: process.env.TZ || undefined,
  }).format(new Date());

  const browser = await puppeteer.launch({ headless: true, args: chromeArgs });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    await page.setContent(`
      <body style="margin:0;height:100vh;background:#000;display:flex;
                   align-items:center;justify-content:center;">
        <div style="color:#fff;font:700 120px 'Liberation Sans',sans-serif;
                    transform:scaleX(-1);">
          ${time}
        </div>
      </body>`);
    await page.screenshot({ path: file, type: "jpeg", quality: 95 });
  } finally {
    await browser.close();
  }

  console.log(`Time image rendered: ${time}`);
  return path.resolve(file);
}
