package com.jannah.prayer.quran;

import android.content.res.AssetManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;

/**
 * The 604 mushaf pages over the stored Tanzil text, divided exactly as the reference build divides them
 * (the page marks in assets/quran_marks.json). The stored text is never edited here: this class only says
 * which verses belong to which page, and which surah and ayah a verse is.
 */
public final class MushafPages {

    public static final int PAGES = 604;
    public static final int VERSES = 6236;

    private final String[] text = new String[VERSES + 2];
    private final int[] surahOf = new int[VERSES + 2];
    private final int[] ayahOf = new int[VERSES + 2];
    private final int[] surahFirst = new int[116];
    private final String[] name = new String[115];
    private final int[] pageFirst = new int[PAGES + 2];
    private int count;
    private String basmala = "";

    public static MushafPages load(AssetManager am) throws Exception {
        MushafPages m = new MushafPages();
        int n = 0;
        BufferedReader r = new BufferedReader(new InputStreamReader(am.open("quran-uthmani-tanzil.txt"), "UTF-8"));
        try {
            String line;
            while ((line = r.readLine()) != null) {
                if (line.length() == 0 || line.charAt(0) == '#') continue;
                int a = line.indexOf('|');
                if (a < 0) continue;
                int b = line.indexOf('|', a + 1);
                if (b < 0) continue;
                int s = Integer.parseInt(line.substring(0, a).trim());
                int v = Integer.parseInt(line.substring(a + 1, b).trim());
                if (s < 1 || s > 114 || v < 1) continue;
                n++;
                if (n > VERSES) throw new IllegalStateException("more than " + VERSES + " verses");
                m.text[n] = line.substring(b + 1);
                m.surahOf[n] = s;
                m.ayahOf[n] = v;
                if (v == 1) m.surahFirst[s] = n;
            }
        } finally {
            r.close();
        }
        if (n != VERSES) throw new IllegalStateException("verse count " + n + " != " + VERSES);
        m.count = n;
        m.basmala = m.text[m.surahFirst[1]];

        JSONArray na = new JSONArray(read(am, "suwar.json"));
        for (int i = 0; i < na.length(); i++) {
            JSONObject o = na.getJSONObject(i);
            int id = o.getInt("id");
            if (id >= 1 && id <= 114) m.name[id] = o.getString("ar");
        }

        JSONArray pg = new JSONObject(read(am, "quran_marks.json")).getJSONArray("pg");
        if (pg.length() != PAGES) throw new IllegalStateException("page marks " + pg.length() + " != " + PAGES);
        for (int p = 1; p <= PAGES; p++) {
            JSONArray at = pg.getJSONArray(p - 1);
            int s = at.getInt(0), v = at.getInt(1);
            if (s < 1 || s > 114 || m.surahFirst[s] <= 0) throw new IllegalStateException("bad page mark " + p);
            m.pageFirst[p] = m.surahFirst[s] + v - 1;
        }
        m.pageFirst[PAGES + 1] = n + 1;
        if (m.pageFirst[1] != 1) throw new IllegalStateException("page 1 does not start at verse 1");
        return m;
    }

    private static String read(AssetManager am, String file) throws Exception {
        StringBuilder b = new StringBuilder();
        BufferedReader r = new BufferedReader(new InputStreamReader(am.open(file), "UTF-8"));
        try {
            String line;
            while ((line = r.readLine()) != null) b.append(line);
        } finally {
            r.close();
        }
        return b.toString();
    }

    public int pageCount() { return PAGES; }

    public int verseCount() { return count; }

    public String name(int surah) { return name[surah] == null ? "" : name[surah]; }

    public String basmala() { return basmala; }

    public int firstVerseOfPage(int page) { return pageFirst[page]; }

    public int endVerseOfPage(int page) { return pageFirst[page + 1] - 1; }

    public int firstVerseOf(int surah) { return surahFirst[surah]; }

    public int lastVerseOf(int surah) { return surah == 114 ? count : surahFirst[surah + 1] - 1; }

    public int surahOfVerse(int g) { return surahOf[g]; }

    public int ayahOfVerse(int g) { return ayahOf[g]; }

    public String verse(int g) { return text[g]; }

    /** The page that holds one ayah. */
    public int pageOf(int surah, int ayah) {
        int g = surahFirst[surah] + ayah - 1;
        int lo = 1, hi = PAGES;
        while (lo < hi) {
            int mid = (lo + hi + 1) >>> 1;
            if (pageFirst[mid] <= g) lo = mid; else hi = mid - 1;
        }
        return lo;
    }
}
