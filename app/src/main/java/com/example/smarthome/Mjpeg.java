package com.example.smarthome;

import java.io.BufferedInputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;

/** Reads the pictures of a multipart/x-mixed-replace stream that gives each one's Content-Length. */
final class Mjpeg {
    private final DataInputStream in;

    Mjpeg(InputStream stream) {
        in = new DataInputStream(new BufferedInputStream(stream, 16384));
    }

    byte[] next() throws IOException {
        int length = -1;
        while (true) {
            String line = line();
            if (line.regionMatches(true, 0, "Content-Length:", 0, 15)) {
                try {
                    length = Integer.parseInt(line.substring(15).trim());
                } catch (NumberFormatException e) {
                    throw new IOException("bad length");
                }
            } else if (line.isEmpty() && length >= 0) {
                if (length < 4 || length > 5000000) throw new IOException("bad length");
                byte[] picture = new byte[length];
                in.readFully(picture);
                return picture;
            }
        }
    }

    private String line() throws IOException {
        StringBuilder s = new StringBuilder();
        for (int c = in.read(); c != '\n'; c = in.read()) {
            if (c < 0) throw new IOException("stream ended");
            if (c != '\r') s.append((char) c);
            if (s.length() > 200) throw new IOException("not a camera stream");
        }
        return s.toString();
    }
}
