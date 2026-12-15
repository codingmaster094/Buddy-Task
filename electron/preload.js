/* eslint-disable @typescript-eslint/no-require-imports */
const { contextBridge, ipcRenderer } = require("electron");

// Existing bridge
contextBridge.exposeInMainWorld("electronAPI", {
  ping: () => ipcRenderer.invoke("app:ping"),
  closeOverlay: () => ipcRenderer.send("overlay:close"),
});

// Paani Buddy reminder popup bridge
contextBridge.exposeInMainWorld("paaniBuddy", {
  closePopup: () => ipcRenderer.send("popup:close"),
  setIgnoreMouse: (ignore) => ipcRenderer.send("popup:ignore-mouse", ignore),
});
