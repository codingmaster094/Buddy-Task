package com.taskbuddy.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.app.NotificationCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class ReminderForegroundService extends Service {
    private static final String TAG = "TaskBuddyService";
    private static final String CHANNEL_ID = "task_buddy_service";
    private static final int NOTIFICATION_ID = 1001;
    private static final String BASE_URL = "https://buddy-task.vercel.app";
    private static final long POLL_INTERVAL_MS = 15000;

    private Handler mainHandler;
    private ExecutorService executor;
    private Runnable pollRunnable;
    private WindowManager windowManager;
    private View overlayView;
    private final Map<String, Long> lastShownMap = new HashMap<>();

    @Override
    public void onCreate() {
        super.onCreate();
        mainHandler = new Handler(Looper.getMainLooper());
        executor = Executors.newSingleThreadExecutor();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification notification = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }

        startPolling();
        return START_STICKY;
    }

    private void startPolling() {
        if (pollRunnable != null) {
            mainHandler.removeCallbacks(pollRunnable);
        }
        pollRunnable = new Runnable() {
            @Override
            public void run() {
                executor.execute(() -> checkDueTasks());
                mainHandler.postDelayed(this, POLL_INTERVAL_MS);
            }
        };
        mainHandler.postDelayed(pollRunnable, 3000);
    }

    private void checkDueTasks() {
        try {
            String cookies = CookieManager.getInstance().getCookie(BASE_URL);
            if (cookies == null || cookies.isEmpty()) {
                return;
            }

            URL url = new URL(BASE_URL + "/api/tasks?due=true");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Cookie", cookies);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);

            int code = conn.getResponseCode();
            if (code != 200) {
                conn.disconnect();
                return;
            }

            BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            reader.close();
            conn.disconnect();

            JSONArray tasks = new JSONArray(sb.toString());
            if (tasks.length() == 0) {
                return;
            }

            JSONObject task = tasks.getJSONObject(0);
            String taskId = task.optString("_id", "");
            if (taskId.isEmpty()) {
                return;
            }

            long now = System.currentTimeMillis();
            Long lastShown = lastShownMap.get(taskId);
            if (lastShown != null && (now - lastShown) < 60000) {
                return;
            }
            lastShownMap.put(taskId, now);

            String title = task.optString("title", "Task Reminder");
            String message = task.optString("message", "");
            String language = task.optString("language", "en");

            String videoUrl = "";
            String charName = "Buddy";
            JSONObject charObj = task.optJSONObject("characterId");
            if (charObj != null) {
                videoUrl = charObj.optString("videoUrl", "");
                charName = charObj.optString("name", "Buddy");
            }

            Uri.Builder uriBuilder = Uri.parse(BASE_URL + "/reminder").buildUpon()
                    .appendQueryParameter("taskId", taskId)
                    .appendQueryParameter("title", title)
                    .appendQueryParameter("message", message)
                    .appendQueryParameter("language", language)
                    .appendQueryParameter("charName", charName);
            if (!videoUrl.isEmpty()) {
                uriBuilder.appendQueryParameter("videoUrl", videoUrl);
            }

            String finalUrl = uriBuilder.build().toString();
            mainHandler.post(() -> showOverlayPopup(finalUrl));
        } catch (Exception e) {
            Log.e(TAG, "Error polling due tasks", e);
        }
    }

    private void showOverlayPopup(String reminderUrl) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) {
            return;
        }
        if (overlayView != null) {
            return;
        }

        try {
            DisplayMetrics metrics = getResources().getDisplayMetrics();
            int width = (int) (metrics.widthPixels * 0.92);
            int height = (int) (metrics.heightPixels * 0.55);

            int layoutType = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                    ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                    : WindowManager.LayoutParams.TYPE_PHONE;

            WindowManager.LayoutParams params = new WindowManager.LayoutParams(
                    width,
                    height,
                    layoutType,
                    WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                    PixelFormat.TRANSLUCENT
            );
            params.gravity = Gravity.CENTER;

            WebView webView = new WebView(this);
            webView.setBackgroundColor(Color.TRANSPARENT);
            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setMediaPlaybackRequiresUserGesture(false);

            webView.addJavascriptInterface(new Object() {
                @JavascriptInterface
                public void closePopup() {
                    mainHandler.post(() -> removeOverlay());
                }
            }, "AndroidBridge");

            webView.setWebChromeClient(new WebChromeClient() {
                @Override
                public void onCloseWindow(WebView window) {
                    mainHandler.post(() -> removeOverlay());
                }
            });

            webView.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView view, String url) {
                    super.onPageFinished(view, url);
                    // Hook window.close() and postMessage('close-reminder') to remove native overlay
                    view.evaluateJavascript(
                            "window.close = function() { if (window.AndroidBridge) window.AndroidBridge.closePopup(); };" +
                            "window.addEventListener('message', function(e) { if (e.data === 'close-reminder' && window.AndroidBridge) window.AndroidBridge.closePopup(); });",
                            null
                    );
                }
            });

            webView.loadUrl(reminderUrl);
            overlayView = webView;
            windowManager.addView(overlayView, params);
        } catch (Exception e) {
            Log.e(TAG, "Failed to show overlay popup", e);
            overlayView = null;
        }
    }

    private void removeOverlay() {
        if (overlayView != null && windowManager != null) {
            try {
                if (overlayView instanceof WebView) {
                    ((WebView) overlayView).destroy();
                }
                windowManager.removeView(overlayView);
            } catch (Exception e) {
                Log.e(TAG, "Error removing overlay", e);
            } finally {
                overlayView = null;
            }
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "Task Buddy Background Service",
                    NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Keeps Task Buddy reminders active in the background");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    private Notification buildNotification() {
        Intent notificationIntent = new Intent(this, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                this,
                0,
                notificationIntent,
                PendingIntent.FLAG_IMMUTABLE
        );

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle("Task Buddy")
                .setContentText("Background reminders are active")
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentIntent(pendingIntent)
                .setOngoing(true)
                .build();
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        if (mainHandler != null && pollRunnable != null) {
            mainHandler.removeCallbacks(pollRunnable);
        }
        removeOverlay();
        if (executor != null) {
            executor.shutdownNow();
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
