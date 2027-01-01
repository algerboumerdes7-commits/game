package com.example.smarthome;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.ValueCallback;
import java.util.concurrent.atomic.AtomicBoolean;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

public class MainActivity extends Activity {
    private WebView web;
    private Recorder recorder;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setMediaPlaybackRequiresUserGesture(false); // alarm sound
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        web.setWebChromeClient(new WebChromeClient());
        // the page is a local asset; the bridge only saves camera photos and videos
        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
    }

    // Android 6 to 9 need the storage permission
    private boolean mayWrite(String button) {
        if (Build.VERSION.SDK_INT >= 29 || checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)
                == PackageManager.PERMISSION_GRANTED) return true;
        requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
        toast("اسمح بالوصول إلى التخزين ثم اضغط زر " + button + " مرة أخرى");
        return false;
    }

    // one recording at a time; its pictures go back to the page, dropping those it is too slow for
    private synchronized boolean record(String url) {
        if (recorder != null && recorder.isAlive()) return false;
        final AtomicBoolean busy = new AtomicBoolean();
        recorder = new Recorder(this, url, new Recorder.Listener() {
            @Override public void picture(byte[] jpeg) {
                if (!busy.compareAndSet(false, true)) return;
                final String script = "window.recFrame&&recFrame('" + Base64.encodeToString(jpeg, Base64.NO_WRAP) + "')";
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        web.evaluateJavascript(script, new ValueCallback<String>() {
                            @Override public void onReceiveValue(String value) { busy.set(false); }
                        });
                    }
                });
            }

            @Override public void ended(final String message) {
                if (!message.isEmpty()) toast(message);
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        web.evaluateJavascript("window.recEnded&&recEnded()", null);
                    }
                });
            }
        });
        recorder.start();
        return true;
    }

    private synchronized void endRecording() {
        if (recorder != null) recorder.finish();
    }

    // leaving the app closes the video file properly
    @Override protected void onStop() {
        endRecording();
        super.onStop();
    }

    private class Bridge {
        @JavascriptInterface public boolean startRecording(String url) {
            return url != null && url.startsWith("http://") && mayWrite("التسجيل") && record(url);
        }

        @JavascriptInterface public void stopRecording() {
            endRecording();
        }

        @JavascriptInterface public void savePhoto(final String url, final int rotation) {
            if (url == null || !url.startsWith("http://")) return;
            if (!mayWrite("الصورة")) return;
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        save(download(url), rotation);
                        toast("حُفظت الصورة في Pictures/SmartHome");
                    } catch (Exception e) {
                        toast("تعذر حفظ الصورة");
                    }
                }
            }).start();
        }
    }

    private Bitmap download(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(5000);
        c.setReadTimeout(8000);
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream data = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int n;
            while ((n = in.read(buffer)) > 0) {
                data.write(buffer, 0, n);
                if (data.size() > 5000000) throw new IOException("too large");
            }
            Bitmap photo = BitmapFactory.decodeByteArray(data.toByteArray(), 0, data.size());
            if (photo == null) throw new IOException("not an image");
            return photo;
        } finally {
            c.disconnect();
        }
    }

    private void save(Bitmap photo, int rotation) throws IOException {
        if (rotation != 0) {
            Matrix m = new Matrix();
            m.postRotate(rotation);
            photo = Bitmap.createBitmap(photo, 0, 0, photo.getWidth(), photo.getHeight(), m, true);
        }
        String name = "cam_" + System.currentTimeMillis() + ".jpg";
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Images.Media.DISPLAY_NAME, name);
            values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/SmartHome");
            Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IOException("no uri");
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                photo.compress(Bitmap.CompressFormat.JPEG, 92, out);
            }
        } else {
            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "SmartHome");
            if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("no folder");
            File file = new File(dir, name);
            try (OutputStream out = new FileOutputStream(file)) {
                photo.compress(Bitmap.CompressFormat.JPEG, 92, out);
            }
            MediaScannerConnection.scanFile(this, new String[]{file.getPath()}, null, null);
        }
    }

    private void toast(final String text) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                Toast.makeText(MainActivity.this, text, Toast.LENGTH_LONG).show();
            }
        });
    }
}
