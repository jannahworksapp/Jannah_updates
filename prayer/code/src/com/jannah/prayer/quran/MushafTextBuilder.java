package com.jannah.prayer.quran;

import android.text.Layout;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.StaticLayout;
import android.text.TextPaint;
import android.text.style.ForegroundColorSpan;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds one mushaf page of text, on the worker thread the engine gives it, in the shape the reference build draws:
 * every line centred, the surah name and the verse numbers in gold, the basmala on its own line above the first ayah.
 *
 * The stored text carries the basmala inside the first ayah of every surah except at-Tawba, so it is split out of that
 * ayah and written once, above it: the words and their marks are the stored ones, only the line they sit on changes.
 */
public final class MushafTextBuilder implements MushafEngine.Builder {

    public static final int GOLD = 0xFFD4AF37;

    private final MushafPages pages;
    private final String basmalaKey;   // the basmala with its marks removed, for finding it inside an ayah

    public MushafTextBuilder(MushafPages pages) {
        this.pages = pages;
        this.basmalaKey = strip(pages.basmala());
    }

    @Override public MushafPage build(int page, int width, TextPaint paint) throws Exception {
        int from = pages.firstVerseOfPage(page), to = pages.endVerseOfPage(page);
        if (from < 1 || to < from) throw new IllegalStateException("bad page range " + page);

        int capacity = to - from + 2;
        int[] posStart = new int[capacity], posEnd = new int[capacity];
        int[] posSurah = new int[capacity], posAyah = new int[capacity];
        int pos = 0;

        StringBuilder b = new StringBuilder(1 << 13);
        List<int[]> gold = new ArrayList<int[]>();
        int lineStart = 0;

        for (int g = from; g <= to; g++) {
            int s = pages.surahOfVerse(g), a = pages.ayahOfVerse(g);
            String verse = pages.verse(g);
            if (a == 1) {
                if (b.length() > 0) b.append('\n');
                int hs = b.length();
                b.append(pages.name(s));
                gold.add(new int[]{hs, b.length()});
                b.append('\n');
                if (s != 1 && s != 9) {
                    int cut = basmalaEnd(verse);
                    if (cut > 0) {
                        int bs = b.length();
                        b.append(verse, 0, cut);
                        gold.add(new int[]{bs, b.length()});
                        b.append('\n');
                        verse = verse.substring(cut).trim();
                    }
                }
                lineStart = b.length();
            }
            pos++;
            posSurah[pos] = s;
            posAyah[pos] = a;
            posStart[pos] = b.length();

            String[] words = verse.split(" ");
            int lastWordAt = -1;
            for (int i = 0; i < words.length; i++) {
                String w = words[i];
                if (w.length() == 0) continue;
                if (b.length() > lineStart) {
                    String cand = b.substring(lineStart) + " " + w;
                    if (paint.measureText(cand) > width) {
                        b.append('\n');
                        lineStart = b.length();
                    } else {
                        b.append(' ');
                    }
                }
                lastWordAt = b.length();
                b.append(w);
            }
            // the verse number must never stand alone on its own line: if it does not fit after the last word, the last
            // word moves down with it
            String marker = " \uFD3F" + toArabicDigits(a) + "\uFD3E";
            if (lastWordAt > lineStart && paint.measureText(b.substring(lineStart) + marker) > width) {
                b.insert(lastWordAt, '\n');
                lineStart = lastWordAt + 1;
            }
            b.append(' ');
            int ns = b.length();
            b.append('\uFD3F').append(toArabicDigits(a)).append('\uFD3E');
            gold.add(new int[]{ns, b.length()});
            posEnd[pos] = b.length();
        }

        SpannableString text = new SpannableString(b.toString());
        for (int[] r : gold) text.setSpan(new ForegroundColorSpan(GOLD), r[0], Math.min(r[1], text.length()),
                Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);

        StaticLayout layout = StaticLayout.Builder.obtain(text, 0, text.length(), paint, width)
                .setAlignment(Layout.Alignment.ALIGN_CENTER)
                .setIncludePad(false)
                .build();
        return new MushafPage(page, text, layout, posStart, posEnd, posSurah, posAyah, pos);
    }

    /** Where the basmala ends inside the first ayah of a surah, or -1 when the ayah does not start with it. */
    private int basmalaEnd(String verse) {
        if (basmalaKey.length() == 0) return -1;
        StringBuilder plain = new StringBuilder();
        for (int i = 0; i < verse.length(); i++) {
            char c = verse.charAt(i);
            if (isMark(c)) continue;
            plain.append(c);
            if (plain.length() == basmalaKey.length()) {
                if (plain.toString().equals(basmalaKey)) {
                    int end = i + 1;
                    while (end < verse.length() && (verse.charAt(end) == ' ' || isMark(verse.charAt(end)))) end++;
                    return Math.min(end, verse.length());
                }
                return -1;
            }
        }
        return -1;
    }

    private static boolean isMark(char c) {
        if (c >= '\u064B' && c <= '\u065F') return true;
        if (c >= '\u0610' && c <= '\u061A') return true;
        if (c >= '\u06D6' && c <= '\u06DC') return true;
        if (c >= '\u06DF' && c <= '\u06E8') return true;
        if (c >= '\u06EA' && c <= '\u06ED') return true;
        return false;
    }

    private static String strip(String s) {
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (isMark(c)) continue;
            if (c == '\u0671') c = '\u0627';   // alef wasla reads as alef
            b.append(c);
        }
        return b.toString();
    }

    private static final char[] AR = {'\u0660', '\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669'};

    static String toArabicDigits(int n) {
        String s = Integer.toString(n);
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) b.append(AR[s.charAt(i) - '0']);
        return b.toString();
    }
}
