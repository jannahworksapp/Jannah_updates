package com.jannah.prayer.quran;

import android.os.Handler;
import android.os.Looper;
import android.text.TextPaint;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Builds and caches mushaf pages, never on the main thread.
 *
 *  1. a page is built only on a worker thread; the main thread receives the finished page;
 *  2. the finished page is cached per page number + column width + text size, so a page that was built is shown again
 *     at once and scrolling back never rebuilds;
 *  3. the page on screen is built on the high priority thread, its neighbours on a low priority one, so prefetching
 *     can never delay the page the reader is looking at;
 *  4. a build whose page is no longer wanted is dropped instead of posted;
 *  5. a failed build is retried with a growing backoff, without a limit.
 */
public final class MushafEngine {

    public interface Builder { MushafPage build(int page, int width, TextPaint paint) throws Exception; }

    public interface Sink { void onPage(int page, MushafPage ready, Throwable error); }

    private static final int CACHE_MAX = 16;

    private static final Map<String, MushafPage> CACHE = new LinkedHashMap<String, MushafPage>(32, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, MushafPage> e) { return size() > CACHE_MAX; }
    };

    private static final ExecutorService HIGH = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "mushaf-high"); t.setDaemon(true); return t;
    });

    private static final ExecutorService LOW = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(() -> {
            try { android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_BACKGROUND); } catch (Throwable ignored) { }
            r.run();
        }, "mushaf-low");
        t.setDaemon(true); return t;
    });

    private final Builder builder;
    private volatile Runnable onBuilt;   // called on the main thread after any page is cached, prefetched or not
    private final Handler main = new Handler(Looper.getMainLooper());
    private final AtomicInteger generation = new AtomicInteger();

    public MushafEngine(Builder builder) { this.builder = builder; }

    public void setOnBuilt(Runnable r) { onBuilt = r; }

    private static String key(int page, int width, float size) { return page + ":" + width + ":" + Math.round(size); }

    public MushafPage cached(int page, int width, float textSize) {
        synchronized (CACHE) { return CACHE.get(key(page, width, textSize)); }
    }

    public int cachedCount() { synchronized (CACHE) { return CACHE.size(); } }

    public void cancelPending() { generation.incrementAndGet(); }

    /** Builds the page on screen: a cached page comes back immediately, still through the sink so callers have one path. */
    public void load(final int page, final int width, final TextPaint paint, final Sink sink) {
        final MushafPage hit = cached(page, width, paint.getTextSize());
        if (hit != null) { main.post(() -> sink.onPage(page, hit, null)); return; }
        final int gen = generation.incrementAndGet();
        HIGH.execute(() -> run(page, width, paint, gen, true, sink));
    }

    /** Builds a neighbour in the background: it only fills the cache and never reports. */
    public void prefetch(final int page, final int width, final TextPaint paint) {
        if (page < 1 || page > MushafPages.PAGES) return;
        if (cached(page, width, paint.getTextSize()) != null) return;
        final int gen = generation.get();
        LOW.execute(() -> run(page, width, paint, gen, false, null));
    }

    private void run(final int page, final int width, final TextPaint paint, final int gen, final boolean report, final Sink sink) {
        int attempt = 0;
        while (true) {
            if (report && gen != generation.get()) return;
            try {
                MushafPage p = builder.build(page, width, paint);
                synchronized (CACHE) { CACHE.put(key(page, width, paint.getTextSize()), p); }
                if (report && gen == generation.get()) main.post(() -> sink.onPage(page, p, null));
                final Runnable cb = onBuilt;
                if (cb != null) main.post(cb);
                return;
            } catch (Throwable t) {
                if (!report) return;
                attempt++;
                if (gen != generation.get()) return;
                main.post(() -> sink.onPage(page, null, t));
                try { Thread.sleep(Math.min(4000L, 250L * (1L << Math.min(attempt, 4)))); }
                catch (InterruptedException ie) { return; }
            }
        }
    }
}
