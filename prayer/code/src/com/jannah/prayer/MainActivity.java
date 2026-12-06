package com.jannah.prayer;

import android.app.Activity;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;

import com.jannah.prayer.quran.MushafEngine;
import com.jannah.prayer.quran.MushafPages;
import com.jannah.prayer.quran.MushafTextBuilder;
import com.jannah.prayer.quran.QuranReaderScreen;

/**
 * The rebuilt prayer app. This milestone hosts the Quran section: 604 mushaf pages built off the main thread,
 * prefetched around the page on screen, and opened at any page or any ayah.
 *
 * For measurement the screen can be opened straight at a page or an ayah:
 *   am start -n com.jannah.prayer/.MainActivity -e page 50
 *   am start -n com.jannah.prayer/.MainActivity -e surah 2 -e ayah 255
 *   am start -n com.jannah.prayer/.MainActivity -e page 1 -e scrollto 2
 */
public class MainActivity extends Activity {

    private static final String TAG = "JannahQuran";

    private MushafPages pages;
    private MushafEngine engine;
    private QuranReaderScreen screen;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        final Bundle extras = getIntent() == null ? new Bundle() : getIntent().getExtras();
        new Thread(new Runnable() {
            @Override public void run() {
                long t0 = SystemClock.elapsedRealtime();
                MushafPages loaded = null;
                Throwable error = null;
                try { loaded = MushafPages.load(getAssets()); } catch (Throwable t) { error = t; }
                final MushafPages fp = loaded;
                final Throwable fe = error;
                final long ms = SystemClock.elapsedRealtime() - t0;
                runOnUiThread(new Runnable() {
                    @Override public void run() { onLoaded(fp, fe, ms, extras); }
                });
            }
        }, "mushaf-assets").start();
    }

    private void onLoaded(MushafPages loaded, Throwable error, long ms, Bundle extras) {
        if (error != null || loaded == null) {
            Log.e(TAG, "ASSETS failed", error);
            return;
        }
        pages = loaded;
        engine = new MushafEngine(new MushafTextBuilder(pages));
        Log.i(TAG, "ASSETS verses=" + pages.verseCount() + " pages=" + pages.pageCount() + " load=" + ms + "ms");
        float ts = 24f;
        if (extras != null) ts = (float) num(extras, "ts", 24);
        Log.i(TAG, "TEXTSIZE " + ts);
        screen = new QuranReaderScreen(this, pages, engine, ts);
        setContentView(screen);
        if (extras == null) return;
        int page = num(extras, "page", 0);
        int surah = num(extras, "surah", 0);
        int ayah = num(extras, "ayah", 1);
        final int scrollto = num(extras, "scrollto", 0);
        if (surah > 0) screen.openSurah(surah, ayah);
        else if (page > 0) screen.gotoPage(page);
        if (scrollto > 0) {
            screen.postDelayed(new Runnable() {
                @Override public void run() { screen.mushaf().gotoPage(scrollto, "SCROLLTO"); }
            }, 1500);
        }
    }


    /** adb -e sends strings, so a number has to be read from either type. */
    private static int num(Bundle b, String key, int def) {
        Object o = b.get(key);
        if (o == null) return def;
        if (o instanceof Integer) return ((Integer) o).intValue();
        try { return Integer.parseInt(String.valueOf(o).trim()); } catch (Throwable t) { return def; }
    }

    @Override public void onBackPressed() {
        if (screen != null && screen.isShowingPage()) { screen.showList(); return; }
        super.onBackPressed();
    }
}
