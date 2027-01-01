package com.example.smarthome;

import android.content.ContentValues;
import android.content.Context;
import android.graphics.BitmapFactory;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.provider.MediaStore;
import java.io.File;
import java.io.IOException;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.channels.FileChannel;

/**
 * Saves a camera stream to Movies/SmartHome. The camera serves one viewer at a time,
 * so the recorder is that viewer and hands the pictures back for display.
 */
final class Recorder extends Thread {
    interface Listener {
        void picture(byte[] jpeg);
        void ended(String message);
    }

    private static final long MAX_BYTES = 1000000000L; // then continue in a new file
    private final Context context;
    private final String url;
    private final Listener listener;
    private volatile boolean stopped;
    private AviWriter avi;
    private FileChannel channel;
    private ParcelFileDescriptor descriptor;
    private File file;
    private Uri uri;
    private long started, last;
    private int width, height, saved, part;

    Recorder(Context context, String url, Listener listener) {
        this.context = context.getApplicationContext();
        this.url = url;
        this.listener = listener;
    }

    void finish() { stopped = true; }

    @Override public void run() {
        boolean lost = false, failed = false;
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(5000);
            c.setReadTimeout(8000);
            Mjpeg stream = new Mjpeg(c.getInputStream());
            while (!stopped) {
                byte[] jpeg;
                try {
                    jpeg = stream.next();
                } catch (IOException e) {
                    lost = true;
                    break;
                }
                write(jpeg);
                listener.picture(jpeg);
            }
        } catch (Exception e) {
            failed = true;
        }
        if (c != null) c.disconnect();
        try {
            close();
        } catch (IOException e) {
            failed = true;
        }
        String where = saved == 0 ? "" : "حُفظ الفيديو في Movies/SmartHome";
        if (failed) where = "تعذر التسجيل. " + where;
        else if (lost) where = "انقطع البث. " + where;
        listener.ended(where);
    }

    private void write(byte[] jpeg) throws IOException {
        BitmapFactory.Options size = new BitmapFactory.Options();
        size.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(jpeg, 0, jpeg.length, size);
        if (size.outWidth <= 0 || size.outHeight <= 0) return; // damaged picture
        // one file has one resolution
        if (avi != null && (size.outWidth != width || size.outHeight != height || avi.size() > MAX_BYTES)) close();
        last = SystemClock.elapsedRealtime();
        if (avi == null) {
            width = size.outWidth;
            height = size.outHeight;
            open();
            avi = new AviWriter(channel, width, height);
            started = last;
        }
        avi.add(jpeg);
    }

    private void open() throws IOException {
        String name = "cam_" + System.currentTimeMillis() + "_" + (++part) + ".avi";
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Video.Media.DISPLAY_NAME, name);
            values.put(MediaStore.Video.Media.MIME_TYPE, "video/avi");
            values.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/SmartHome");
            uri = context.getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IOException("no uri");
            descriptor = context.getContentResolver().openFileDescriptor(uri, "rw");
            if (descriptor == null) throw new IOException("no file");
            channel = new java.io.FileOutputStream(descriptor.getFileDescriptor()).getChannel();
        } else {
            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES), "SmartHome");
            if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("no folder");
            file = new File(dir, name);
            channel = new RandomAccessFile(file, "rw").getChannel();
        }
    }

    private void close() throws IOException {
        if (channel == null) return;
        try {
            if (avi != null && avi.frames() > 0) {
                // the last picture is shown as long as the others
                long ms = last - started;
                avi.finish(avi.frames() > 1 ? ms * avi.frames() / (avi.frames() - 1) : 100);
                saved++;
            }
        } finally {
            avi = null;
            channel.close();
            channel = null;
            if (descriptor != null) descriptor.close();
            descriptor = null;
            if (file != null) MediaScannerConnection.scanFile(context, new String[]{file.getPath()}, null, null);
        }
    }
}
