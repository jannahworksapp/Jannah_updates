package com.jannah.prayer.quran;

import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds one mushaf page of text from the stored verses of that page, on the worker thread the engine gives it.
 *
 *  1. the verses of the page are read exactly as stored, in mushaf order, crossing surah boundaries when the page does;
 *  2. when a page holds the first ayah of a surah, the surah name and (except for al-Fatiha and at-Tawba) the basmala
 *     are written above it, on their own lines;
 *  3. every verse ends with its own number in the ornate brackets the page uses;
 *  4. lines are broken at the column width, and every line except the first, the last and the surah header lines is
 *     stretched with kashida so the page has an even right edge;
 *  5. the offset of every verse in the final text is recorded, so the highlight and the tap target cannot land on a
 *     neighbouring verse, and the layout is built once, here.
 */
public final class MushafTextBuilder implements MushafEngine.Builder {

    private final MushafPages pages;
    private final float minFill;
    private final int maxKashida;

    public MushafTextBuilder(MushafPages pages) { this(pages, 0.90f, 3); }

    public MushafTextBuilder(MushafPages pages, float minFill, int maxKashida) {
        this.pages = pages; this.minFill = minFill; this.maxKashida = maxKashida;
    }

    @Override public MushafPage build(int page, int width, TextPaint paint) throws Exception {
        int from = pages.firstVerseOfPage(page), to = pages.endVerseOfPage(page);
        if (from < 1 || to < from) throw new IllegalStateException("bad page range " + page);

        int capacity = to - from + 2;
        int[] posStart = new int[capacity], posEnd = new int[capacity];
        int[] posSurah = new int[capacity], posAyah = new int[capacity];
        int pos = 0;

        StringBuilder b = new StringBuilder(1 << 13);
        List<int[]> lines = new ArrayList<int[]>();
        int lineStart = 0, headerLines = 0, prefix = 0;

        for (int g = from; g <= to; g++) {
            int s = pages.surahOfVerse(g), a = pages.ayahOfVerse(g);
            if (a == 1) {
                if (b.length() > 0) b.append('\n');
                b.append(pages.name(s)).append('\n');
                if (s != 1 && s != 9) b.append(pages.basmala()).append('\n');
                lineStart = b.length();
                headerLines = countLines(b);
                prefix = b.length();
            }
            pos++;
            posSurah[pos] = s;
            posAyah[pos] = a;
            posStart[pos] = b.length();

            String[] words = pages.verse(g).split(" ");
            for (int i = 0; i < words.length; i++) {
                String w = words[i];
                if (w.length() == 0) continue;
                if (b.length() > lineStart) {
                    String cand = b.substring(lineStart) + " " + w;
                    if (paint.measureText(cand) > width) {
                        lines.add(new int[]{lineStart, b.length()});
                        b.append('\n');
                        lineStart = b.length();
                    } else {
                        b.append(' ');
                    }
                }
                b.append(w);
            }
            b.append(' ').append('\uFD3F').append(toArabicDigits(a)).append('\uFD3E');
            posEnd[pos] = b.length();
        }
        lines.add(new int[]{lineStart, b.length()});

        String filled = fill(b.toString(), width, paint, headerLines);

        int[] s2 = new int[capacity], e2 = new int[capacity];
        int search = 0, v = 1;
        while (v <= pos) {
            int open = filled.indexOf('\uFD3F', search);
            int close = open < 0 ? -1 : filled.indexOf('\uFD3E', open);
            if (open < 0 || close < 0) break;
            e2[v] = close + 1;
            s2[v] = (v == 1) ? Math.min(prefix, open) : e2[v - 1];
            search = close + 1;
            v++;
        }
        if (v <= pos) throw new IllegalStateException("verse marks missing on page " + page + " at " + v);

        StaticLayout layout = StaticLayout.Builder.obtain(filled, 0, filled.length(), paint, width)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setIncludePad(false)
                .build();
        return new MushafPage(page, filled, layout, s2, e2, posSurah, posAyah, pos);
    }

    private static int countLines(StringBuilder b) {
        int n = 0;
        for (int i = 0; i < b.length(); i++) if (b.charAt(i) == '\n') n++;
        return n;
    }

    /** Stretches the body lines with kashida up to the column width; header lines, the first and the last stay as they are. */
    private String fill(String broken, int width, TextPaint paint, int skip) {
        String[] parts = broken.split("\n", -1);
        StringBuilder out = new StringBuilder(broken.length() + 256);
        for (int i = 0; i < parts.length; i++) {
            String line = parts[i];
            boolean edge = i < skip || i == 0 || i == parts.length - 1;
            if (!edge && line.length() > 3) {
                for (int k = 0; k < maxKashida; k++) {
                    if (paint.measureText(line) >= width * minFill) break;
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

    /** Picks a letter inside a word to stretch: from the middle outwards, never a space, a mark or a verse bracket. */
    private static int kashidaSpot(String line, int round) {
        int len = line.length();
        if (len < 4) return -1;
        int mid = len / 2;
        for (int d = 0; d < len / 2; d++) {
            int[] cands = {mid + d + round, mid - d - round};
            for (int at : cands) {
                if (at <= 1 || at >= len - 1) continue;
                char c = line.charAt(at), p = line.charAt(at - 1);
                if (c == ' ' || p == ' ') continue;
                if (c == '\u0640' || p == '\u0640') continue;
                if (c >= '\u064B' && c <= '\u065F') continue;
                if (c == '\uFD3F' || c == '\uFD3E' || p == '\uFD3F' || p == '\uFD3E') continue;
                return at;
            }
        }
        return -1;
    }

    private static final char[] AR = {'\u0660', '\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669'};

    static String toArabicDigits(int n) {
        String s = Integer.toString(n);
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) b.append(AR[s.charAt(i) - '0']);
        return b.toString();
    }
}
