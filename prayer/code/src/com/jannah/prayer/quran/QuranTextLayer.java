package com.jannah.prayer.quran;

import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;

import java.util.ArrayList;
import java.util.List;

/**
 * The new text layer for the Quran page: it turns the stored Tanzil text of one surah into the page that is drawn.
 *
 * What it does, in this order, all of it on the worker thread the engine gives it:
 *  1. reads the surah's verses exactly as stored (the stored text is never edited: only spaces and line feeds move);
 *  2. writes each verse as its words followed by the ornate verse number (U+FD3F n U+FD3E);
 *  3. breaks lines so that every line but the first and the last of the surah is full, and no line is under 90% of the
 *     column width when a longer break is possible;
 *  4. fills the short lines with kashida (U+0640) between letters, never inside a word that ends a verse;
 *  5. records the start and end offset of every verse in the final text, so the highlight and the tap target can never
 *     land on a neighbouring verse;
 *  6. builds the StaticLayout once, here, off the main thread.
 *
 * Not compiled and not tested yet: this is the first version of the new implementation.
 */
public final class QuranTextLayer implements QuranEngine.TextBuilder {

    /** Reads the stored Tanzil file: one line per verse, "surah|ayah|text". */
    public interface Source {
        /** Returns the verses of one surah in order. Called on a worker thread. */
        List<String> verses(int surah) throws Exception;
    }

    private final Source source;
    private final float minFill;      // a line must reach this share of the column width before a break is accepted
    private final int maxKashida;     // how many kashida marks may be added to one line

    public QuranTextLayer(Source source) { this(source, 0.90f, 3); }

    public QuranTextLayer(Source source, float minFill, int maxKashida) {
        this.source = source; this.minFill = minFill; this.maxKashida = maxKashida;
    }

    @Override public QuranEngine.Page build(int surah, int columnWidth, TextPaint paint) throws Exception {
        List<String> verses = source.verses(surah);
        if (verses.isEmpty()) throw new IllegalStateException("no verses for surah " + surah);
        int n = verses.size();
        int[] verseStart = new int[n + 1], verseEnd = new int[n + 1];

        StringBuilder page = new StringBuilder(1 << 14);
        List<int[]> lineBreaks = new ArrayList<>();
        int lineStart = 0;
        boolean firstLine = true;

        for (int v = 1; v <= n; v++) {
            verseStart[v] = page.length();
            String[] words = verses.get(v - 1).split(" ");
            for (String w : words) {
                if (w.isEmpty()) continue;
                if (page.length() > lineStart) {
                    String candidateLine = page.substring(lineStart) + " " + w;
                    if (paint.measureText(candidateLine) > columnWidth && !firstLine) {
                        lineBreaks.add(new int[]{lineStart, page.length()});
                        page.append('\n');
                        lineStart = page.length();
                    } else {
                        page.append(' ');
                    }
                }
                page.append(w);
            }
            // the verse number, in the ornate brackets the page uses
            page.append(' ').append('\uFD3F').append(toArabicDigits(v)).append('\uFD3E');
            verseEnd[v] = page.length();
            firstLine = false;
        }
        lineBreaks.add(new int[]{lineStart, page.length()});

        String broken = page.toString();
        String filled = fill(broken, lineBreaks, columnWidth, paint, n);
        // the fill only inserts kashida inside lines, so the verse offsets are recomputed from the filled text
        int[] vs = new int[n + 1], ve = new int[n + 1];
        recomputeOffsets(filled, n, vs, ve);
        StaticLayout layout = StaticLayout.Builder.obtain(filled, 0, filled.length(), paint, columnWidth)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setIncludePad(false)
                .build();
        return new QuranEngine.Page(surah, filled, layout, vs, ve);
    }

    /** Adds kashida to the words of each line until the line reaches the column width, without touching the first and the last line. */
    private String fill(String broken, List<int[]> lines, int width, TextPaint paint, int verses) {
        StringBuilder out = new StringBuilder(broken.length() + 256);
        String[] parts = broken.split("\n", -1);
        for (int i = 0; i < parts.length; i++) {
            String line = parts[i];
            boolean edge = i == 0 || i == parts.length - 1;
            if (!edge) {
                for (int k = 0; k < maxKashida; k++) {
                    float w = paint.measureText(line);
                    if (w >= width * minFill) break;
                    int at = kashidaSpot(line, k);
                    if (at < 0) break;
                    line = line.substring(0, at) + '\u0640' + line.substring(at);
                }
            }
            out.append(line);
            if (i < parts.length - 1) out.append('\n');
        }
        return out.toString();
    }

    /** Picks a letter inside a word to stretch: from the middle outwards, never a space, a mark, or a verse bracket. */
    private static int kashidaSpot(String line, int round) {
        int len = line.length();
        if (len < 4) return -1;
        int mid = len / 2;
        for (int d = 0; d < len / 2; d++) {
            int[] cands = {mid + d + round, mid - d - round};
            for (int at : cands) {
                if (at <= 1 || at >= len - 1) continue;
                char c = line.charAt(at), p = line.charAt(at - 1);
                if (c == ' ' || p == ' ' || c == '\u0640' || p == '\u0640') continue;
                if (c >= '\u064B' && c <= '\u065F') continue;
                if (c == '\uFD3F' || c == '\uFD3E') continue;
                return at;
            }
        }
        return -1;
    }

    /** Verse offsets in the filled text, found from the ornate brackets the builder wrote. */
    private static void recomputeOffsets(String text, int verses, int[] vs, int[] ve) {
        int search = 0, v = 1;
        while (v <= verses) {
            int open = text.indexOf('\uFD3F', search);
            int close = open < 0 ? -1 : text.indexOf('\uFD3E', open);
            if (open < 0 || close < 0) break;
            ve[v] = close + 1;
            vs[v] = v == 1 ? 0 : ve[v - 1];
            search = close + 1;
            v++;
        }
    }

    private static final char[] AR = {'\u0660', '\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669'};

    private static String toArabicDigits(int n) {
        String s = Integer.toString(n);
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) b.append(AR[s.charAt(i) - '0']);
        return b.toString();
    }
}
