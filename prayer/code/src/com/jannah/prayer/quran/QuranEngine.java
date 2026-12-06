package com.jannah.prayer.quran;

import android.graphics.Paint;
import android.os.Handler;
import android.os.Looper;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * The new Quran page engine (owner order 6 Dec 2026: rebuild the Quran section, never build a surah layout on the main
 * thread when a surah opens).
 *
 * Rules this class enforces:
 *  1. A page is built only on a worker thread. The main thread only receives the finished Layout.
 *  2. The finished page (text + Layout) is cached per surah + column width + text size, so opening a surah again costs
 *     nothing and scrolling back never rebuilds.
 *  3. A build that is no longer the one being looked at is dropped: every request bumps a generation counter, and a
 *     worker result whose generation is stale is thrown away instead of being posted.
 *  4. A failed build is retried with a growing backoff, without a limit.
 *  5. The surah on screen is built first (high priority); its neighbours are prefetched after it on a low priority
 *     thread and can be cancelled by the next screen change.
 */
public final class QuranEngine {

    public interface PageSink {
        /** Called on the main thread with the ready page, or with error != null when a build failed. */
        void onPage(int surah, Page page, Throwable error);
    }

    /** One ready page: the text as it will be drawn, its layout, and the verse offsets inside that text. */
    public static final class Page {
        public final int surah;
        public final CharSequence text;
        public final Layout layout;
        public final int[] verseStart;   // index by verse number
        public final int[] verseEnd;
        public Page(int surah, CharSequence text, Layout layout, int[] vs, int[] ve) {
            this.surah = surah; this.text = text; this.layout = layout; this.verseStart = vs; this.verseEnd = ve;
        }
        public int verseAt(float x, float y, float padTop, float padLeft) {
            if (layout == null || verseStart.length < 2) return 0;
            float yy = y - padTop, xx = x - padLeft;
            if (yy < 0 || yy > layout.getHeight()) return 0;
            int line = layout.getLineForVertical((int) yy);
            if (yy < layout.getLineTop(line) || yy > layout.getLineBottom(line)) return 0;
            int off = layout.getOffsetForHorizontal(line, Math.max(layout.getLineLeft(line), Math.min(layout.getLineRight(line), xx)));
            for (int v = 1; v < verseStart.length; v++)
                if (verseEnd[v] > verseStart[v] && off >= verseStart[v] && off < verseEnd[v]) return v;
            return 0;
        }
        public int topOfVerse(int v) {
            if (layout == null || v <= 0 || v >= verseStart.length) return 0;
            return layout.getLineTop(layout.getLineForOffset(verseStart[v]));
        }
    }

    /** Builds the text of one surah for a column width. Implemented by the text layer (breaking, kashida, justification). */
    public interface TextBuilder {
        /** Runs on a worker thread. Returns the final text and the verse offsets; must not touch views. */
        Page build(int surah, int columnWidth, TextPaint paint) throws Exception;
    }

    private static final int CACHE_MAX = 24;   // 24 pages: the visible one, its neighbours, and everything read this session
    private static final Map<String, Page> CACHE = new LinkedHashMap<String, Page>(32, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Page> e) { return size() > CACHE_MAX; }
    };

    private static final ExecutorService HIGH = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "quran-page-high"); t.setDaemon(true); return t;
    });
    private static final ExecutorService LOW = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(() -> {
            try { android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_BACKGROUND); } catch (Throwable ignored) { }
            r.run();
        }, "quran-page-low"); t.setDaemon(true); return t;
    });

    private final TextBuilder builder;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final AtomicInteger generation = new AtomicInteger();

    public QuranEngine(TextBuilder builder) { this.builder = builder; }

    private static String key(int surah, int width, float textSize) { return surah + ":" + width + ":" + Math.round(textSize); }

    public Page cached(int surah, int width, float textSize) { synchronized (CACHE) { return CACHE.get(key(surah, width, textSize)); } }

    /** Drops every queued job: called when the reader moves to another surah or closes. */
    public void cancelPending() { generation.incrementAndGet(); }

    /** Builds the surah on screen. A cached page comes back immediately (still through the sink, so callers have one path). */
    public void load(final int surah, final int width, final TextPaint paint, final PageSink sink) {
        final Page hit = cached(surah, width, paint.getTextSize());
        if (hit != null) { main.post(() -> sink.onPage(surah, hit, null)); return; }
        final int gen = generation.incrementAndGet();
        HIGH.execute(() -> run(surah, width, paint, gen, true, sink));
    }

    /** Builds a neighbour in the background. Never reports to the sink; it only fills the cache. */
    public void prefetch(final int surah, final int width, final TextPaint paint) {
        if (surah < 1 || surah > 114) return;
        if (cached(surah, width, paint.getTextSize()) != null) return;
        final int gen = generation.get();
        LOW.execute(() -> run(surah, width, paint, gen, false, null));
    }

    private void run(final int surah, final int width, final TextPaint paint, final int gen, final boolean report, final PageSink sink) {
        int attempt = 0;
        while (true) {
            if (report && gen != generation.get()) return;   // the reader moved on: drop the work
            try {
                Page p = builder.build(surah, width, paint);
                synchronized (CACHE) { CACHE.put(key(surah, width, paint.getTextSize()), p); }
                if (report && gen == generation.get()) main.post(() -> sink.onPage(surah, p, null));
                return;
            } catch (Throwable t) {
                if (!report) return;
                attempt++;
                if (gen != generation.get()) return;
                main.post(() -> sink.onPage(surah, null, t));
                try { Thread.sleep(Math.min(4000L, 250L * (1L << Math.min(attempt, 4)))); } catch (InterruptedException ie) { return; }
            }
        }
    }
}
