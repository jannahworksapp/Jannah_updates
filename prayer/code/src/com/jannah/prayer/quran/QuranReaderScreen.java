package com.jannah.prayer.quran;

import android.content.Context;
import android.graphics.Typeface;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/**
 * The Quran section: the surah list, and the mushaf reader that opens at the page of any surah or ayah.
 * Nothing is laid out here: the reader draws pages the engine has already built.
 */
public final class QuranReaderScreen extends FrameLayout {

    private static final String TAG = "JannahQuran";

    private final MushafPages pages;
    private final MushafView mushaf;
    private final LinearLayout list;
    private final ScrollView listScroll;
    private final TextView title;
    private boolean showingPage;

    public QuranReaderScreen(Context c, MushafPages pages, MushafEngine engine, float textSizeSp) {
        super(c);
        this.pages = pages;
        float d = c.getResources().getDisplayMetrics().density;
        setBackgroundColor(0xFF0B1F1A);

        LinearLayout column = new LinearLayout(c);
        column.setOrientation(LinearLayout.VERTICAL);

        title = new TextView(c);
        title.setTextSize(17);
        title.setTextColor(0xFFD4AF37);
        title.setGravity(Gravity.CENTER);
        title.setPadding((int) (12 * d), (int) (12 * d), (int) (12 * d), (int) (8 * d));
        column.addView(title, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        list = new LinearLayout(c);
        list.setOrientation(LinearLayout.VERTICAL);
        listScroll = new ScrollView(c);
        listScroll.addView(list, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        column.addView(listScroll, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        mushaf = new MushafView(c, pages, engine, textSizeSp);
        mushaf.setOnVerse((page, surah, ayah) -> {
            title.setText(pages.name(surah) + "  " + MushafTextBuilder.toArabicDigits(ayah) + "  \u00b7  "
                    + MushafTextBuilder.toArabicDigits(page) + "/" + MushafTextBuilder.toArabicDigits(pages.pageCount()));
        });
        mushaf.setVisibility(View.GONE);
        column.addView(mushaf, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        addView(column, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        buildList();
        showList();
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    private void buildList() {
        list.removeAllViews();
        for (int s = 1; s <= 114; s++) {
            final int sid = s;
            TextView row = new TextView(getContext());
            row.setText(MushafTextBuilder.toArabicDigits(s) + "   " + pages.name(s));
            row.setTextSize(18);
            row.setTextColor(0xFFF3EFE0);
            row.setPadding(dp(16), dp(12), dp(16), dp(12));
            row.setOnClickListener(v -> openSurah(sid, 1));
            list.addView(row, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        }
    }

    public void showList() {
        showingPage = false;
        listScroll.setVisibility(View.VISIBLE);
        mushaf.setVisibility(View.GONE);
        title.setText("\u0627\u0644\u0642\u0631\u0622\u0646 \u0627\u0644\u0643\u0631\u064a\u0645");
    }

    public void openSurah(int surah, int ayah) {
        showingPage = true;
        listScroll.setVisibility(View.GONE);
        mushaf.setVisibility(View.VISIBLE);
        int page = pages.pageOf(surah, ayah);
        title.setText(pages.name(surah) + "  \u00b7  " + MushafTextBuilder.toArabicDigits(page) + "/" + MushafTextBuilder.toArabicDigits(pages.pageCount()));
        mushaf.openAt(surah, ayah);
    }

    public void gotoPage(int page) {
        showingPage = true;
        listScroll.setVisibility(View.GONE);
        mushaf.setVisibility(View.VISIBLE);
        title.setText("\u0635\u0641\u062d\u0629 " + MushafTextBuilder.toArabicDigits(page) + "/" + MushafTextBuilder.toArabicDigits(pages.pageCount()));
        mushaf.gotoPage(page, "OPEN");
    }

    public boolean isShowingPage() { return showingPage; }

    public MushafView mushaf() { return mushaf; }
}
