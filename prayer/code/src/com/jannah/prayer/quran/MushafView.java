package com.jannah.prayer.quran;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.os.SystemClock;
import android.text.TextPaint;
import android.util.Log;
import android.util.SparseArray;
import android.view.MotionEvent;
import android.view.VelocityTracker;
import android.view.View;
import android.view.ViewConfiguration;
import android.widget.OverScroller;

import java.util.HashSet;
import java.util.Set;

/**
 * The mushaf reader: 604 page cards in one continuous scroll, each card as tall as its own page.
 *
 *  - a ready page is drawn from its finished layout, so moving between two built pages costs one draw;
 *  - the pages around the one on screen are asked for before they are reached, on the low priority thread;
 *  - a page that is not built yet is an empty card of the estimated height, and it takes its real height the moment it
 *    arrives, with the scroll position kept on the page the reader is looking at so nothing jumps;
 *  - a built card carries a gold border, an unbuilt one a dim border;
 *  - a tap on a verse reports it, and the reader can open the mushaf at any ayah of any surah.
 */
public final class MushafView extends View implements MushafEngine.Sink {

    public interface OnVerse { void onVerse(int page, int surah, int ayah); }

    private static final String TAG = "JannahQuran";
    private static final int GAP = 1;

    private final MushafPages pages;
    private final MushafEngine engine;
    private final TextPaint textPaint = new TextPaint(TextPaint.ANTI_ALIAS_FLAG);
    private final SparseArray<MushafPage> ready = new SparseArray<MushafPage>();
    private final Set<Integer> pending = new HashSet<Integer>();
    private final Paint card = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint frame = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint edge = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint band = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF box = new RectF();
    private final OverScroller scroller;
    private final int slop, minFling, maxFling, pad, inner, lineH;
    private final int[] pageTop = new int[606];
    private final int[] pageH = new int[606];
    private int estH, offset, currentPage = 1, highlight = -1, downY, lastY;
    private int pendingSurah = -1, pendingAyah = -1;
    private long requestAt;
    private boolean dragging, snap;
    private OnVerse listener;

    public MushafView(Context c, MushafPages pages, MushafEngine engine, float textSizeSp) {
        super(c);
        this.pages = pages;
        this.engine = engine;
        float d = c.getResources().getDisplayMetrics().density;
        pad = Math.round(18 * d);
        inner = Math.round(33 * d);
        scroller = new OverScroller(c);
        ViewConfiguration vc = ViewConfiguration.get(c);
        slop = vc.getScaledTouchSlop();
        minFling = vc.getScaledMinimumFlingVelocity();
        maxFling = vc.getScaledMaximumFlingVelocity();

        textPaint.setTextSize(textSizeSp * d);
        textPaint.setColor(0xFFF3EFE0);
        try { textPaint.setTypeface(Typeface.createFromAsset(c.getAssets(), "AmiriQuran-Regular.ttf")); }
        catch (Throwable t) { Log.e(TAG, "font", t); }
        Paint.FontMetricsInt fm = textPaint.getFontMetricsInt();
        lineH = fm.descent - fm.ascent;
        estH = lineH * 15 + 2 * pad;

        card.setStyle(Paint.Style.FILL);
        card.setColor(0xFF0E2A24);
        frame.setStyle(Paint.Style.STROKE);
        frame.setStrokeWidth(Math.max(1f, 0.9f * d));
        edge.setColor(0xFFD4AF37);
        band.setColor(0x33D4AF37);
        setBackgroundColor(0xFF0B1F1A);
        engine.setOnBuilt(new Runnable() { @Override public void run() { invalidate(); } });
        layoutPages();
    }

    public void setOnVerse(OnVerse l) { listener = l; }

    public int currentPage() { return currentPage; }

    private int pageWidth() { return Math.max(120, getWidth() - 2 * pad - 2 * inner); }

    private void layoutPages() {
        pageTop[1] = 0;
        for (int p = 1; p <= pages.pageCount(); p++)
            pageTop[p + 1] = pageTop[p] + (pageH[p] > 0 ? pageH[p] : estH);
    }

    private int maxScroll() { return Math.max(0, pageTop[pages.pageCount() + 1] - getHeight()); }

    private int pageAt(int y) {
        int lo = 1, hi = pages.pageCount();
        while (lo < hi) {
            int mid = (lo + hi + 1) >>> 1;
            if (pageTop[mid] <= y) lo = mid; else hi = mid - 1;
        }
        return lo;
    }

    private void ensure(int page, boolean highPriority) {
        if (page < 1 || page > pages.pageCount()) return;
        if (ready.get(page) != null || pending.contains(page) || getWidth() == 0) return;
        pending.add(page);
        requestAt = SystemClock.elapsedRealtime();
        if (highPriority) engine.load(page, pageWidth(), textPaint, this);
        else engine.prefetch(page, pageWidth(), textPaint);
    }

    @Override public void onPage(int page, MushafPage p, Throwable error) {
        pending.remove(page);
        if (error != null) { Log.e(TAG, "page build failed page=" + page, error); invalidate(); return; }
        long ms = SystemClock.elapsedRealtime() - requestAt;
        int anchorTop = pageTop[currentPage];
        ready.put(page, p);
        pageH[page] = p.layout.getHeight() + 2 * pad + GAP;
        layoutPages();
        offset += pageTop[currentPage] - anchorTop;
        Log.i(TAG, "READY page=" + page + " ms=" + ms + " lines=" + p.layout.getLineCount()
                + " pos=" + p.positions + " h=" + pageH[page]);
        if (pendingSurah > 0 && page == pages.pageOf(pendingSurah, pendingAyah)) applyStart();
        prefetchNeighbours(page);
        invalidate();
    }

    private void prefetchNeighbours(int page) {
        ensure(page + 1, false);
        ensure(page - 1, false);
        ensure(page + 2, false);
    }

    public void gotoPage(int page, String why) {
        int p = Math.max(1, Math.min(pages.pageCount(), page));
        boolean hit = ready.get(p) != null;
        currentPage = p;
        offset = pageTop[p];
        ensure(p, true);
        prefetchNeighbours(p);
        Log.i(TAG, why + " page=" + p + " cache=" + (hit ? "hit" : "miss") + " top=" + pageTop[p]);
        invalidate();
    }

    public void openAt(int surah, int ayah) {
        int page = pages.pageOf(surah, ayah);
        pendingSurah = surah;
        pendingAyah = ayah;
        Log.i(TAG, "STARTFROM surah=" + surah + " ayah=" + ayah + " page=" + page);
        gotoPage(page, "OPENFROM");
        if (ready.get(page) != null) applyStart();
    }

    private void applyStart() {
        int page = pages.pageOf(pendingSurah, pendingAyah);
        MushafPage p = ready.get(page);
        if (p == null) return;
        int pos = p.positionOf(pendingSurah, pendingAyah);
        highlight = pos;
        if (pos > 0) {
            int room = Math.max(0, p.layout.getHeight() - (getHeight() - 2 * pad));
            moveTo(pageTop[page] + Math.max(0, Math.min(p.topOfPosition(pos), room)));
        }
        Log.i(TAG, "STARTREADY surah=" + pendingSurah + " ayah=" + pendingAyah + " page=" + page + " pos=" + pos);
        pendingSurah = -1;
        pendingAyah = -1;
        invalidate();
    }

    private void moveTo(int v) {
        offset = Math.max(0, Math.min(maxScroll(), v));
        int p = pageAt(offset);
        if (p != currentPage) {
            currentPage = p;
            Log.i(TAG, "VIS page=" + p + " cached=" + engine.cachedCount());
            ensure(p, true);
            prefetchNeighbours(p);
        }
        invalidate();
    }

    @Override protected void onMeasure(int wSpec, int hSpec) {
        setMeasuredDimension(MeasureSpec.getSize(wSpec), MeasureSpec.getSize(hSpec));
    }

    @Override protected void onSizeChanged(int w, int h, int ow, int oh) {
        super.onSizeChanged(w, h, ow, oh);
        offset = pageTop[Math.max(1, Math.min(pages.pageCount(), currentPage))];
        ensure(currentPage, true);
        prefetchNeighbours(currentPage);
    }

    @Override protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        if (getWidth() == 0 || getHeight() == 0) return;
        float d = getResources().getDisplayMetrics().density;
        float rad = 14 * d;
        int first = Math.max(1, pageAt(offset));
        for (int p = first; p <= pages.pageCount(); p++) {
            int top = pageTop[p] - offset;
            if (top > getHeight()) break;
            MushafPage page = ready.get(p);
            if (page == null) {   // a prefetched page is built in the engine cache without reporting back here
                page = engine.cached(p, pageWidth(), textPaint.getTextSize());
                if (page != null) {
                    pending.remove(p);
                    int anchorTop = pageTop[currentPage];
                    ready.put(p, page);
                    pageH[p] = page.layout.getHeight() + 2 * pad + GAP;
                    layoutPages();
                    offset += pageTop[currentPage] - anchorTop;
                }
            }
            int h = pageH[p] > 0 ? pageH[p] : estH;
            box.set(pad * 0.5f, top + pad * 0.25f, getWidth() - pad * 0.5f, top + h - pad * 0.25f);
            canvas.drawRoundRect(box, rad, rad, card);
            frame.setColor(page != null ? 0x66D4AF37 : 0x22FFFFFF);
            canvas.drawRoundRect(box, rad, rad, frame);
            if (page == null) { ensure(p, p == currentPage); continue; }
            canvas.drawRect(box.left, box.top, box.left + 3 * d, box.bottom, edge);
            canvas.save();
            canvas.clipRect(box.left + inner * 0.5f, box.top + pad * 0.4f, box.right - inner * 0.5f, box.bottom - pad * 0.4f);
            canvas.translate(pad * 0.5f + inner, top + pad);
            if (highlight > 0 && p == currentPage && highlight <= page.positions) {
                int l1 = page.layout.getLineForOffset(page.start[highlight]);
                int l2 = page.layout.getLineForOffset(Math.max(page.start[highlight], page.end[highlight] - 1));
                for (int line = l1; line <= l2; line++) {
                    float l = page.layout.getLineLeft(line), r = page.layout.getLineRight(line);
                    if (line == l1) {
                        float x = page.layout.getPrimaryHorizontal(page.start[highlight]);
                        r = Math.min(r, Math.max(l, x));
                    }
                    if (line == l2) {
                        float x = page.layout.getPrimaryHorizontal(Math.max(page.start[highlight], page.end[highlight] - 1));
                        l = Math.max(l, Math.min(r, x));
                    }
                    if (r > l) canvas.drawRect(l, page.layout.getLineTop(line), r, page.layout.getLineBottom(line), band);
                }
            }
            page.layout.draw(canvas);
            canvas.restore();
        }
    }

    @Override public boolean onTouchEvent(MotionEvent e) {
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                scroller.forceFinished(true);
                snap = false;
                if (vt == null) vt = VelocityTracker.obtain();
                vt.clear();
                vt.addMovement(e);
                downY = lastY = (int) e.getY();
                dragging = false;
                return true;
            case MotionEvent.ACTION_MOVE: {
                if (vt != null) vt.addMovement(e);
                int y = (int) e.getY();
                int dy = lastY - y;
                if (!dragging && Math.abs(y - downY) > slop) dragging = true;
                if (dragging) { lastY = y; moveTo(offset + dy); }
                return true;
            }
            case MotionEvent.ACTION_UP:
                if (vt != null) {
                    vt.addMovement(e);
                    vt.computeCurrentVelocity(1000, maxFling);
                    int vy = (int) vt.getYVelocity();
                    if (dragging && Math.abs(vy) > minFling) {
                        scroller.fling(0, offset, 0, -vy, 0, 0, 0, maxScroll());
                        snap = true;
                        postInvalidateOnAnimation();
                    } else if (dragging) {
                        snapToPage();
                    } else {
                        tap((int) e.getX(), (int) e.getY());
                    }
                    vt.recycle();
                    vt = null;
                }
                dragging = false;
                return true;
            case MotionEvent.ACTION_CANCEL:
                if (vt != null) { vt.recycle(); vt = null; }
                dragging = false;
                return true;
            default:
                return super.onTouchEvent(e);
        }
    }

    private VelocityTracker vt;

    private void tap(int x, int y) {
        int p = pageAt(y + offset);
        MushafPage page = ready.get(p);
        if (page == null) { ensure(p, true); return; }
        int top = pageTop[p] - offset;
        int pos = page.positionAt(x - pad * 0.5f - inner, y - top - pad);
        if (pos > 0) {
            highlight = pos;
            if (listener != null) listener.onVerse(p, page.surah[pos], page.ayah[pos]);
            Log.i(TAG, "TAP page=" + p + " surah=" + page.surah[pos] + " ayah=" + page.ayah[pos]);
            invalidate();
        }
    }

    private void snapToPage() {
        int p = pageAt(offset);
        int target = offset - pageTop[p] < (pageH[p] > 0 ? pageH[p] : estH) / 2 ? pageTop[p] : pageTop[p + 1];
        if (target == offset) return;
        scroller.startScroll(0, offset, 0, target - offset, 220);
        snap = false;
        postInvalidateOnAnimation();
    }

    @Override public void computeScroll() {
        if (scroller.computeScrollOffset()) {
            moveTo(scroller.getCurrY());
            postInvalidateOnAnimation();
            return;
        }
        if (snap) { snap = false; snapToPage(); }
    }
}
