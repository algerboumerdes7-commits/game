package com.example.adbtool;

interface IAdbService {
    /**
     * Runs a command with ADB (shell) identity. Call from a background thread.
     * Pass an empty password to ask the user for approval instead.
     * Returns "code\noutput". Negative codes: -1 failed, -2 waiting for approval,
     * -3 service turned off, -4 denied or wrong password, -5 ADB not connected.
     */
    String exec(String password, in String[] command) = 1;
}
