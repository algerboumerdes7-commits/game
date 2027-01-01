package com.example.smarthome;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.channels.FileChannel;
import java.util.ArrayList;
import java.util.List;

/** Motion-JPEG AVI: the camera's pictures are stored exactly as received, nothing is re-encoded. */
final class AviWriter {
    private static final int HEADER = 224; // bytes before the first picture
    private final FileChannel out;
    private final int width, height;
    private final List<int[]> index = new ArrayList<>(); // offset from 'movi', length
    private long position = HEADER;
    private int largest;

    AviWriter(FileChannel out, int width, int height) throws IOException {
        this.out = out;
        this.width = width;
        this.height = height;
        out.truncate(0);
        writeHeader(100000);
    }

    long size() { return position; }

    int frames() { return index.size(); }

    void add(byte[] jpeg) throws IOException {
        ByteBuffer b = buffer(8 + jpeg.length + (jpeg.length & 1)); // chunks have even sizes
        tag(b, "00dc").putInt(jpeg.length).put(jpeg);
        write(b, position);
        index.add(new int[]{(int) (position - HEADER + 4), jpeg.length});
        largest = Math.max(largest, jpeg.length);
        position += b.capacity();
    }

    /** Writes the index and the final header. durationMs sets the playback speed. */
    void finish(long durationMs) throws IOException {
        ByteBuffer b = buffer(8 + 16 * index.size());
        tag(b, "idx1").putInt(16 * index.size());
        for (int[] f : index) tag(b, "00dc").putInt(0x10).putInt(f[0]).putInt(f[1]);
        write(b, position);
        long perFrame = index.isEmpty() ? 100000 : Math.max(1000, durationMs * 1000 / index.size());
        writeHeader((int) Math.min(perFrame, 10000000));
    }

    private void writeHeader(int usPerFrame) throws IOException {
        int frames = index.size();
        long end = position + (frames > 0 ? 8 + 16 * frames : 0);
        ByteBuffer b = buffer(HEADER);
        tag(b, "RIFF").putInt((int) (end - 8));
        tag(b, "AVI ");
        tag(b, "LIST").putInt(192);
        tag(b, "hdrl");
        tag(b, "avih").putInt(56).putInt(usPerFrame).putInt(0).putInt(0).putInt(0x10).putInt(frames)
                .putInt(0).putInt(1).putInt(largest).putInt(width).putInt(height)
                .putInt(0).putInt(0).putInt(0).putInt(0);
        tag(b, "LIST").putInt(116);
        tag(b, "strl");
        tag(b, "strh").putInt(56);
        tag(b, "vids");
        tag(b, "MJPG").putInt(0).putInt(0).putInt(0).putInt(usPerFrame).putInt(1000000).putInt(0)
                .putInt(frames).putInt(largest).putInt(-1).putInt(0)
                .putShort((short) 0).putShort((short) 0).putShort((short) width).putShort((short) height);
        tag(b, "strf").putInt(40).putInt(40).putInt(width).putInt(height)
                .putShort((short) 1).putShort((short) 24);
        tag(b, "MJPG").putInt(width * height * 3).putInt(0).putInt(0).putInt(0).putInt(0);
        tag(b, "LIST").putInt((int) (position - HEADER + 4));
        tag(b, "movi");
        write(b, 0);
    }

    private static ByteBuffer buffer(int size) {
        return ByteBuffer.allocate(size).order(ByteOrder.LITTLE_ENDIAN);
    }

    private static ByteBuffer tag(ByteBuffer b, String name) {
        for (int k = 0; k < 4; k++) b.put((byte) name.charAt(k));
        return b;
    }

    private void write(ByteBuffer b, long at) throws IOException {
        b.position(0);
        while (b.hasRemaining()) out.write(b, at + b.position());
    }
}
