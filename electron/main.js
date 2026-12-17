/* eslint-disable @typescript-eslint/no-require-imports */
const {
  app,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
  screen,
  powerMonitor,
  net,
  session,
} = require("electron");
const path = require("path");

const DEV_URL = process.env.ELECTRON_START_URL || "https://buddy-task.vercel.app";
const POLL_INTERVAL_MS = 3000; // 3 seconds

let mainWindow = null;
let overlayWindow = null;
let tray = null;
let isQuitting = false;
let activeTaskId = null;
let lastResumeAt = 0;
let lastPopupClosedAt = 0;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 750,
    minWidth: 800,
    minHeight: 600,
    title: "Task Buddy",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const dashboardUrl = `${DEV_URL.replace(/\/$/, "")}/dashboard`;
  mainWindow.loadURL(dashboardUrl);

  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function getOverlayCoords(workArea, width, height, position) {
  switch (position) {
    case "bottom-left":
      return { x: workArea.x + 16, y: workArea.y + workArea.height - height - 16 };
    case "top-right":
      return { x: workArea.x + workArea.width - width - 16, y: workArea.y + 16 };
    case "top-left":
      return { x: workArea.x + 16, y: workArea.y + 16 };
    case "center":
      return {
        x: workArea.x + Math.round((workArea.width - width) / 2),
        y: workArea.y + Math.round((workArea.height - height) / 2),
      };
    case "bottom-right":
    default:
      return {
        x: workArea.x + workArea.width - width - 16,
        y: workArea.y + workArea.height - height - 16,
      };
  }
}

function createOverlayWindow(task, appSettings = null) {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    return; // Prevent duplicate popups
  }

  activeTaskId = task._id;
  const { workArea } = screen.getPrimaryDisplay();
  const width = 240;
  const height = 380;
  const { x, y } = getOverlayCoords(
    workArea,
    width,
    height,
    task?.popupPosition || appSettings?.popupPosition
  );

  overlayWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      autoplayPolicy: "no-user-gesture-required",
    },
  });

  // Shuru me mouse clicks pass-through honge, message box par hover karne par active honge
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });

  const category = task.categoryId && typeof task.categoryId === "object" ? task.categoryId : null;
  const character = task.characterId && typeof task.characterId === "object" ? task.characterId : null;
  let video = character?.videoFile || category?.videoFile || "/clips/doraemon/water.mp4";
  if (character?.slug === "courage") {
    if (category?.slug === "lunch-break") video = "/clips/courage/lunch.mp4";
    else if (category?.slug === "tea-break") video = "/clips/courage/tea.mp4";
    else video = "/clips/courage/water.mp4";
  } else if (character?.slug === "doraemon") {
    if (category?.slug === "lunch-break") video = "/clips/doraemon/lunch.mp4";
    else if (category?.slug === "tea-break") video = "/clips/doraemon/tea.mp4";
    else if (category?.slug === "rest-time") video = "/clips/doraemon/rest.mp4";
    else video = "/clips/doraemon/water.mp4";
  } else if (character?.slug === "nobita") {
    if (category?.slug === "lunch-break") video = "/clips/nobita/lunch.mp4";
    else if (category?.slug === "tea-break") video = "/clips/nobita/tea.mp4";
    else if (category?.slug === "rest-time") video = "/clips/nobita/rest.mp4";
    else video = "/clips/nobita/water.mp4";
  } else if (character?.slug === "shinchan") {
    if (category?.slug === "lunch-break") video = "/clips/shinchan/lunch.mp4";
    else if (category?.slug === "tea-break") video = "/clips/shinchan/tea.mp4";
    else video = "/clips/shinchan/water.mp4";
  } else if (character?.slug === "tom") {
    if (category?.slug === "lunch-break") video = "/clips/tom/lunch.mp4";
    else if (category?.slug === "tea-break") video = "/clips/tom/tea.mp4";
    else video = "/clips/tom/water.mp4";
  } else if (character?.slug === "jerry") {
    if (category?.slug === "lunch-break") video = "/clips/jerry/lunch.mp4";
    else video = "/clips/jerry/water.mp4";
  }
  const doneLabel = category?.doneLabel || "Pee liya";
  const snoozeLabel = category?.snoozeLabel || "Baad me";

  const reminderUrl = `${DEV_URL}/reminder?taskId=${encodeURIComponent(
    task._id
  )}&title=${encodeURIComponent(task.title)}&video=${encodeURIComponent(
    video
  )}&doneLabel=${encodeURIComponent(doneLabel)}&snoozeLabel=${encodeURIComponent(
    snoozeLabel
  )}`;
  overlayWindow.loadURL(reminderUrl);

  overlayWindow.once("ready-to-show", () => {
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.show();
    }
  });

  overlayWindow.on("closed", () => {
    overlayWindow = null;
    activeTaskId = null;
    lastPopupClosedAt = Date.now();
  });
}

function createTray() {
  // Simple 16x16 sky-blue dot icon as data URL so no external asset is required
  const iconDataUrl =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAWklEQVR42mNgGAWjAAz+//8fB4M4MDIy/mfAAxghGkDm4dKAbAA2g0GGgAxBNwAXA7IZuAwgxgBcBpBlADEG4DKAJANIMYAcA8gxgBwDyDGAHAPIMYAcAwD5xB8R8Q2l6wAAAABJRU5ErkJggg==";
  const icon = nativeImage.createFromDataURL(iconDataUrl);

  tray = new Tray(icon);
  tray.setToolTip("Task Buddy");

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Open Task Buddy",
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        } else {
          createMainWindow();
        }
      },
    },
    {
      label: "Test Reminder Popup",
      click: () => {
        createOverlayWindow({ _id: "test", title: "Paani piyo!" });
      },
    },
    { type: "separator" },
    {
      label: "Quit",
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.on("double-click", () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function isInQuietHours(startStr, endStr) {
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = (startStr || "22:00").split(":").map(Number);
  const [eh, em] = (endStr || "07:00").split(":").map(Number);
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  if (start <= end) return cur >= start && cur < end;
  return cur >= start || cur < end; // overnight (e.g. 22:00 to 07:00)
}

async function checkDueTasks() {
  // Skip if overlay is already open, within 5s of wake, or within 30s of last popup
  if (overlayWindow && !overlayWindow.isDestroyed()) return;
  if (Date.now() - lastResumeAt < 5000) return;
  if (Date.now() - lastPopupClosedAt < 30000) return;

  try {
    let appSettings = null;
    const settingsRes = await net.fetch(`${DEV_URL}/api/settings`, {
      session: session.defaultSession,
    });
    if (settingsRes.ok) {
      const sJson = await settingsRes.json();
      appSettings = sJson?.data || null;
      if (appSettings?.quietHoursEnabled && isInQuietHours(appSettings.quietStart, appSettings.quietEnd)) {
        return; // Skip reminders during Quiet Hours
      }
    }

    const res = await net.fetch(`${DEV_URL}/api/tasks?due=true`, {
      session: session.defaultSession,
    });
    if (!res.ok) return;

    const json = await res.json();
    const today = new Date().getDay();
    const dueTasks = (json?.data || []).filter((t) => {
      if (Array.isArray(t.daysOfWeek) && t.daysOfWeek.length > 0) {
        return t.daysOfWeek.includes(today);
      }
      return true;
    });
    if (!dueTasks.length) return;

    // Only pick the most recent due task to avoid flooding after sleep
    const latestTask = dueTasks[dueTasks.length - 1];
    if (latestTask._id === activeTaskId) return;

    // For interval tasks, immediately schedule next remindAt & keep pending so it never gets stuck
    const intervalMs = latestTask.intervalSeconds
      ? latestTask.intervalSeconds * 1000
      : latestTask.intervalMinutes
      ? latestTask.intervalMinutes * 60 * 1000
      : null;

    await fetch(`${DEV_URL}/api/tasks/${latestTask._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        intervalMs
          ? {
              status: "pending",
              remindAt: new Date(Date.now() + intervalMs).toISOString(),
            }
          : { status: "triggered" }
      ),
    });

    createOverlayWindow(latestTask, appSettings);
  } catch {
    // Silent retry on next interval if Next.js is still starting
  }
}

ipcMain.handle("app:ping", () => "pong");

ipcMain.on("overlay:close", () => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.close();
  }
});

ipcMain.on("popup:close", (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win && !win.isDestroyed()) {
    win.close();
  }
});

ipcMain.on("popup:ignore-mouse", (event, ignore) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win && !win.isDestroyed()) {
    win.setIgnoreMouseEvents(Boolean(ignore), { forward: true });
  }
});

app.whenReady().then(() => {
  if (app.isPackaged) {
    app.setLoginItemSettings({
      openAtLogin: true,
    });
  }

  createMainWindow();
  createTray();

  powerMonitor.on("resume", () => {
    lastResumeAt = Date.now();
  });

  setInterval(checkDueTasks, POLL_INTERVAL_MS);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });
});

app.on("before-quit", () => {
  isQuitting = true;
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin" && isQuitting) {
    app.quit();
  }
});
