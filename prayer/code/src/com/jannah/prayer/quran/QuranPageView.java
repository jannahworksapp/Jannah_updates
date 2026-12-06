package com.jannah.prayer.quran;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.text.Layout;
import android.view.MotionEvent;
import android.view.View;

/**
 * Draws one ready Quran page. It never builds anything: the page arrives from QuranEngine, so the view itself is cheap
 * and a cached page can be shown again instantly.
 *
 * The highlight is painted on the canvas over the verse's own lines instead of being set as a span on the text, because
 * the text and its layout are shared through the cache: a span would follow the page into every other screen.
 */
public final class QuranPageView extends View {

    public interface OnVerseTap { void onVerse(int verse); }

    private final Paint band = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint rule = new Paint(Paint.ANTI_ALIAS_FLAG);
    private QuranEngine.Page page;
    private int highlighted = -1;
    private int[] pageBreaks = new int[0];
    private OnVerseTap listener;

    public QuranPageView(Context c) {
        super(c);
        setLayoutDirection(LAYOUT_DIRECTION_RTL);
        band.setColor(0x33D4AF37);
        rule.setColor(0x55D4AF37);
    }

    public void setListener(OnVerseTap l) { listener = l; }

    public void setPage(QuranEngine.Page p) {
        page = p;
        highlighted = -1;
        requestLayout();
        invalidate();
    }

    public QuranEngine.Page page() { return page; }

    public void setPageBreaks(int[] breaks) { pageBreaks = breaks == null ? new int[0] : breaks; invalidate(); }

    public void highlightVerse(int v) { highlighted = v; invalidate(); }

    public int highlightedVerse() { return highlighted; }

    @Override protected void onMeasure(int wSpec, int hSpec) {
        int w = MeasureSpec.getSize(wSpec);
        int h = page == null || page.layout == null ? 0 : page.layout.getHeight() + getPaddingTop() + getPaddingBottom();
        setMeasuredDimension(w, resolveSize(h, hSpec));
    }

    @Override protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        if (page == null || page.layout == null) return;
        canvas.save();
        canvas.translate(getPaddingLeft(), getPaddingTop());

        if (highlighted > 0 && highlighted < page.verseStart.length && page.verseEnd[highlighted] > page.verseStart[highlighted]) {
            Layout l = page.layout;
            int from = l.getLineForOffset(page.verseStart[highlighted]);
            int to = l.getLineForOffset(Math.max(page.verseStart[highlighted], page.verseEnd[highlighted] - 1));
            for (int line = from; line <= to; line++) {
                float left = l.getLineLeft(line), right = l.getLineRight(line);
                canvas.drawRect(left, l.getLineTop(line), right, l.getLineBottom(line), band);
            }
        }

        page.layout.draw(canvas);

        if (pageBreaks.length > 0) {
            float d = getResources().getDisplayMetrics().density;
            rule.setStrokeWidth(Math.max(1f, 0.8f * d));
            for (int v : pageBreaks) {
                if (v < 2 || v >= page.verseStart.length) continue;
                int line = page.layout.getLineForOffset(page.verseStart[v]);
                float y = page.layout.getLineStart(line) == page.verseStart[v]
                        ? page.layout.getLineTop(line) : page.layout.getLineBottom(line);
                canvas.drawLine(getWidth() * 0.18f - getPaddingLeft(), y, getWidth() * 0.82f - getPaddingLeft(), y, rule);
            }
        }
        canvas.restore();
    }

    @Override public boolean onTouchEvent(MotionEvent e) {
        if (e.getActionMasked() == MotionEvent.ACTION_UP && page != null) {
            int v = page.verseAt(e.getX(), e.getY(), getPaddingTop(), getPaddingLeft());
            if (v > 0 && listener != null) { listener.onVerse(v); return true; }
        }
        return true;
    }

    public int topOfVerse(int v) { return page == null ? 0 : page.topOfVerse(v); }
}
