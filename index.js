import SnapBot from "./snapbot.js";
import { renderTimeImage } from "./timeImage.js";
import dotenv from "dotenv";
dotenv.config();

const bot = new SnapBot();

let credentials = {
  username: process.env.USER_NAME,
  password: process.env.USER_PASSWORD,
};

// Optional overrides (used by the Docker image, see Dockerfile):
// HEADLESS=true, USER_DATA_DIR=/path/to/profile, CHROME_ARGS="--flag1 --flag2"
const extraArgs = (process.env.CHROME_ARGS || "").split(" ").filter(Boolean);

async function sendSnap() {
  // The snap is a black frame showing the current time, fed to Chromium as a
  // fake webcam (rendered right before launch).
  const timeImage = await renderTimeImage("time-snap.mjpeg", extraArgs);

  await bot.launchSnapchat({
    headless: process.env.HEADLESS === "true", // false makes the browser visible
    args: [
      "--start-maximized",
      "--force-device-scale-factor=1",
      "--allow-file-access-from-files",
      "--use-fake-ui-for-media-stream", // Bypass permission prompt
      "--enable-media-stream",
      "--use-fake-device-for-media-stream",
      `--use-file-for-fake-video-capture=${timeImage}`,
      ...extraArgs,
    ],
    userDataDir: process.env.USER_DATA_DIR || undefined,
    // userDataDir:
    //   "C:\\Users\\your_name\\AppData\\Local\\Google\\Chrome\\User Data\\Default",
  });

  const isLogged = await bot.isLogged();

  if (!isLogged) {
    await bot.login(credentials);
  } else {
    console.log("Bot is already Logged in");
  }

  await bot.handlePopup();
  // Optional caption, e.g. SNAP_CAPTION="Bonne nuit"
  await bot.captureSnap({ caption: process.env.SNAP_CAPTION });
  await bot.screenshot({ path: "screenshot.png" });
  // SNAP_SHORTCUTS: comma-separated Snapchat shortcut emojis, e.g. "🔥,😎"
  const shortcuts = (process.env.SNAP_SHORTCUTS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (shortcuts.length > 0) {
    await bot.useShortcut(shortcuts);
  } else {
    await bot.send("BestFriends");
  }
  await bot.wait(2000);
  await bot.closeBrowser();
}

sendSnap().catch((error) => {
  console.error(error);
  process.exit(1);
});
