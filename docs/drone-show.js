/* ───
   Drone Show Portrait Engine
   Plain HTML5 Canvas + Web Audio API (no libraries, runs 100% locally)
─── */
(function () {
  "use strict";

  const STORAGE_NAME_KEY = "droneShowName_v2";
  const STORAGE_SOUND_KEY = "droneShowSound_v1";
  const DEFAULT_NAME = "HAPPY BIRTHDAY KAVIYA";
  const LOOP_DURATION = 27.0;

  /* ─── MATH & COLOUR HELPERS ─── */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function smootherstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function percentile(arr, p) {
    if (!arr.length) return 0;
    const sorted = Float32Array.from(arr).sort();
    const idx = clamp(Math.floor((sorted.length - 1) * p), 0, sorted.length - 1);
    return sorted[idx];
  }

  function rgbToHsv(r, g, b) {
    const rf = r / 255, gf = g / 255, bf = b / 255;
    const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf);
    const d = max - min;
    let h = 0;
    if (d > 1e-6) {
      if (max === rf) h = ((gf - bf) / d + (gf < bf ? 6 : 0)) * 60;
      else if (max === gf) h = ((bf - rf) / d + 2) * 60;
      else h = ((rf - gf) / d + 4) * 60;
    }
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function hslToRgb(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255)
    ];
  }

  /* ─── SINGLE-STROKE GLYPH FONT (4x6 BOX) ─── */
  const O_ = [[1,0],[3,0],[4,1],[4,5],[3,6],[1,6],[0,5],[0,1],[1,0]];
  const P_ = [[0,6],[0,0],[3,0],[4,1],[4,2],[3,3],[0,3]];
  const GLYPHS = {
    A: [[[0,6],[2,0],[4,6]], [[0.7,4],[3.3,4]]],
    B: [P_, [[3,3],[4,4],[4,5],[3,6],[0,6]]],
    C: [[[4,1],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5]]],
    D: [[[0,0],[0,6],[2.5,6],[4,4.5],[4,1.5],[2.5,0],[0,0]]],
    E: [[[4,0],[0,0],[0,6],[4,6]], [[0,3],[3,3]]],
    F: [[[4,0],[0,0],[0,6]], [[0,3],[3,3]]],
    G: [[[4,1],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5],[4,3.5],[2.5,3.5]]],
    H: [[[0,0],[0,6]], [[4,0],[4,6]], [[0,3],[4,3]]],
    I: [[[1,0],[3,0]], [[2,0],[2,6]], [[1,6],[3,6]]],
    J: [[[4,0],[4,5],[3,6],[1,6],[0,5]]],
    K: [[[0,0],[0,6]], [[4,0],[0,3.5]], [[1.3,2.6],[4,6]]],
    L: [[[0,0],[0,6],[4,6]]],
    M: [[[0,6],[0,0],[2,3],[4,0],[4,6]]],
    N: [[[0,6],[0,0],[4,6],[4,0]]],
    O: [O_],
    P: [P_],
    Q: [O_, [[2.5,4.5],[4,6]]],
    R: [P_, [[2,3],[4,6]]],
    S: [[[4,1],[3,0],[1,0],[0,1],[0,2],[1,3],[3,3],[4,4],[4,5],[3,6],[1,6],[0,5]]],
    T: [[[0,0],[4,0]], [[2,0],[2,6]]],
    U: [[[0,0],[0,5],[1,6],[3,6],[4,5],[4,0]]],
    V: [[[0,0],[2,6],[4,0]]],
    W: [[[0,0],[1,6],[2,3],[3,6],[4,0]]],
    X: [[[0,0],[4,6]], [[4,0],[0,6]]],
    Y: [[[0,0],[2,3],[4,0]], [[2,3],[2,6]]],
    Z: [[[0,0],[4,0],[0,6],[4,6]]],
    "0": [O_],
    "1": [[[1,1],[2,0],[2,6]], [[1,6],[3,6]]],
    "2": [[[0,1],[1,0],[3,0],[4,1],[4,2],[0,6],[4,6]]],
    "3": [[[0,1],[1,0],[3,0],[4,1],[4,2],[3,3],[1.5,3]], [[3,3],[4,4],[4,5],[3,6],[1,6],[0,5]]],
    "4": [[[3,6],[3,0],[0,4],[4,4]]],
    "5": [[[4,0],[0,0],[0,3],[3,3],[4,4],[4,5],[3,6],[0,6]]],
    "6": [[[4,0.5],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5],[4,4],[3,3],[0,3]]],
    "7": [[[0,0],[4,0],[1.5,6]]],
    "8": [[[1,3],[0,2],[0,1],[1,0],[3,0],[4,1],[4,2],[3,3],[1,3],[0,4],[0,5],[1,6],[3,6],[4,5],[4,4],[3,3]]],
    "9": [[[4,3],[1,3],[0,2],[0,1],[1,0],[3,0],[4,1],[4,5],[3,6],[1,6]]],
    "-": [[[1,3],[3,3]]],
    "!": [[[2,0],[2,4.2]], [[2,6],[2,6]]],
    ".": [[[2,6],[2,6]]],
    "♥": [[[2,6],[0,3],[0,1],[1,0],[2,1],[3,0],[4,1],[4,3],[2,6]]]
  };

  /* ─── SECTION 2: READING ANY PHOTO ─── */
  function drawToCanvas(img, w, h, sx, sy, sw, sh) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (sw !== undefined) ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    else ctx.drawImage(img, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h);
  }

  // 2a: Background removal via k-means (k=4, 10 iters) + border flood-fill
  function removeBackground(imgData, faceHint) {
    const W = imgData.width, H = imgData.height, d = imgData.data;
    const N = W * H;

    // Sample top 3 rows and outer 3 columns of upper 62%
    const samples = [];
    const upperLimit = Math.floor(H * 0.62);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const isTop = y < 3;
        const isSide = y < upperLimit && (x < 3 || x >= W - 3);
        if (isTop || isSide) {
          const i = (y * W + x) * 4;
          if (d[i + 3] >= 128) samples.push([d[i], d[i + 1], d[i + 2]]);
        }
      }
    }

    // K-means clustering (k=4, 10 iterations)
    let clusters = [];
    if (samples.length >= 4) {
      for (let k = 0; k < 4; k++) {
        const idx = Math.floor((k / 4) * samples.length);
        clusters.push([...samples[idx]]);
      }
      const assign = new Int32Array(samples.length);
      for (let iter = 0; iter < 10; iter++) {
        const sum = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
        for (let s = 0; s < samples.length; s++) {
          const p = samples[s];
          let best = 0, bestD = Infinity;
          for (let k = 0; k < 4; k++) {
            const c = clusters[k];
            const dist = (p[0]-c[0])**2 + (p[1]-c[1])**2 + (p[2]-c[2])**2;
            if (dist < bestD) { bestD = dist; best = k; }
          }
          assign[s] = best;
          sum[best][0] += p[0]; sum[best][1] += p[1]; sum[best][2] += p[2]; sum[best][3]++;
        }
        for (let k = 0; k < 4; k++) {
          if (sum[k][3] > 0) {
            clusters[k][0] = sum[k][0] / sum[k][3];
            clusters[k][1] = sum[k][1] / sum[k][3];
            clusters[k][2] = sum[k][2] / sum[k][3];
          }
        }
      }
      // Drop clusters with under 10% of samples
      const counts = [0,0,0,0];
      for (let s = 0; s < samples.length; s++) counts[assign[s]]++;
      clusters = clusters.filter((_, k) => counts[k] >= samples.length * 0.1);
      if (clusters.length === 0) clusters = [samples[0]];
    }

    const bgDist = new Float32Array(N);
    if (clusters.length > 0) {
      for (let p = 0; p < N; p++) {
        const i = p * 4;
        let minD = Infinity;
        for (let k = 0; k < clusters.length; k++) {
          const c = clusters[k];
          const dist = Math.hypot(d[i]-c[0], d[i+1]-c[1], d[i+2]-c[2]);
          if (dist < minD) minD = dist;
        }
        bgDist[p] = minD;
      }
    }

    const sampleDists = samples.map(s => {
      let minD = Infinity;
      for (let k = 0; k < clusters.length; k++) {
        const c = clusters[k];
        const dist = Math.hypot(s[0]-c[0], s[1]-c[1], s[2]-c[2]);
        if (dist < minD) minD = dist;
      }
      return minD;
    });
    const spread = sampleDists.length ? percentile(sampleDists, 0.85) : 16;
    const tol = clamp(spread * 1.6 + 16, 24, 72);

    // Protected oval
    const protCx = faceHint ? faceHint.cx : W * 0.5;
    const protCy = faceHint ? faceHint.cy : H * 0.42;
    const protRx = faceHint ? faceHint.rx * 1.2 : W * 0.13;
    const protRy = faceHint ? faceHint.ry * 1.2 : H * 0.18;

    const isBg = new Uint8Array(N);
    const queue = new Int32Array(N);
    let head = 0, tail = 0;

    function tryPush(x, y) {
      if (x < 0 || x >= W || y < 0 || y >= H) return;
      const p = y * W + x;
      if (isBg[p]) return;
      if (d[p * 4 + 3] < 128) {
        isBg[p] = 1;
        queue[tail++] = p;
        return;
      }
      const dx = (x - protCx) / protRx;
      const dy = (y - protCy) / protRy;
      if (dx * dx + dy * dy <= 1) return;
      if (bgDist[p] < tol) {
        isBg[p] = 1;
        queue[tail++] = p;
      }
    }

    for (let x = 0; x < W; x++) { tryPush(x, 0); tryPush(x, H - 1); }
    for (let y = 0; y < H; y++) { tryPush(0, y); tryPush(W - 1, y); }

    while (head < tail) {
      const p = queue[head++];
      const x = p % W, y = (p / W) | 0;
      tryPush(x + 1, y);
      tryPush(x - 1, y);
      tryPush(x, y + 1);
      tryPush(x, y - 1);
    }

    // Keep only the largest connected subject component
    const visited = new Uint8Array(N);
    let bestComp = null;
    let bestSize = 0;
    const bfs = new Int32Array(N);

    for (let p = 0; p < N; p++) {
      if (isBg[p] || visited[p] || d[p * 4 + 3] < 128) continue;
      let bh = 0, bt = 0;
      bfs[bt++] = p;
      visited[p] = 1;
      while (bh < bt) {
        const cur = bfs[bh++];
        const cx = cur % W, cy = (cur / W) | 0;
        const nb = [
          cx + 1 < W ? cur + 1 : -1,
          cx - 1 >= 0 ? cur - 1 : -1,
          cy + 1 < H ? cur + W : -1,
          cy - 1 >= 0 ? cur - W : -1
        ];
        for (let k = 0; k < 4; k++) {
          const np = nb[k];
          if (np >= 0 && !visited[np] && !isBg[np] && d[np * 4 + 3] >= 128) {
            visited[np] = 1;
            bfs[bt++] = np;
          }
        }
      }
      if (bt > bestSize) {
        bestSize = bt;
        bestComp = bfs.slice(0, bt);
      }
    }

    const subject = new Uint8Array(N);
    if (bestComp) {
      for (let i = 0; i < bestComp.length; i++) subject[bestComp[i]] = 1;
    }

    const ratio = bestSize / N;
    const separated = ratio >= 0.05 && ratio <= 0.92;
    if (!separated) {
      // Fallback: mark all opaque pixels as subject for face finding, soft oval applied later
      for (let p = 0; p < N; p++) {
        if (d[p * 4 + 3] >= 128) subject[p] = 1;
      }
    }
    return { subject, separated };
  }

  // 2b: Face finding in YCbCr space + blob scoring
  function findFace(imgData, subject) {
    const W = imgData.width, H = imgData.height, d = imgData.data;
    const N = W * H;

    // Check if photo is B&W (mean max-min channel < 16)
    let chromaSum = 0, subCount = 0;
    const lum = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      const i = p * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      lum[p] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (subject[p]) {
        chromaSum += Math.max(r, g, b) - Math.min(r, g, b);
        subCount++;
      }
    }
    const isBW = subCount > 0 && (chromaSum / subCount) < 16;

    const candidate = new Uint8Array(N);
    if (!isBW) {
      const skinLums = [];
      for (let p = 0; p < N; p++) {
        if (!subject[p]) continue;
        const i = p * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const Y  = 0.299 * r + 0.587 * g + 0.114 * b;
        const Cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
        const Cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
        if (Y > 30 && Cr > 136 && Cr < 178 && Cb > 80 && Cb < 132 && r > b) {
          candidate[p] = 1;
          skinLums.push(lum[p]);
        }
      }
      if (skinLums.length > 0) {
        const minSkinL = 0.55 * percentile(skinLums, 0.9);
        for (let p = 0; p < N; p++) {
          if (candidate[p] && lum[p] <= minSkinL) candidate[p] = 0;
        }
      }
    } else {
      const upperLums = [];
      const yLim = Math.floor(H * 0.7);
      for (let y = 0; y < yLim; y++) {
        for (let x = 0; x < W; x++) {
          const p = y * W + x;
          if (subject[p]) upperLums.push(lum[p]);
        }
      }
      const thresh = upperLums.length ? percentile(upperLums, 0.62) : 0.5;
      for (let y = 0; y < yLim; y++) {
        for (let x = 0; x < W; x++) {
          const p = y * W + x;
          if (subject[p] && lum[p] > thresh) candidate[p] = 1;
        }
      }
    }

    // Subject top row for closeness scoring
    let subTop = H;
    for (let y = 0; y < H; y++) {
      let found = false;
      for (let x = 0; x < W; x++) {
        if (subject[y * W + x]) { subTop = y; found = true; break; }
      }
      if (found) break;
    }

    // Connected blobs
    const minBlob = Math.max(30, N * 0.0004);
    const visited = new Uint8Array(N);
    const queue = new Int32Array(N);
    let bestScore = -1;
    let bestBlob = null;

    for (let p = 0; p < N; p++) {
      if (!candidate[p] || visited[p]) continue;
      let qh = 0, qt = 0;
      queue[qt++] = p;
      visited[p] = 1;
      let minX = W, maxX = 0, minY = H, maxY = 0;
      let touchesEdge = false;

      while (qh < qt) {
        const cur = queue[qh++];
        const cx = cur % W, cy = (cur / W) | 0;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        if (cx === 0 || cx === W - 1 || cy === 0 || cy === H - 1) touchesEdge = true;

        const nb = [
          cx + 1 < W ? cur + 1 : -1,
          cx - 1 >= 0 ? cur - 1 : -1,
          cy + 1 < H ? cur + W : -1,
          cy - 1 >= 0 ? cur - W : -1
        ];
        for (let k = 0; k < 4; k++) {
          const np = nb[k];
          if (np >= 0 && candidate[np] && !visited[np]) {
            visited[np] = 1;
            queue[qt++] = np;
          }
        }
      }

      if (qt < minBlob) continue;
      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      const aspect = bh / bw;
      const fill = qt / (bw * bh);
      const shapeAspect = (aspect >= 0.7 && aspect <= 3.0) ? 1.0 : 0.35;
      const shapeFill = fill > 0.4 ? 1.0 : fill > 0.25 ? 0.6 : 0.3;
      const edgePen = touchesEdge ? 0.12 : 1.0;
      const bigPen = qt > N * 0.25 ? 0.1 : 1.0;
      const blobCx = (minX + maxX) * 0.5;
      const centrality = 1 - Math.abs(blobCx - W * 0.5) / (W * 0.6);
      const topCloseness = 1 - clamp((minY - subTop) / (H * 0.6), 0, 0.85);

      const score = Math.sqrt(qt) * shapeAspect * shapeFill * edgePen * bigPen * clamp(centrality, 0.2, 1) * topCloseness;
      if (score > bestScore) {
        bestScore = score;
        bestBlob = { pts: queue.slice(0, qt), minX, maxX, minY, maxY, bw, bh };
      }
    }

    if (!bestBlob) {
      const fw = W * 0.34, fh = fw * 1.32;
      const fx = W * 0.5 - fw * 0.5, fy = H * 0.22;
      return {
        x: fx, y: fy, w: fw, h: fh,
        cx: fx + fw * 0.5, cy: fy + fh * 0.5,
        rx: (fw * 0.5) * 1.06, ry: (fh * 0.5) * 1.06
      };
    }

    // Size face from top 45% of rows of the blob
    const topRowsEnd = bestBlob.minY + Math.max(1, Math.floor(bestBlob.bh * 0.45));
    const rowWidths = [];
    let sumX = 0, countTop = 0;
    const rowMin = new Int32Array(H).fill(W);
    const rowMax = new Int32Array(H).fill(-1);

    for (let i = 0; i < bestBlob.pts.length; i++) {
      const pt = bestBlob.pts[i];
      const x = pt % W, y = (pt / W) | 0;
      if (y <= topRowsEnd) {
        if (x < rowMin[y]) rowMin[y] = x;
        if (x > rowMax[y]) rowMax[y] = x;
        sumX += x;
        countTop++;
      }
    }
    for (let y = bestBlob.minY; y <= topRowsEnd; y++) {
      if (rowMax[y] >= rowMin[y]) rowWidths.push(rowMax[y] - rowMin[y] + 1);
    }

    const fw = clamp(percentile(rowWidths, 0.7), W * 0.12, W * 0.72);
    const fh = fw * 1.32;
    const fcx = countTop ? sumX / countTop : (bestBlob.minX + bestBlob.maxX) * 0.5;
    const fy = Math.max(0, bestBlob.minY - 0.08 * fw);
    const fx = clamp(fcx - fw * 0.5, 0, W - fw);

    return {
      x: fx, y: fy, w: fw, h: fh,
      cx: fx + fw * 0.5, cy: fy + fh * 0.5,
      rx: (fw * 0.5) * 1.06, ry: (fh * 0.5) * 1.06
    };
  }

  function processPhoto(img) {
    const targetW = 360;
    const targetH = Math.max(120, Math.round((img.naturalHeight || img.height) * (targetW / (img.naturalWidth || img.width))));
    let imgData = drawToCanvas(img, targetW, targetH);
    let bgRes = removeBackground(imgData, null);
    let face = findFace(imgData, bgRes.subject);

    // 2c: Small person crop & redo once
    if (face.h < targetH * 0.24 && face.w < targetW * 0.26) {
      const scaleToOrig = (img.naturalWidth || img.width) / targetW;
      const cropW = Math.min(img.naturalWidth || img.width, face.w * 3.6 * scaleToOrig);
      const cropH = Math.min(img.naturalHeight || img.height, face.h * 3.3 * scaleToOrig);
      const cropX = clamp((face.cx * scaleToOrig) - cropW * 0.5, 0, (img.naturalWidth || img.width) - cropW);
      const cropY = clamp((face.y * scaleToOrig) - face.h * 0.75 * scaleToOrig, 0, (img.naturalHeight || img.height) - cropH);
      const newH = Math.max(120, Math.round(cropH * (targetW / cropW)));
      imgData = drawToCanvas(img, targetW, newH, cropX, cropY, cropW, cropH);
      bgRes = removeBackground(imgData, null);
      face = findFace(imgData, bgRes.subject);
    }

    // Final background pass protected by 1.2x face oval
    bgRes = removeBackground(imgData, face);
    const AW = imgData.width, AH = imgData.height, d = imgData.data;
    const N = AW * AH;
    const subject = bgRes.subject;

    // Fallback soft head-and-shoulders oval if background couldn't separate
    if (!bgRes.separated) {
      const shCx = face.cx;
      const shCy = face.y + face.h * 1.45;
      const shRx = face.w * 1.55;
      const shRy = face.h * 1.75;
      for (let y = 0; y < AH; y++) {
        for (let x = 0; x < AW; x++) {
          const p = y * AW + x;
          const inHead = ((x - face.cx) / (face.rx * 1.25)) ** 2 + ((y - face.cy) / (face.ry * 1.25)) ** 2 <= 1;
          const inShoulders = ((x - shCx) / shRx) ** 2 + ((y - shCy) / shRy) ** 2 <= 1;
          subject[p] = (d[p * 4 + 3] >= 128 && (inHead || inShoulders)) ? 1 : 0;
        }
      }
    }

    // 2f: Bust shape curve
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const dx = (x - face.cx) / (AW * 0.5);
        const yCut = AH * 0.985 - AH * 0.06 * dx * dx;
        if (y >= yCut) subject[y * AW + x] = 0;
      }
    }

    // 2d: Exposure stretch (2nd -> 0, 98.5th -> 1) + gamma face 60th-p -> 0.66
    const subLums = [];
    const faceLums = [];
    const oldL = new Float32Array(N);
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const p = y * AW + x;
        const i = p * 4;
        const L = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        oldL[p] = L;
        if (subject[p]) {
          subLums.push(L);
          const fdx = (x - face.cx) / (face.rx * 0.5);
          const fdy = (y - face.cy) / (face.ry * 0.5);
          if (fdx * fdx + fdy * fdy <= 1) faceLums.push(L);
        }
      }
    }

    const p2 = subLums.length ? percentile(subLums, 0.02) : 0;
    const p985 = subLums.length ? percentile(subLums, 0.985) : 1;
    const span = Math.max(0.05, p985 - p2);

    const stretchedFace = faceLums.map(v => clamp((v - p2) / span, 0.01, 1));
    const f60 = stretchedFace.length ? clamp(percentile(stretchedFace, 0.6), 0.05, 0.95) : 0.5;
    const gamma = Math.log(0.66) / Math.log(f60);

    const newL = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      const s = clamp((oldL[p] - p2) / span, 0, 1);
      const gL = Math.pow(s, gamma);
      newL[p] = gL;
      if (oldL[p] > 0.005) {
        const ratio = gL / oldL[p];
        const i = p * 4;
        d[i]     = clamp(Math.round(d[i] * ratio), 0, 255);
        d[i + 1] = clamp(Math.round(d[i + 1] * ratio), 0, 255);
        d[i + 2] = clamp(Math.round(d[i + 2] * ratio), 0, 255);
      }
    }

    // 2e: Skin map from centre half of face oval
    let avgR = 0, avgG = 0, avgB = 0, avgL = 0, fCnt = 0;
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const p = y * AW + x;
        if (!subject[p]) continue;
        const fdx = (x - face.cx) / (face.rx * 0.5);
        const fdy = (y - face.cy) / (face.ry * 0.5);
        if (fdx * fdx + fdy * fdy <= 1) {
          const i = p * 4;
          avgR += d[i]; avgG += d[i + 1]; avgB += d[i + 2]; avgL += newL[p];
          fCnt++;
        }
      }
    }
    if (fCnt > 0) { avgR /= fCnt; avgG /= fCnt; avgB /= fCnt; avgL /= fCnt; }
    else { avgR = 210; avgG = 165; avgB = 140; avgL = 0.66; }

    const FACE_L = Math.max(0.3, avgL);
    const isSkin = new Uint8Array(N);
    for (let p = 0; p < N; p++) {
      if (!subject[p]) continue;
      const i = p * 4;
      const dist = Math.hypot(d[i] - avgR, d[i + 1] - avgG, d[i + 2] - avgB);
      if (dist < 62 && newL[p] > 0.6 * avgL) isSkin[p] = 1;
    }

    // Integral image for 17x17 local brightness average
    const integ = new Float64Array((AW + 1) * (AH + 1));
    for (let y = 0; y < AH; y++) {
      let rowSum = 0;
      for (let x = 0; x < AW; x++) {
        rowSum += newL[y * AW + x];
        integ[(y + 1) * (AW + 1) + (x + 1)] = integ[y * (AW + 1) + (x + 1)] + rowSum;
      }
    }

    return { AW, AH, d, subject, face, newL, isSkin, FACE_L, avgColor: [avgR, avgG, avgB], integ };
  }

  /* ─── SECTION 4: DRONE PLACEMENT & COLOURS ─── */
  function tintColour(r, g, b) {
    let cr = r * 1.35 + 30;
    let cg = g * 1.35 + 20;
    let cb = b * 1.35 + 25;
    const mean = (cr + cg + cb) / 3;
    cr = Math.max(0, mean + (cr - mean) * 1.45);
    cg = Math.max(0, mean + (cg - mean) * 1.45);
    cb = Math.max(0, mean + (cb - mean) * 1.45);
    const mx = Math.max(1, cr, cg, cb);
    return [cr * (255 / mx), cg * (255 / mx), cb * (255 / mx)];
  }

  function mixWhite(rgb, amount) {
    return [
      Math.round(rgb[0] + (255 - rgb[0]) * amount),
      Math.round(rgb[1] + (255 - rgb[1]) * amount),
      Math.round(rgb[2] + (255 - rgb[2]) * amount)
    ];
  }

  function buildDrones(photo, name, W, H) {
    const horizon = H * 0.965;
    const cleanName = (name || "").toUpperCase().slice(0, 24).trim();
    const lineH = cleanName ? Math.min(H * 0.058, W * 0.095) : 0;
    const baseUnit = lineH / 6;

    // Split into 2 lines at a word boundary if 1 line would shrink too small on narrow screens
    let nameLines = [];
    if (cleanName) {
      const singleUnits = cleanName.length * 4 + Math.max(0, cleanName.length - 1) * 1.6;
      if (singleUnits * baseUnit > W * 0.82 && cleanName.includes(" ")) {
        const words = cleanName.split(/\s+/);
        let bestSplit = 1, bestDiff = Infinity;
        for (let i = 1; i < words.length; i++) {
          const l1 = words.slice(0, i).join(" ");
          const l2 = words.slice(i).join(" ");
          const diff = Math.abs(l1.length - l2.length);
          if (diff < bestDiff) { bestDiff = diff; bestSplit = i; }
        }
        nameLines = [words.slice(0, bestSplit).join(" "), words.slice(bestSplit).join(" ")];
      } else {
        nameLines = [cleanName];
      }
    }

    const lineGap = nameLines.length > 1 ? lineH * 0.45 : 0;
    const textH = cleanName ? (nameLines.length * lineH + lineGap) : 0;
    const gap = cleanName ? H * 0.02 : 0;
    const room = horizon - H * (W > H ? 0.14 : 0.11);

    const { AW, AH, d, subject, face, newL, isSkin, FACE_L, avgColor, integ } = photo;
    const scale = Math.min((W * 0.9) / AW, (room - textH - gap) / AH);
    const portraitW = AW * scale;
    const portraitH = AH * scale;
    const blockH = portraitH + gap + textH;
    const spare = room - blockH;
    const top = Math.max(H * 0.025, W > H ? spare - H * 0.04 : spare * 0.45);
    const left = (W - portraitW) * 0.5;

    // Count skinArea (bust pixels in face oval or skin)
    let skinArea = 0;
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const p = y * AW + x;
        if (!subject[p]) continue;
        const inFace = ((x - face.cx) / face.rx) ** 2 + ((y - face.cy) / face.ry) ** 2 <= 1;
        if (inFace || isSkin[p]) skinArea++;
      }
    }

    const sp = Math.max(5, Math.sqrt((skinArea * scale * scale) / (2400 * 0.62 * clamp(portraitW / 900, 0.6, 1))));
    const rad = Math.max(1, Math.round((sp / scale) * 0.4));
    const dotR = Math.max(1.4, sp * 0.2);

    // Spatial hash for fast min-distance checks
    const cellSz = sp;
    const grid = new Map();
    function canPlace(px, py, minDist) {
      const gx = Math.floor(px / cellSz), gy = Math.floor(py / cellSz);
      const md2 = minDist * minDist;
      for (let yy = gy - 1; yy <= gy + 1; yy++) {
        for (let xx = gx - 1; xx <= gx + 1; xx++) {
          const bucket = grid.get(`${xx},${yy}`);
          if (!bucket) continue;
          for (let i = 0; i < bucket.length; i++) {
            const dx = bucket[i].tx - px, dy = bucket[i].ty - py;
            if (dx * dx + dy * dy < md2) return false;
          }
        }
      }
      return true;
    }

    const drones = [];
    function addDrone(obj) {
      const gx = Math.floor(obj.tx / cellSz), gy = Math.floor(obj.ty / cellSz);
      const key = `${gx},${gy}`;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(obj);
      drones.push(obj);
    }

    function samplePatch(cx, cy) {
      const x0 = Math.max(0, Math.round(cx - rad)), x1 = Math.min(AW - 1, Math.round(cx + rad));
      const y0 = Math.max(0, Math.round(cy - rad)), y1 = Math.min(AH - 1, Math.round(cy + rad));
      let sr = 0, sg = 0, sb = 0, sL = 0, cnt = 0, skinCnt = 0, darkCnt = 0, whiteCnt = 0, lipCnt = 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const p = y * AW + x;
          if (!subject[p]) continue;
          const i = p * 4;
          const r = d[i], g = d[i + 1], b = d[i + 2], L = newL[p];
          sr += r; sg += g; sb += b; sL += L; cnt++;
          if (isSkin[p]) skinCnt++;
          if (L < FACE_L * 0.38) darkCnt++;
          if (L > 0.78) whiteCnt++;
          const hsv = rgbToHsv(r, g, b);
          if ((hsv.h < 15 || hsv.h > 335) && hsv.s > 0.3) lipCnt++;
        }
      }
      if (cnt === 0) return null;
      return {
        r: sr / cnt, g: sg / cnt, b: sb / cnt, L: sL / cnt,
        skinFrac: skinCnt / cnt, darkFrac: darkCnt / cnt,
        hasEyeMix: darkCnt > 0 && whiteCnt > 0, isLip: lipCnt > cnt * 0.25
      };
    }

    function localAvg17(cx, cy) {
      const x0 = Math.max(0, Math.round(cx) - 8), x1 = Math.min(AW - 1, Math.round(cx) + 8);
      const y0 = Math.max(0, Math.round(cy) - 8), y1 = Math.min(AH - 1, Math.round(cy) + 8);
      const stride = AW + 1;
      const sum = integ[(y1 + 1) * stride + (x1 + 1)] - integ[y0 * stride + (x1 + 1)] - integ[(y1 + 1) * stride + x0] + integ[y0 * stride + x0];
      return sum / ((x1 - x0 + 1) * (y1 - y0 + 1));
    }

    function bottomAlpha(yPhoto) {
      return 0.12 + 0.88 * smoothstep((AH * 0.985 - yPhoto) / (AH * 0.2));
    }

    const skinAvgTint = tintColour(avgColor[0], avgColor[1], avgColor[2]);
    const skinAvgFinal = skinAvgTint.map(c => Math.round(c * Math.min(1, 0.5 + 0.7 * Math.pow(FACE_L, 0.9))));

    // 1) Silhouette along real edge against background (not bust bottom curve)
    const edges = [];
    for (let y = 1; y < AH - 2; y++) {
      for (let x = 1; x < AW - 1; x++) {
        const p = y * AW + x;
        if (!subject[p]) continue;
        const dxCurve = (x - face.cx) / (AW * 0.5);
        const yCut = AH * 0.985 - AH * 0.06 * dxCurve * dxCurve;
        if (y >= yCut - 2) continue;
        if (!subject[p - 1] || !subject[p + 1] || !subject[p - AW] || !subject[p + AW]) {
          edges.push([x, y]);
        }
      }
    }
    for (let i = 0; i < edges.length; i++) {
      const [ex, ey] = edges[i];
      const tx = left + ex * scale, ty = top + ey * scale;
      if (!canPlace(tx, ty, 0.92 * sp)) continue;
      // Sample 2.2*rad inside the edge
      const nx = face.cx - ex, ny = face.cy - ey;
      const nlen = Math.max(1, Math.hypot(nx, ny));
      const sx = clamp(ex + (nx / nlen) * 2.2 * rad, 0, AW - 1);
      const sy = clamp(ey + (ny / nlen) * 2.2 * rad, 0, AH - 1);
      const patch = samplePatch(sx, sy) || samplePatch(ex, ey);
      if (!patch) continue;
      const c = tintColour(patch.r, patch.g, patch.b);
      const col = c.map(v => Math.round(v * 0.62 + 255 * 0.3));
      const inFace = ((ex - face.cx) / face.rx) ** 2 + ((ey - face.cy) / face.ry) ** 2 <= 1;
      addDrone({
        tx, ty, col, coreCol: mixWhite(col, 0.7),
        alpha: bottomAlpha(ey), isHair: !inFace && !isSkin[ey * AW + ex] && patch.L < 0.55,
        yNorm: clamp((ey - face.y) / (AH - face.y), 0, 1),
        faceDist: Math.hypot((ex - face.cx) / face.rx, (ey - face.cy) / face.ry),
        side: ex < face.cx ? -1 : 1,
        isEye: false, hiddenEyelid: false, isName: false
      });
    }

    // 2) Skin FILL on hex grid
    const rowStep = sp * 0.866;
    let rowIdx = 0;
    for (let ty = top; ty <= top + portraitH; ty += rowStep, rowIdx++) {
      const offset = (rowIdx % 2) ? sp * 0.5 : 0;
      for (let tx = left + offset; tx <= left + portraitW; tx += sp) {
        const px = (tx - left) / scale, py = (ty - top) / scale;
        const ix = Math.round(px), iy = Math.round(py);
        if (ix < 0 || ix >= AW || iy < 0 || iy >= AH) continue;
        const p = iy * AW + ix;
        if (!subject[p]) continue;
        const inFace = ((px - face.cx) / face.rx) ** 2 + ((py - face.cy) / face.ry) ** 2 <= 1;
        const patch = samplePatch(px, py);
        if (!patch) continue;
        if (!(inFace || patch.skinFrac > 0.5)) continue;
        if (!canPlace(tx, ty, 0.62 * sp)) continue;

        const inEyeBand = inFace && py >= face.y + face.h * 0.12 && py <= face.y + face.h * 0.5;
        const localAvg = inFace ? localAvg17(px, py) : 0;
        const isGap = inFace && (
          patch.darkFrac > 0.3 ||
          (patch.L < localAvg * 0.8 && !patch.isLip) ||
          patch.L < FACE_L * 0.6
        );

        if (isGap) {
          if (inEyeBand && patch.hasEyeMix) {
            addDrone({
              tx, ty, col: skinAvgFinal, coreCol: mixWhite(skinAvgFinal, 0.7),
              alpha: bottomAlpha(py), isHair: false, yNorm: 0, faceDist: 0, side: 1,
              isEye: true, hiddenEyelid: true, isName: false
            });
          }
          continue;
        }

        const c = tintColour(patch.r, patch.g, patch.b);
        const vMul = Math.min(1, 0.5 + 0.7 * Math.pow(patch.L, 0.9));
        const col = c.map(ch => Math.round(ch * vMul));
        addDrone({
          tx, ty, col, coreCol: mixWhite(col, 0.7),
          alpha: bottomAlpha(py), isHair: false, yNorm: 0, faceDist: 0, side: 1,
          isEye: inEyeBand && patch.hasEyeMix, hiddenEyelid: false, isName: false
        });
      }
    }

    // 3) Hair & clothes as LINES (3x3 blurred brightness gradient, strongest 38%)
    const blurL = new Float32Array(AW * AH);
    for (let y = 1; y < AH - 1; y++) {
      for (let x = 1; x < AW - 1; x++) {
        let s = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) s += newL[(y + ky) * AW + (x + kx)];
        }
        blurL[y * AW + x] = s / 9;
      }
    }
    const gradPts = [];
    const gradVals = [];
    for (let y = 2; y < AH - 2; y++) {
      for (let x = 2; x < AW - 2; x++) {
        const p = y * AW + x;
        if (!subject[p] || isSkin[p]) continue;
        const gx = blurL[p + 1] - blurL[p - 1];
        const gy = blurL[p + AW] - blurL[p - AW];
        const g = Math.hypot(gx, gy);
        gradVals.push(g);
        gradPts.push({ x, y, g });
      }
    }
    if (gradVals.length > 0) {
      const cut = percentile(gradVals, 0.62);
      const strong = gradPts.filter(pt => pt.g >= cut).sort((a, b) => b.g - a.g);
      for (let i = 0; i < strong.length; i++) {
        const pt = strong[i];
        const tx = left + pt.x * scale, ty = top + pt.y * scale;
        if (!canPlace(tx, ty, 0.98 * sp)) continue;
        const patch = samplePatch(pt.x, pt.y);
        if (!patch) continue;
        const c = tintColour(patch.r, patch.g, patch.b);
        const col = c.map(v => Math.round(v * 0.62 + 255 * 0.3));
        const inFace = ((pt.x - face.cx) / face.rx) ** 2 + ((pt.y - face.cy) / face.ry) ** 2 <= 1;
        addDrone({
          tx, ty, col, coreCol: mixWhite(col, 0.7),
          alpha: bottomAlpha(pt.y), isHair: !inFace && patch.L < 0.55,
          yNorm: clamp((pt.y - face.y) / (AH - face.y), 0, 1),
          faceDist: Math.hypot((pt.x - face.cx) / face.rx, (pt.y - face.cy) / face.ry),
          side: pt.x < face.cx ? -1 : 1,
          isEye: false, hiddenEyelid: false, isName: false
        });
      }
    }

    // Name drones in single-stroke font (supports 1 or 2 lines cleanly)
    if (nameLines.length > 0) {
      let unit = lineH / 6;
      const maxLineChars = Math.max(...nameLines.map(l => l.length));
      const maxLineUnits = maxLineChars * 4 + Math.max(0, maxLineChars - 1) * 1.6;
      if (maxLineUnits * unit > W * 0.82) unit = (W * 0.82) / maxLineUnits;
      const step = 0.78 * unit;
      const nameCol = [255, 196, 140];
      const nameCore = mixWhite(nameCol, 0.7);
      const namePts = [];

      nameLines.forEach((lineStr, li) => {
        const chars = Array.from(lineStr);
        const totalUnits = chars.length * 4 + Math.max(0, chars.length - 1) * 1.6;
        const lineTop = top + portraitH + gap + li * (lineH + lineGap);
        const startX = (W - totalUnits * unit) * 0.5;

        chars.forEach((ch, ci) => {
          const ox = startX + ci * 5.6 * unit;
          const strokes = GLYPHS[ch];
          if (!strokes) return;
          strokes.forEach(poly => {
            for (let s = 0; s < poly.length; s++) {
              const p0 = poly[s];
              const x0 = ox + p0[0] * unit, y0 = lineTop + p0[1] * unit;
              if (s === poly.length - 1) {
                namePts.push([x0, y0]);
                continue;
              }
              const p1 = poly[s + 1];
              const x1 = ox + p1[0] * unit, y1 = lineTop + p1[1] * unit;
              const segLen = Math.hypot(x1 - x0, y1 - y0);
              const steps = Math.max(1, Math.round(segLen / step));
              for (let k = 0; k <= steps; k++) {
                const t = k / steps;
                namePts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
              }
            }
          });
        });
      });

      const dedupDist2 = (0.7 * step) ** 2;
      const kept = [];
      for (let i = 0; i < namePts.length; i++) {
        const [nx, ny] = namePts[i];
        let dup = false;
        for (let j = 0; j < kept.length; j++) {
          if ((kept[j][0] - nx) ** 2 + (kept[j][1] - ny) ** 2 < dedupDist2) { dup = true; break; }
        }
        if (!dup) {
          kept.push([nx, ny]);
          drones.push({
            tx: nx, ty: ny, col: nameCol, coreCol: nameCore,
            alpha: 1, isHair: false, yNorm: 0, faceDist: 0, side: 1,
            isEye: false, hiddenEyelid: false, isName: true
          });
        }
      }
    }

    // Assign launch spots (10 rows behind skyline, sorted left-to-right by tx)
    const sortedX = [...drones].sort((a, b) => a.tx - b.tx);
    const cols = Math.max(1, Math.ceil(sortedX.length / 10));
    sortedX.forEach((dr, idx) => {
      const col = Math.floor(idx / 10);
      const row = idx % 10;
      dr.lx = W * 0.06 + (col / cols) * (W * 0.88);
      dr.ly = H * 0.975 + row * (H * 0.0016);
      dr.d = Math.random() * 0.22;
    });

    // Assign Fibonacci sphere globe points via banded pairing
    const N = drones.length;
    if (N > 0) {
      const spherePts = [];
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const sy = 1 - (i / Math.max(1, N - 1)) * 2; // top to bottom
        const r = Math.sqrt(Math.max(0, 1 - sy * sy));
        const theta = goldenAngle * i;
        spherePts.push({ gx: Math.cos(theta) * r, gy: sy, gz: Math.sin(theta) * r });
      }
      const bands = Math.max(1, Math.round(Math.sqrt(N) / 1.4));
      const dronesByY = [...drones].sort((a, b) => a.ty - b.ty);
      const bandSize = Math.ceil(N / bands);
      for (let b = 0; b < bands; b++) {
        const s = b * bandSize, e = Math.min(N, (b + 1) * bandSize);
        if (s >= e) break;
        const dBand = dronesByY.slice(s, e).sort((a, b) => a.tx - b.tx);
        const sBand = spherePts.slice(s, e).sort((a, b) => a.gx - b.gx);
        for (let k = 0; k < dBand.length; k++) {
          dBand[k].gx = sBand[k].gx;
          dBand[k].gy = -sBand[k].gy; // canvas y down
          dBand[k].gz = sBand[k].gz;
        }
      }
    }

    return {
      drones, dotR,
      portraitBox: { left, top, width: portraitW, height: portraitH },
      globeCenter: { x: W * 0.5, y: top + blockH * 0.47 },
      globeRadius: 0.4 * Math.min(W, blockH),
      faceBottomCenter: { x: left + face.cx * scale, y: top + (face.y + face.h) * scale },
      skinAvgFinal, skinAvgCore: mixWhite(skinAvgFinal, 0.7)
    };
  }

  /* ─── SECTION 1: SKYLINE PRE-RENDER ─── */
  function buildSkylineCanvas(W, H) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    const horizon = H * 0.965;

    // Faint city glow behind buildings
    const glow = ctx.createLinearGradient(0, H * 0.8, 0, horizon);
    glow.addColorStop(0, "rgba(70, 35, 90, 0)");
    glow.addColorStop(1, "rgba(90, 45, 80, 0.45)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, H * 0.8, W, horizon - H * 0.8);

    const wScale = clamp(W / 1100, 0.45, 1);
    let x = 0;
    while (x < W) {
      const bw = (18 + Math.random() * 55) * wScale;
      const bh = H * (0.03 + Math.random() * Math.random() * (W > H ? 0.1 : 0.07));
      const by = horizon - bh;
      ctx.fillStyle = "#030306";
      ctx.fillRect(x, by, bw + 1, bh + 1);

      if (Math.random() < 0.12) {
        ctx.fillRect(x + bw * 0.5 - 1, by - H * 0.025, 2, H * 0.025);
      }

      for (let wy = by + 5; wy < horizon - 4; wy += 7) {
        for (let wx = x + 4; wx < x + bw - 4; wx += 6) {
          if (Math.random() < 0.06) {
            const g = Math.floor(190 + Math.random() * 50);
            const a = (0.25 + Math.random() * 0.35).toFixed(2);
            ctx.fillStyle = `rgba(255,${g},120,${a})`;
            ctx.fillRect(wx, wy, 2, 2);
          }
        }
      }
      x += bw;
    }

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, horizon, W, H - horizon);
    return c;
  }

  /* ─── SECTION 7: SYNTHESIZED FIRECRACKER SOUND (WEB AUDIO) ─── */
  class FirecrackerAudio {
    constructor() {
      this.enabled = localStorage.getItem(STORAGE_SOUND_KEY) === "1";
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
    }

    ensureContext() {
      if (!this.enabled) return false;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 6;
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.7;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        const len = this.ctx.sampleRate * 2;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return true;
    }

    panForX(xNorm) {
      return clamp((xNorm - 0.5) * 1.8, -0.9, 0.9);
    }

    playLaunch(xNorm, flightDur) {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const pan = this.ctx.createStereoPanner();
      pan.pan.value = this.panForX(xNorm);
      pan.connect(this.master);

      if (Math.random() < 0.55) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(700 + Math.random() * 300, now);
        osc.frequency.exponentialRampToValueAtTime(1800 + Math.random() * 900, now + flightDur);
        g.gain.setValueAtTime(0.035, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + flightDur);
        osc.connect(g); g.connect(pan);
        osc.start(now); osc.stop(now + flightDur);
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2500, now);
      bp.frequency.exponentialRampToValueAtTime(5000, now + flightDur);
      const hg = this.ctx.createGain();
      hg.gain.setValueAtTime(0.05, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + flightDur);
      noise.connect(bp); bp.connect(hg); hg.connect(pan);
      noise.start(now); noise.stop(now + flightDur);
    }

    playBurst(xNorm, isWillow) {
      if (!this.ensureContext()) return;
      const dist = Math.abs(xNorm - 0.5) * 2;
      const delay = 0.04 + dist * 0.18;
      const vol = 1 - dist * 0.35;
      const t0 = this.ctx.currentTime + delay;

      const pan = this.ctx.createStereoPanner();
      pan.pan.value = this.panForX(xNorm);
      pan.connect(this.master);

      // Sine thump
      const thump = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(95, t0);
      thump.frequency.exponentialRampToValueAtTime(38, t0 + 0.45);
      tg.gain.setValueAtTime(0.45 * vol, t0);
      tg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
      thump.connect(tg); tg.connect(pan);
      thump.start(t0); thump.stop(t0 + 0.46);

      // Low-pass rumble
      const rumDur = 1.2 + Math.random() * 0.8;
      const rum = this.ctx.createBufferSource();
      rum.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1200, t0);
      lp.frequency.exponentialRampToValueAtTime(160, t0 + rumDur);
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.32 * vol, t0);
      rg.gain.exponentialRampToValueAtTime(0.001, t0 + rumDur);
      rum.connect(lp); lp.connect(rg); rg.connect(pan);
      rum.start(t0); rum.stop(t0 + rumDur);

      // High-pass crack
      const crack = this.ctx.createBufferSource();
      crack.buffer = this.noiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1800;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.35 * vol, t0);
      cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      crack.connect(hp); hp.connect(cg); cg.connect(pan);
      crack.start(t0); crack.stop(t0 + 0.13);

      // Crackle pops for willows and 35% of others
      if (isWillow || Math.random() < 0.35) {
        const pops = 26 + Math.floor(Math.random() * 31);
        const startOffset = isWillow ? 1.4 : 0.8;
        for (let i = 0; i < pops; i++) {
          const pt = t0 + startOffset + Math.random() * 1.1;
          const pd = 0.012 + Math.random() * 0.02;
          const pop = this.ctx.createBufferSource();
          pop.buffer = this.noiseBuf;
          const php = this.ctx.createBiquadFilter();
          php.type = "highpass";
          php.frequency.value = 2600;
          const pg = this.ctx.createGain();
          pg.gain.setValueAtTime(0.14 * vol, pt);
          pg.gain.exponentialRampToValueAtTime(0.001, pt + pd);
          pop.connect(php); php.connect(pg); pg.connect(pan);
          pop.start(pt); pop.stop(pt + pd);
        }
      }
    }
  }

  /* ─── SECTION 6: FIREWORKS ─── */
  const PALETTES = [[0,30],[45,55],[120,160],[190,210],[280,320],[330,350]];

  function createBurst(bx, by, W, H, silent, audio) {
    const isRing = Math.random() < 0.3;
    const isWillow = !isRing && Math.random() < 0.18;
    const count = 110 + Math.floor(Math.random() * 81);
    const baseSpeed = Math.min(W, H) * (0.2 + Math.random() * 0.12);
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const hueBase = pal[0] + Math.random() * (pal[1] - pal[0]);
    const sparks = [];

    for (let i = 0; i < count; i++) {
      const ang = isRing ? (i / count) * Math.PI * 2 : Math.random() * Math.PI * 2;
      const spd = isRing ? baseSpeed : baseSpeed * (0.35 + Math.random() * 0.75);
      const maxLife = isWillow ? (2.6 + Math.random()) : (1.3 + Math.random() * 0.9);
      const drag = isWillow ? 1.6 : 1.1;
      let col;
      if (isWillow) {
        col = [255, 200, 120];
      } else {
        const h = (hueBase + (Math.random() - 0.5) * 18 + 360) % 360;
        col = hslToRgb(h, 1, 0.64);
      }
      sparks.push({
        x: bx, y: by,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0, maxLife, drag, col
      });
    }

    if (!silent && audio) audio.playBurst(bx / W, isWillow);
    return {
      sparks,
      flash: { x: bx, y: by, life: 0, maxLife: 0.6, r: 0.32 * Math.min(W, H), col: sparks[0].col }
    };
  }

  /* ─── CONTROLLER ─── */
  let canvas, ctx, W = 0, H = 0, dpr = 1;
  let skylineCanvas = null;
  let showData = null;
  let currentPhoto = null;
  let currentName = localStorage.getItem(STORAGE_NAME_KEY) ?? DEFAULT_NAME;
  let rockets = [], bursts = [];
  let nextRocketIn = 0.4;
  let showTime = 0, totalTime = 0, lastFrameAt = 0;
  let rafId = null;
  let isRunning = false;
  let idleTimer = null;
  const audio = new FirecrackerAudio();

  function pickTargetAvoidingPortrait(W, H) {
    const horizon = H * 0.965;
    const pad = 0.1 * Math.min(W, H);
    const box = showData ? showData.portraitBox : null;
    for (let k = 0; k < 30; k++) {
      const tx = W * (0.04 + Math.random() * 0.92);
      const ty = horizon * (0.08 + Math.random() * 0.72);
      if (!box || tx < box.left - pad || tx > box.left + box.width + pad || ty < box.top - pad || ty > box.top + box.height + pad) {
        return [tx, ty];
      }
    }
    return [W * 0.1, horizon * 0.2];
  }

  function spawnRocket(silent) {
    const [tx, ty] = pickTargetAvoidingPortrait(W, H);
    const sx = tx + (Math.random() - 0.5) * W * 0.08;
    const sy = H * 0.965;
    const dur = 0.9 + Math.random() * 0.6;
    rockets.push({ sx, sy, tx, ty, t: 0, dur });
    if (!silent) audio.playLaunch(tx / W, dur);
  }

  function stepFireworks(dt, tLoop) {
    nextRocketIn -= dt;
    if (nextRocketIn <= 0) {
      spawnRocket(false);
      const dense = tLoop >= 6 && tLoop <= 20;
      if (dense && Math.random() < 0.35) spawnRocket(false);
      nextRocketIn = dense ? (0.3 + Math.random() * 0.5) : (0.9 + Math.random() * 1.3);
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      if (r.t >= r.dur) {
        bursts.push(createBurst(r.tx, r.ty, W, H, false, audio));
        rockets.splice(i, 1);
      }
    }

    const grav = H * 0.09;
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.flash.life += dt;
      for (let j = b.sparks.length - 1; j >= 0; j--) {
        const s = b.sparks[j];
        s.life += dt;
        if (s.life >= s.maxLife) {
          b.sparks.splice(j, 1);
          continue;
        }
        const damp = Math.exp(-s.drag * dt);
        s.vx *= damp;
        s.vy = s.vy * damp + grav * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      if (b.sparks.length === 0 && b.flash.life >= b.flash.maxLife) bursts.splice(i, 1);
    }
  }

  function drawFireworksTo(targetCtx, listRockets, listBursts) {
    targetCtx.save();
    targetCtx.globalCompositeOperation = "lighter";

    for (let i = 0; i < listRockets.length; i++) {
      const r = listRockets[i];
      const u = 1 - Math.pow(1 - clamp(r.t / r.dur, 0, 1), 2);
      const x = r.sx + (r.tx - r.sx) * u;
      const y = r.sy + (r.ty - r.sy) * u;
      const uPrev = 1 - Math.pow(1 - clamp((r.t - 0.04) / r.dur, 0, 1), 2);
      const px = r.sx + (r.tx - r.sx) * uPrev;
      const py = r.sy + (r.ty - r.sy) * uPrev;
      targetCtx.strokeStyle = "rgba(255,220,180,0.8)";
      targetCtx.lineWidth = 2;
      targetCtx.lineCap = "round";
      targetCtx.beginPath();
      targetCtx.moveTo(px, py);
      targetCtx.lineTo(x, y);
      targetCtx.stroke();
    }

    for (let i = 0; i < listBursts.length; i++) {
      const b = listBursts[i];
      const f = b.flash;
      if (f.life < f.maxLife) {
        const fa = 0.22 * (1 - f.life / f.maxLife);
        const grad = targetCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(${f.col[0]},${f.col[1]},${f.col[2]},${fa})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        targetCtx.fillStyle = grad;
        targetCtx.beginPath();
        targetCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        targetCtx.fill();
      }

      targetCtx.lineWidth = 1.8;
      targetCtx.lineCap = "round";
      for (let j = 0; j < b.sparks.length; j++) {
        const s = b.sparks[j];
        const ratio = s.life / s.maxLife;
        let a = Math.pow(1 - ratio, 1.5);
        if (ratio > 0.6) a *= 0.6 + 0.4 * Math.sin(40 * s.life);
        targetCtx.strokeStyle = `rgba(${s.col[0]},${s.col[1]},${s.col[2]},${a.toFixed(3)})`;
        targetCtx.beginPath();
        targetCtx.moveTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07);
        targetCtx.lineTo(s.x, s.y);
        targetCtx.stroke();
      }
    }
    targetCtx.restore();
  }

  function blinkFactor(T) {
    const mod = T % 15.5;
    const times = [1.2, 5.1, 5.45, 9.6, 13.4];
    for (let i = 0; i < times.length; i++) {
      const u = (mod - times[i]) / 0.26;
      if (u >= 0 && u <= 1) return Math.pow(Math.sin(Math.PI * u), 0.7);
    }
    return 0;
  }

  function renderFrame(targetCtx, tLoop, T, listRockets, listBursts) {
    const horizon = H * 0.965;
    // Sky
    const sky = targetCtx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#010207");
    sky.addColorStop(1, "#0a0b1a");
    targetCtx.fillStyle = sky;
    targetCtx.fillRect(0, 0, W, H);

    // Fireworks behind drones
    drawFireworksTo(targetCtx, listRockets, listBursts);

    // Drones
    if (showData && showData.drones.length > 0) {
      const { drones, dotR, globeCenter, globeRadius, faceBottomCenter, portraitBox, skinAvgFinal, skinAvgCore } = showData;
      const rot = 2 * Math.PI * (smootherstep((tLoop - 1.5) / 6.5) + smootherstep((tLoop - 19.6) / 6.5));
      const cosR = Math.cos(rot), sinR = Math.sin(rot);
      const blink = (tLoop >= 8.3 && tLoop <= 19.3) ? blinkFactor(T) : 0;
      const breathScale = 1 + 0.007 * Math.sin((2 * Math.PI * T) / 4.8);
      const breathLift = -0.003 * portraitBox.height * Math.sin((2 * Math.PI * T) / 4.8);

      for (let i = 0; i < drones.length; i++) {
        const dr = drones[i];
        let x, y, a = dr.alpha;

        // Continuous phase weights
        const qLift = smootherstep(clamp(((tLoop - 1.2) / 2.8 - dr.d) / (1 - dr.d), 0, 1));
        const qToFace = smootherstep(clamp(((tLoop - 4.8) / 3.5 - dr.d) / (1 - dr.d), 0, 1));
        const qToGlobe = smootherstep(clamp(((tLoop - 19.3) / 3.5 - dr.d) / (1 - dr.d), 0, 1));
        const qLand = smootherstep(clamp(((tLoop - 22.8) / 3.4 - dr.d) / (1 - dr.d), 0, 1));

        // Globe position
        const rx = dr.gx * cosR + dr.gz * sinR;
        const rz = -dr.gx * sinR + dr.gz * cosR;
        const persp = 1 / (1.6 - rz * 0.5);
        const gx = globeCenter.x + rx * globeRadius * 1.25 * persp;
        const gy = globeCenter.y + dr.gy * globeRadius * 1.25 * persp;
        const gBright = 0.35 + 0.65 * ((rz + 1) * 0.5);

        // Alive portrait position
        let px = dr.tx, py = dr.ty;
        const holdWeight = qToFace * (1 - qToGlobe);
        if (holdWeight > 0 && !dr.isName) {
          px = faceBottomCenter.x + (px - faceBottomCenter.x) * (1 + (breathScale - 1) * holdWeight);
          py = faceBottomCenter.y + (py - faceBottomCenter.y) * (1 + (breathScale - 1) * holdWeight) + breathLift * holdWeight;
          if (dr.isHair) {
            const w = dr.yNorm * smoothstep((dr.faceDist - 1) / 0.4) * holdWeight;
            const dx = w * (3.4 * Math.sin(1.1 * T - py * 0.011) + Math.sin(2.3 * T + py * 0.03)) + w * dr.side * 1.1 * Math.sin(0.55 * T - py * 0.0055);
            const dy = w * 0.6 * Math.sin(1.1 * T - py * 0.011 + 1.3);
            px += dx; py += dy;
          }
        }

        if (tLoop < 4.8) {
          x = dr.lx + (gx - dr.lx) * qLift;
          y = dr.ly + (gy - dr.ly) * qLift;
          const onAlpha = 0.5 * smootherstep(clamp((tLoop - dr.d * 2.5) / 0.5, 0, 1));
          a *= onAlpha * (1 - qLift) + gBright * qLift;
        } else if (tLoop < 19.3) {
          x = gx + (px - gx) * qToFace;
          y = gy + (py - gy) * qToFace;
          a *= gBright * (1 - qToFace) + 1 * qToFace;
        } else if (tLoop < 22.8) {
          x = px + (gx - px) * qToGlobe;
          y = py + (gy - py) * qToGlobe;
          a *= 1 * (1 - qToGlobe) + gBright * qToGlobe;
        } else {
          x = gx + (dr.lx - gx) * qLand;
          y = gy + (dr.ly - gy) * qLand;
          const offAlpha = 1 - smootherstep(clamp((tLoop - 26.0) / 1.0, 0, 1));
          a *= (gBright * (1 - qLand) + 0.5 * qLand) * offAlpha;
        }

        let col = dr.col, core = dr.coreCol;
        if (dr.hiddenEyelid) {
          a *= blink;
          if (a <= 0.02) continue;
        } else if (dr.isEye && blink > 0) {
          col = [
            Math.round(col[0] + (skinAvgFinal[0] - col[0]) * blink),
            Math.round(col[1] + (skinAvgFinal[1] - col[1]) * blink),
            Math.round(col[2] + (skinAvgFinal[2] - col[2]) * blink)
          ];
          core = [
            Math.round(core[0] + (skinAvgCore[0] - core[0]) * blink),
            Math.round(core[1] + (skinAvgCore[1] - core[1]) * blink),
            Math.round(core[2] + (skinAvgCore[2] - core[2]) * blink)
          ];
        }

        if (a <= 0.01) continue;
        targetCtx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a.toFixed(3)})`;
        targetCtx.beginPath();
        targetCtx.arc(x, y, dotR, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = `rgba(${core[0]},${core[1]},${core[2]},${a.toFixed(3)})`;
        targetCtx.beginPath();
        targetCtx.arc(x, y, dotR * 0.58, 0, Math.PI * 2);
        targetCtx.fill();
      }
    }

    // Skyline always on top of everything
    if (skylineCanvas) targetCtx.drawImage(skylineCanvas, 0, 0, W, H);
  }

  function loop(now) {
    if (!isRunning) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameAt) / 1000));
    lastFrameAt = now;
    showTime = (showTime + dt) % LOOP_DURATION;
    totalTime += dt;

    stepFireworks(dt, showTime);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame(ctx, showTime, totalTime, rockets, bursts);
    rafId = requestAnimationFrame(loop);
  }

  function rebuildShow() {
    if (!canvas) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    skylineCanvas = buildSkylineCanvas(W, H);
    if (currentPhoto) {
      const processed = processPhoto(currentPhoto);
      showData = buildDrones(processed, currentName, W, H);
    } else {
      showData = null;
    }
  }

  function loadImageFromSrc(src) {
    const welcome = document.getElementById("drone-welcome");
    const img = new Image();
    img.onload = () => {
      currentPhoto = img;
      if (welcome) welcome.classList.add("hidden");
      rebuildShow();
      showTime = 0;
    };
    img.onerror = () => {
      currentPhoto = null;
      showData = null;
      if (welcome) welcome.classList.remove("hidden");
    };
    img.src = src;
  }

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => loadImageFromSrc(reader.result);
    reader.readAsDataURL(file);
  }

  function updateSoundIcon() {
    const onIcon = document.getElementById("drone-icon-sound-on");
    const offIcon = document.getElementById("drone-icon-sound-off");
    if (onIcon) onIcon.style.display = audio.enabled ? "block" : "none";
    if (offIcon) offIcon.style.display = audio.enabled ? "none" : "block";
  }

  function bumpControlsActivity() {
    const bar = document.getElementById("drone-controls");
    if (!bar) return;
    bar.classList.remove("is-idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      bar.classList.add("is-idle");
    }, 2800);
  }

  function saveSnapshot() {
    if (!showData) return;
    const snapCanvas = document.createElement("canvas");
    snapCanvas.width = Math.round(W * dpr);
    snapCanvas.height = Math.round(H * dpr);
    const sCtx = snapCanvas.getContext("2d");
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Ring of 6 silent bursts around portrait advanced 0.55s
    const box = showData.portraitBox;
    const cx = box.left + box.width * 0.5;
    const cy = box.top + box.height * 0.5;
    const rx = box.width * 0.65 + 0.1 * Math.min(W, H);
    const ry = box.height * 0.55 + 0.1 * Math.min(W, H);
    const snapBursts = [];
    const grav = H * 0.09;

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const bx = clamp(cx + Math.cos(ang) * rx, W * 0.06, W * 0.94);
      const by = clamp(cy + Math.sin(ang) * ry, H * 0.08, H * 0.8);
      const b = createBurst(bx, by, W, H, true, null);
      const dtStep = 0.05;
      for (let step = 0; step < 11; step++) {
        b.flash.life += dtStep;
        for (let j = 0; j < b.sparks.length; j++) {
          const sp = b.sparks[j];
          sp.life += dtStep;
          const damp = Math.exp(-sp.drag * dtStep);
          sp.vx *= damp;
          sp.vy = sp.vy * damp + grav * dtStep;
          sp.x += sp.vx * dtStep;
          sp.y += sp.vy * dtStep;
        }
      }
      snapBursts.push(b);
    }

    renderFrame(sCtx, 14.0, 0.0, [], snapBursts);
    const safeName = (currentName || "portrait").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const a = document.createElement("a");
    a.href = snapCanvas.toDataURL("image/png");
    a.download = `${safeName}-drone-show.png`;
    a.click();
  }

  function init() {
    canvas = document.getElementById("drone-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");

    const params = new URLSearchParams(window.location.search);
    if (params.has("name")) {
      currentName = params.get("name") || "";
      localStorage.setItem(STORAGE_NAME_KEY, currentName);
    }

    updateSoundIcon();

    const fileInput = document.getElementById("drone-photo-input");
    const btnPhoto = document.getElementById("drone-btn-photo");
    const btnName = document.getElementById("drone-btn-name");
    const btnReplay = document.getElementById("drone-btn-replay");
    const btnSave = document.getElementById("drone-btn-save");
    const btnSound = document.getElementById("drone-btn-sound");
    const welcomeChoose = document.getElementById("drone-welcome-choose");
    const welcomeName = document.getElementById("drone-welcome-name");

    if (btnPhoto && fileInput) btnPhoto.onclick = () => fileInput.click();
    if (welcomeChoose && fileInput) {
      welcomeChoose.onclick = () => {
        if (welcomeName && welcomeName.value.trim()) {
          currentName = welcomeName.value.trim();
          localStorage.setItem(STORAGE_NAME_KEY, currentName);
        }
        fileInput.click();
      };
    }
    if (fileInput) {
      fileInput.onchange = (e) => {
        if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
      };
    }

    if (btnName) {
      btnName.onclick = () => {
        const next = window.prompt("Name to write in drones (leave empty for none):", currentName);
        if (next === null) return;
        currentName = next.trim();
        localStorage.setItem(STORAGE_NAME_KEY, currentName);
        rebuildShow();
      };
    }

    if (btnReplay) btnReplay.onclick = () => { showTime = 0; };
    if (btnSave) btnSave.onclick = saveSnapshot;
    if (btnSound) {
      btnSound.onclick = () => {
        audio.enabled = !audio.enabled;
        localStorage.setItem(STORAGE_SOUND_KEY, audio.enabled ? "1" : "0");
        if (audio.enabled) audio.ensureContext();
        updateSoundIcon();
      };
    }

    canvas.addEventListener("click", () => {
      if (audio.enabled) audio.ensureContext();
      if (showTime < 4.8) showTime = 4.8;
      bumpControlsActivity();
    });

    const screen = document.getElementById("drone-show-screen");
    if (screen) {
      screen.addEventListener("mousemove", bumpControlsActivity);
      screen.addEventListener("touchstart", bumpControlsActivity, { passive: true });
      screen.addEventListener("dragover", (e) => e.preventDefault());
      screen.addEventListener("drop", (e) => {
        e.preventDefault();
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFile(e.dataTransfer.files[0]);
        }
      });
    }

    window.addEventListener("resize", () => {
      if (isRunning) rebuildShow();
    });

    window.addEventListener("keydown", (e) => {
      if (!isRunning) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key.toUpperCase();
      if (k === "U" && fileInput) fileInput.click();
      else if (k === "N" && btnName) btnName.click();
      else if (k === "R" && btnReplay) btnReplay.click();
      else if (k === "S" && btnSave) btnSave.click();
      else if (k === "M" && btnSound) btnSound.click();
    });

    const src = params.get("photo") || window.PHOTO_SRC || "";
    if (src) loadImageFromSrc(src);
    else {
      const welcome = document.getElementById("drone-welcome");
      if (welcome) welcome.classList.remove("hidden");
      rebuildShow();
    }
  }

  window.DroneShow = {
    start() {
      if (!canvas) init();
      rebuildShow();
      showTime = 0;
      isRunning = true;
      lastFrameAt = performance.now();
      bumpControlsActivity();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      isRunning = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      clearTimeout(idleTimer);
    },
    setPhoto(src) {
      if (!src) return;
      window.PHOTO_SRC = src;
      if (canvas) loadImageFromSrc(src);
    },
    isActive() { return isRunning; }
  };
})();

