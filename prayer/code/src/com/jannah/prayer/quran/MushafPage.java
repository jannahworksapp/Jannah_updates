package com.jannah.prayer.quran;

import android.text.Layout;

/**
 * One ready mushaf page: the text as it will be drawn, its layout, and for every verse position on the page
 * the start and end offset inside that text plus the surah and ayah it is. A page can hold the end of one
 * surah and the start of the next, so positions (not ayah numbers) index these arrays.
 */
public final class MushafPage {

    public final int page;
    public final CharSequence text;
    public final Layout layout;
    public final int[] start;
    public final int[] end;
    public final int[] surah;
    public final int[] ayah;
    public final int positions;

    public MushafPage(int page, CharSequence text, Layout layout,
                      int[] start, int[] end, int[] surah, int[] ayah, int positions) {
        this.page = page; this.text = text; this.layout = layout;
        this.start = start; this.end = end; this.surah = surah; this.ayah = ayah;
        this.positions = positions;
    }

    public int positionAt(float x, float y) {
        if (layout == null || positions < 1) return 0;
        if (y < 0 || y > layout.getHeight()) return 0;
        int line = layout.getLineForVertical((int) y);
        if (y < layout.getLineTop(line) || y > layout.getLineBottom(line)) return 0;
        float left = layout.getLineLeft(line), right = layout.getLineRight(line);
        int off = layout.getOffsetForHorizontal(line, Math.max(left, Math.min(right, x)));
        for (int p = 1; p <= positions; p++)
            if (end[p] > start[p] && off >= start[p] && off < end[p]) return p;
        return 0;
    }

    public int positionOf(int surahNo, int ayahNo) {
        for (int p = 1; p <= positions; p++)
            if (surah[p] == surahNo && ayah[p] == ayahNo) return p;
        return 0;
    }

    public int topOfPosition(int pos) {
        if (layout == null || pos < 1 || pos > positions) return 0;
        return layout.getLineTop(layout.getLineForOffset(start[pos]));
    }

    public int bottomOfPosition(int pos) {
        if (layout == null || pos < 1 || pos > positions) return 0;
        int line = layout.getLineForOffset(Math.max(start[pos], end[pos] - 1));
        return layout.getLineBottom(line);
    }
}
