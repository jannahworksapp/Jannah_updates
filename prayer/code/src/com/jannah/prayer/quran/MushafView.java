package com.jannah.prayer.quran;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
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
 * The mushaf reader: 604 pages stacked in one view that the reader scrolls through.
 *
 *  - a page that is ready is drawn from its finished layout, so moving between two pages that are already in memory
 *    costs one draw and no layout at all;
 *  - pages ahead of and behind the page on screen are asked for before they are reached, on the low priority thread,
 *    so the page under the finger is normally already built when the reader gets to it;
 *  - a page that is not built yet is drawn as an empty frame and asked for at once; it fills in when ready;
 *  - a ready page carries a gold edge and frame, an unbuilt one a dim frame, so what is loaded is visible at a glance;
 *  - a tap on a verse reports it, and the reader can open the mushaf at any ayah of any surah.
 */
public final class MushafView extends View implements MushafEngine.Sink {

    public interface OnVerse { void onVerse(int page, int surah, int ayah); }

    private static final String TAG = "JannahQuran";

    private final MushafPages pages;
    private final MushafEngine engine;
    private final TextPaint textPaint = new TextPaint(TextPaint.ANTI_ALIAS_FLAG);
    private final SparseArray<MushafPage> ready = new SparseArray<>();
    private final Set<Integer> pending = new HashSet<Integer>();
    private final Paint frame = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint edge = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint band = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint card = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final android.graphics.RectF box = new android.graphics.RectF();
    private final OverScroller scroller;
    private final int slop, minFling, maxFling, pad, inner, lineH;

    private VelocityTracker vt;
    private int offset, slotH, currentPage = 1, highlight = -1, downY, lastY;
    private int pendingSurah = -1, pendingAyah = -1;
    private long requestAt;
    private boolean dragging, snap;
    private OnVerse listener;

    public MushafView(Context c, MushafPages pages, MushafEngine engine) {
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

        textPaint.setTextSize(26 * d);
        textPaint.setColor(0xFFF3EFE0);
        try { textPaint.setTypeface(Typeface.createFromAsset(c.getAssets(), "AmiriQuran-Regular.ttf")); } catch (Throwable t) { Log.e(TAG, "font", t); }
        Paint.FontMetricsInt fm = textPaint.getFontMetricsInt();
        lineH = fm.descent - fm.ascent;
        slotH = lineH * 18 + 2 * pad;

        card.setStyle(Paint.Style.FILL);
        card.setColor(0xFF0E2A24);
        frame.setStyle(Paint.Style.STROKE);
        frame.setStrokeWidth(Math.max(1f, 0.9f * d));
        band.setColor(0x33D4AF37);
        edge.setColor(0xFFD4AF37);
        setBackgroundColor(0xFF0B1F1A);
    }

    public void setOnVerse(OnVerse l) { listener = l; }

    public int currentPage() { return currentPage; }

    private int pageWidth() { return Math.max(120, getWidth() - 2 * pad - 2 * inner); }

    private int maxScroll() {
        int total = pages.pageCount() * slotH + 2 * pad;
        return Math.max(0, total - getHeight());
    }

    /** Asks for one page unless it is ready or already on its way. */
    private void ensure(int page, boolean highPriority) {
        if (page < 1 || page > pages.pageCount()) return;
        if (ready.get(page) != null || pending.contains(page)) return;
        if (getWidth() == 0) return;
        pending.add(page);
        requestAt = SystemClock.elapsedRealtime();
        if (highPriority) engine.load(page, pageWidth(), textPaint, this);
        else engine.prefetch(page, pageWidth(), textPaint);
    }

    @Override public void onPage(int page, MushafPage p, Throwable error) {
        pending.remove(page);
        if (error != null) {
            Log.e(TAG, "page build failed page=" + page, error);
            invalidate();
            return;
        }
        long ms = SystemClock.elapsedRealtime() - requestAt;
        ready.put(page, p);
        Log.i(TAG, "READY page=" + page + " ms=" + ms + " lines=" + p.layout.getLineCount() + " pos=" + p.positions);
        if (pendingSurah > 0 && page == pages.pageOf(pendingSurah, pendingAyah)) applyStart();
        prefetchNeighbours(page);
        invalidate();
    }

    private void prefetchNeighbours(int page) {
        ensure(page + 1, false);
        ensure(page - 1, false);
        ensure(page + 2, false);
    }

    /** Opens the mushaf at a page, or at once when that page is already built. */
    public void gotoPage(int page, String why) {
        int p = Math.max(1, Math.min(pages.pageCount(), page));
        boolean hit = ready.get(p) != null;
        moveTo((p - 1) * slotH);
        long t0 = SystemClock.elapsedRealtime();
        ensure(p, true);
        prefetchNeighbours(p);
        Log.i(TAG, why + " page=" + p + " cache=" + (hit ? "hit" : "miss") + " ms=" + (SystemClock.elapsedRealtime() - t0));
        invalidate();
    }

    /** Opens the mushaf at one ayah and marks it. */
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
        if (pos > 0) moveTo((page - 1) * slotH + Math.max(0, Math.min(p.topOfPosition(pos), Math.max(0, p.layout.getHeight() - slotH + pad))));
        Log.i(TAG, "STARTREADY surah=" + pendingSurah + " ayah=" + pendingAyah + " page=" + page + " pos=" + pos);
        pendingSurah = -1;
        pendingAyah = -1;
        invalidate();
    }

    public void highlight(int page, int pos) {
        highlight = pos;
        moveTo((page - 1) * slotH + (ready.get(page) == null ? 0 : ready.get(page).topOfPosition(pos)));
        invalidate();
    }

    private void moveTo(int v) {
        int max = maxScroll();
        int nv = Math.max(0, Math.min(max, v));
        offset = nv;
        int p = Math.max(1, Math.min(pages.pageCount(), nv / slotH + 1));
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
        if (h > 0) {
            slotH = h;
            offset = (currentPage - 1) * slotH;   // the page size changed: put the current page back at the top
        }
        ensure(currentPage, true);
        prefetchNeighbours(currentPage);
    }

    @Override protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        if (getWidth() == 0 || getHeight() == 0) return;
        int first = Math.max(1, offset / slotH + 1);
        int last = Math.min(pages.pageCount(), (offset + getHeight()) / slotH + 2);
        float d = getResources().getDisplayMetrics().density;
        for (int p = first; p <= last; p++) {
            int top = pad + (p - 1) * slotH - offset;
            if (top > getHeight() || top + slotH < 0) continue;
            MushafPage page = ready.get(p);
            float rad = 14 * d;
            box.set(pad * 0.5f, top + pad * 0.5f, getWidth() - pad * 0.5f, top + slotH - pad * 0.5f);
            canvas.drawRoundRect(box, rad, rad, card);
            frame.setColor(page != null ? 0x66D4AF37 : 0x22FFFFFF);
            canvas.drawRoundRect(box, rad, rad, frame);
            if (page == null) {
                ensure(p, p == currentPage);
                continue;
            }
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
            case MotionEvent.ACTION_MOVE:
                if (vt != null) vt.addMovement(e);
                int y = (int) e.getY();
                int dy = lastY - y;
                if (!dragging && Math.abs(y - downY) > slop) dragging = true;
                if (dragging) { lastY = y; moveTo(offset + dy); }
                return true;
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
                        snapToNearest();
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

    private void tap(int x, int y) {
        int p = Math.max(1, Math.min(pages.pageCount(), (y + offset - pad) / slotH + 1));
        MushafPage page = ready.get(p);
        if (page == null) { ensure(p, true); return; }
        int top = pad + (p - 1) * slotH - offset;
        int pos = page.positionAt(x - pad, y - top - pad);
        if (pos > 0) {
            highlight = pos;
            if (listener != null) listener.onVerse(p, page.surah[pos], page.ayah[pos]);
            Log.i(TAG, "TAP page=" + p + " surah=" + page.surah[pos] + " ayah=" + page.ayah[pos]);
            invalidate();
        }
    }

    private void snapToNearest() {
        int target = Math.round((float) offset / slotH) * slotH;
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
        if (snap) { snap = false; snapToNearest(); }
    }
}
