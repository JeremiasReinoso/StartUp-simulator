import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(process.cwd(), 'public', 'assets');

// ============================================================================
// Pure-JS Minimal RGBA PNG Encoder (zero external dependencies)
// ============================================================================
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter: None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ============================================================================
// Pixel Canvas Helpers
// ============================================================================
function hex(str, alpha = 255) {
  const clean = str.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    alpha,
  ];
}

function shade(rgba, factor) {
  return [
    Math.max(0, Math.min(255, Math.round(rgba[0] * factor))),
    Math.max(0, Math.min(255, Math.round(rgba[1] * factor))),
    Math.max(0, Math.min(255, Math.round(rgba[2] * factor))),
    rgba[3],
  ];
}

class PixelCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = Buffer.alloc(w * h * 4);
  }

  px(x, y, color) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const idx = (iy * this.w + ix) * 4;
    const a = color[3] ?? 255;
    if (a === 255) {
      this.data[idx] = color[0];
      this.data[idx + 1] = color[1];
      this.data[idx + 2] = color[2];
      this.data[idx + 3] = 255;
    } else if (a > 0) {
      const srcA = a / 255;
      const dstA = this.data[idx + 3] / 255;
      const outA = srcA + dstA * (1 - srcA);
      if (outA > 0) {
        this.data[idx] = Math.round((color[0] * srcA + this.data[idx] * dstA * (1 - srcA)) / outA);
        this.data[idx + 1] = Math.round((color[1] * srcA + this.data[idx + 1] * dstA * (1 - srcA)) / outA);
        this.data[idx + 2] = Math.round((color[2] * srcA + this.data[idx + 2] * dstA * (1 - srcA)) / outA);
        this.data[idx + 3] = Math.round(outA * 255);
      }
    }
  }

  rect(x, y, w, h, color) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.px(x + dx, y + dy, color);
      }
    }
  }

  line(x0, y0, x1, y1, color) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      this.px(ix0, iy0, color);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; ix0 += sx; }
      if (e2 < dx) { err += dx; iy0 += sy; }
    }
  }

  // Draws an isometric diamond centered at (cx, cy) with half-width hw and half-height hh
  isoDiamond(cx, cy, hw, hh, fillFn, borderColor = null) {
    for (let dy = -hh; dy <= hh; dy++) {
      const span = Math.floor(hw * (1 - Math.abs(dy) / hh));
      for (let dx = -span; dx <= span; dx++) {
        const isEdge = Math.abs(dx) >= span - 1 && Math.abs(dx) === span;
        const color = (borderColor && isEdge) ? borderColor : fillFn(dx, dy);
        if (color) this.px(cx + dx, cy + dy, color);
      }
    }
  }

  // Draws a solid 2:1 isometric prism box
  // Base diamond centered at (cx, baseY), halfWidth hw, halfHeight hh, vertical height h
  isoBox(cx, baseY, hw, hh, h, colors, opts = {}) {
    const {
      topColor = colors.top,
      leftColor = colors.left,
      rightColor = colors.right,
      outline = hex('#12161f'),
      topFn = null,
      leftFn = null,
      rightFn = null,
      edgeHighlight = shade(colors.top, 1.15),
    } = opts;

    const topY = baseY - h;

    // Left face (SW facing)
    for (let dx = -hw; dx <= 0; dx++) {
      const t = (dx + hw) / hw; // 0 at far left, 1 at center
      const yBottomEdge = Math.round(baseY + t * hh);
      const yTopEdge = yBottomEdge - h;
      for (let y = yTopEdge; y <= yBottomEdge; y++) {
        const u = t;
        const v = h > 0 ? (y - yTopEdge) / h : 0;
        const c = leftFn ? leftFn(dx, y - yTopEdge, u, v) : leftColor;
        this.px(cx + dx, y, c);
      }
    }

    // Right face (SE facing)
    for (let dx = 1; dx <= hw; dx++) {
      const t = dx / hw; // 0 at center, 1 at far right
      const yBottomEdge = Math.round(baseY + (1 - t) * hh);
      const yTopEdge = yBottomEdge - h;
      for (let y = yTopEdge; y <= yBottomEdge; y++) {
        const u = t;
        const v = h > 0 ? (y - yTopEdge) / h : 0;
        const c = rightFn ? rightFn(dx, y - yTopEdge, u, v) : rightColor;
        this.px(cx + dx, y, c);
      }
    }

    // Top diamond face
    for (let dy = -hh; dy <= hh; dy++) {
      const span = Math.floor(hw * (1 - Math.abs(dy) / hh));
      for (let dx = -span; dx <= span; dx++) {
        const c = topFn ? topFn(dx, dy) : topColor;
        this.px(cx + dx, topY + dy, c);
      }
    }

    // Crisp pixel-art edges
    if (edgeHighlight) {
      this.line(cx - hw + 1, topY, cx, topY + hh - 1, edgeHighlight);
      this.line(cx, topY + hh - 1, cx + hw - 1, topY, shade(edgeHighlight, 0.92));
    }
    if (outline) {
      // Top back edges
      this.line(cx, topY - hh, cx - hw, topY, outline);
      this.line(cx, topY - hh, cx + hw, topY, outline);
      // Vertical outer corners
      this.line(cx - hw, topY, cx - hw, baseY, outline);
      this.line(cx + hw, topY, cx + hw, baseY, outline);
      // Bottom silhouette
      this.line(cx - hw, baseY, cx, baseY + hh, outline);
      this.line(cx, baseY + hh, cx + hw, baseY, outline);
      // Center vertical seam subtle shade
      const seam = shade(rightColor, 0.72);
      this.line(cx, topY + hh, cx, baseY + hh - 1, seam);
    }
  }

  // Draws a soft elliptical shadow
  ellipse(cx, cy, rx, ry, color) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) {
          this.px(cx + dx, cy + dy, color);
        }
      }
    }
  }

  save(relPath) {
    const full = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, encodePng(this.w, this.h, this.data));
  }
}

// Deterministic hash for subtle pixel dithering/texture
function hash2d(x, y) {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

// ============================================================================
// 1. TILES (64x36 — 64x32 diamond + 4px isometric edge thickness)
// ============================================================================
function buildTile(relPath, topFn, leftSkirt, rightSkirt, outline = hex('#1a202c', 120)) {
  const c = new PixelCanvas(64, 36);
  const cx = 32;
  const cy = 16;
  const hw = 31;
  const hh = 15;
  const skirt = 4;

  // Skirt left
  for (let dx = -hw; dx <= 0; dx++) {
    const t = (dx + hw) / hw;
    const y0 = Math.round(cy + t * hh);
    for (let s = 1; s <= skirt; s++) {
      c.px(cx + dx, y0 + s, leftSkirt);
    }
  }
  // Skirt right
  for (let dx = 1; dx <= hw; dx++) {
    const t = dx / hw;
    const y0 = Math.round(cy + (1 - t) * hh);
    for (let s = 1; s <= skirt; s++) {
      c.px(cx + dx, y0 + s, rightSkirt);
    }
  }

  c.isoDiamond(cx, cy, hw, hh, topFn, outline);
  c.save(relPath);
}

function generateTiles() {
  // Grass tile
  buildTile(
    'tiles/tile_grass.png',
    (dx, dy) => {
      const r = hash2d(dx + 100, dy + 200);
      if (r < 0.14) return hex('#356d49');
      if (r > 0.88) return hex('#4a8a5b');
      return hex('#3f7b52');
    },
    hex('#2b4a36'),
    hex('#203829'),
    hex('#2c583c', 180)
  );

  // Urban sidewalk pavement
  buildTile(
    'tiles/tile_pavement.png',
    (dx, dy) => {
      const gx = (dx + dy * 2 + 128) % 16;
      const gy = (dx - dy * 2 + 128) % 16;
      if (gx === 0 || gy === 0) return hex('#566070');
      const r = hash2d(dx + 15, dy + 27);
      return r > 0.72 ? hex('#727d8f') : hex('#687385');
    },
    hex('#495260'),
    hex('#39414d'),
    hex('#465060', 180)
  );

  // Tech district plaza
  buildTile(
    'tiles/tile_plaza_tech.png',
    (dx, dy) => {
      const absD = Math.abs(dx) / 31 + Math.abs(dy) / 15;
      if (absD > 0.86) return hex('#48596b');
      const gx = (dx + dy * 2 + 128) % 12;
      const gy = (dx - dy * 2 + 128) % 12;
      if (gx === 0 || gy === 0) return hex('#3e5060');
      if (Math.abs(dx) <= 4 && Math.abs(dy) <= 2) return hex('#2f8f7b');
      return hex('#56687a');
    },
    hex('#3b4958'),
    hex('#2d3845'),
    hex('#384757', 200)
  );

  // Industrial concrete pad
  buildTile(
    'tiles/tile_industrial_pad.png',
    (dx, dy) => {
      const gx = (dx + dy * 2 + 128) % 20;
      const gy = (dx - dy * 2 + 128) % 20;
      if (gx === 0 || gy === 0) return hex('#434952');
      const r = hash2d(dx + 99, dy + 44);
      if (r < 0.12) return hex('#4d535d');
      return hex('#585f6b');
    },
    hex('#3c414a'),
    hex('#2e333b'),
    hex('#393f48', 200)
  );

  // Road along column axis (NW -> SE in screen: u varies, v fixed)
  // In iso diamond, u = (dx/31 + dy/15)/2, v = (dy/15 - dx/31)/2
  buildTile(
    'tiles/tile_road_ew.png',
    (dx, dy) => {
      const v = (dy / 15 - dx / 31) * 0.5;
      const u = (dy / 15 + dx / 31) * 0.5;
      if (Math.abs(v) > 0.36) return hex('#6c7687'); // sidewalk curb
      if (Math.abs(v) > 0.32) return hex('#8d97a8'); // bright curb edge
      if (Math.abs(v) < 0.045 && Math.abs(u) < 0.28) return hex('#e2a93b'); // center dash
      const r = hash2d(dx + 5, dy + 9);
      return r > 0.8 ? hex('#2f3542') : hex('#272c37');
    },
    hex('#3e4552'),
    hex('#2e3440'),
    hex('#232833', 200)
  );

  // Road along row axis (NE -> SW in screen)
  buildTile(
    'tiles/tile_road_ns.png',
    (dx, dy) => {
      const u = (dy / 15 + dx / 31) * 0.5;
      const v = (dy / 15 - dx / 31) * 0.5;
      if (Math.abs(u) > 0.36) return hex('#6c7687');
      if (Math.abs(u) > 0.32) return hex('#8d97a8');
      if (Math.abs(u) < 0.045 && Math.abs(v) < 0.28) return hex('#e2a93b');
      const r = hash2d(dx + 22, dy + 31);
      return r > 0.8 ? hex('#2f3542') : hex('#272c37');
    },
    hex('#3e4552'),
    hex('#2e3440'),
    hex('#232833', 200)
  );

  // Road intersection with crosswalks
  buildTile(
    'tiles/tile_road_cross.png',
    (dx, dy) => {
      const u = (dy / 15 + dx / 31) * 0.5;
      const v = (dy / 15 - dx / 31) * 0.5;
      if (Math.abs(u) > 0.36 && Math.abs(v) > 0.36) return hex('#6c7687');
      if (Math.abs(u) > 0.33 && Math.abs(v) > 0.33) return hex('#8d97a8');
      // Crosswalk zebra bars near entrances
      const onCrossU = Math.abs(u) > 0.31 && Math.abs(u) < 0.43 && Math.abs(v) < 0.28;
      const onCrossV = Math.abs(v) > 0.31 && Math.abs(v) < 0.43 && Math.abs(u) < 0.28;
      if (onCrossU && Math.floor((v + 0.5) * 20) % 2 === 0) return hex('#cfd6e2');
      if (onCrossV && Math.floor((u + 0.5) * 20) % 2 === 0) return hex('#cfd6e2');
      const r = hash2d(dx + 3, dy + 19);
      return r > 0.82 ? hex('#2e3440') : hex('#262b36');
    },
    hex('#3e4552'),
    hex('#2e3440'),
    hex('#232833', 200)
  );

  // Office interior warm wood floor
  buildTile(
    'tiles/tile_office_wood.png',
    (dx, dy) => {
      const u = Math.floor((dx + dy * 2 + 200) / 6);
      const v = Math.floor((dy * 2 - dx + 200) / 14);
      const seam = ((dx + dy * 2 + 200) % 6 === 0);
      if (seam) return hex('#5d432e');
      const tone = (u + v) % 3;
      if (tone === 0) return hex('#8a6648');
      if (tone === 1) return hex('#7d5c40');
      return hex('#936f4f');
    },
    hex('#4f3825'),
    hex('#3d2b1c'),
    hex('#4a3523', 160)
  );

  // Office interior carpet zone
  buildTile(
    'tiles/tile_office_carpet.png',
    (dx, dy) => {
      const r = hash2d(dx + 7, dy + 13);
      if ((dx + dy) % 4 === 0) return hex('#2c3c4b');
      return r > 0.65 ? hex('#334657') : hex('#2e3f4f');
    },
    hex('#22303c'),
    hex('#1a252f'),
    hex('#233240', 170)
  );
}

// ============================================================================
// 2. ISOMETRIC PIXEL-ART BUILDINGS
// ============================================================================
function makeWindowWall(baseColor, winDark, winLit, floors, cols, seed = 1, doorSide = false) {
  return (dx, dy, u, v) => {
    // Ground floor trim
    if (v > 0.82) {
      if (doorSide && u > 0.36 && u < 0.64 && v > 0.84) {
        return v > 0.88 ? hex('#ffd17a') : hex('#223142');
      }
      return shade(baseColor, 0.86);
    }
    // Roof cornice line
    if (v < 0.06) return shade(baseColor, 1.12);

    const fy = (v - 0.08) / 0.72;
    const floorIdx = Math.floor(fy * floors);
    const floorLocal = (fy * floors) - floorIdx;
    const colIdx = Math.floor(u * cols);
    const colLocal = (u * cols) - colIdx;

    if (
      floorIdx >= 0 && floorIdx < floors &&
      floorLocal > 0.22 && floorLocal < 0.76 &&
      colLocal > 0.2 && colLocal < 0.82
    ) {
      const lit = hash2d(floorIdx * 17 + seed, colIdx * 31 + seed * 3) > 0.42;
      if (floorLocal < 0.32) return shade(lit ? winLit : winDark, 0.85);
      return lit ? winLit : winDark;
    }
    return baseColor;
  };
}

function generateBuildings() {
  // 1. Starter Startup Office (brick & glass loft + emerald/gold startup banner)
  {
    const c = new PixelCanvas(64, 88);
    const baseY = 70;
    c.isoBox(32, baseY, 26, 13, 34, {
      top: hex('#566170'),
      left: hex('#a85d46'),
      right: hex('#7f4433'),
    }, {
      leftFn: makeWindowWall(hex('#a85d46'), hex('#233447'), hex('#98e2d5'), 3, 4, 11, true),
      rightFn: makeWindowWall(hex('#7f4433'), hex('#1c2a3a'), hex('#f5c976'), 3, 4, 19, false),
    });
    // Rooftop skylight + AC unit
    c.isoBox(27, baseY - 36, 9, 4, 5, {
      top: hex('#6bc5be'),
      left: hex('#3b7a78'),
      right: hex('#2b5c5c'),
    });
    c.isoBox(40, baseY - 35, 6, 3, 5, {
      top: hex('#9aa5b4'),
      left: hex('#748091'),
      right: hex('#586373'),
    });
    // Rooftop startup beacon sign (emerald & gold pixel sign)
    c.rect(28, baseY - 49, 10, 6, hex('#16202b'));
    c.rect(29, baseY - 48, 8, 4, hex('#2ec492'));
    c.rect(31, baseY - 47, 4, 2, hex('#f3c14b'));
    c.rect(32, baseY - 43, 2, 4, hex('#3a4454'));
    c.save('buildings/bldg_startup_office.png');
  }

  // 2. Tech Hub Tower (glass curtain wall)
  {
    const c = new PixelCanvas(64, 116);
    const baseY = 98;
    // Lower podium
    c.isoBox(32, baseY, 27, 13, 18, {
      top: hex('#4e5d6e'),
      left: hex('#435263'),
      right: hex('#313e4d'),
    }, {
      leftFn: makeWindowWall(hex('#435263'), hex('#1c2e40'), hex('#79d8cf'), 1, 5, 3, true),
      rightFn: makeWindowWall(hex('#313e4d'), hex('#162433'), hex('#63bfb6'), 1, 5, 7, false),
    });
    // Upper tower
    c.isoBox(32, baseY - 19, 22, 11, 52, {
      top: hex('#6a8296'),
      left: hex('#3d5f78'),
      right: hex('#2a4559'),
    }, {
      leftFn: makeWindowWall(hex('#3d5f78'), hex('#1d384d'), hex('#8ae4dc'), 6, 4, 21, false),
      rightFn: makeWindowWall(hex('#2a4559'), hex('#15293a'), hex('#68c4be'), 6, 4, 29, false),
    });
    // Antenna & cooling box
    c.isoBox(32, baseY - 72, 10, 5, 5, {
      top: hex('#8fa4b8'),
      left: hex('#617487'),
      right: hex('#495969'),
    });
    c.line(32, baseY - 78, 32, baseY - 90, hex('#c5d4e3'));
    c.px(32, baseY - 91, hex('#2ec492'));
    c.save('buildings/bldg_tech_tower.png');
  }

  // 3. Rival: NovaCore Labs (Innovador — cantilevered teal glass & white trim)
  {
    const c = new PixelCanvas(64, 108);
    const baseY = 90;
    c.isoBox(32, baseY, 25, 12, 24, {
      top: hex('#d2dbe6'),
      left: hex('#a9b8c7'),
      right: hex('#8394a6'),
    }, {
      leftFn: makeWindowWall(hex('#a9b8c7'), hex('#1e3d4c'), hex('#5de3cc'), 2, 4, 31, true),
      rightFn: makeWindowWall(hex('#8394a6'), hex('#18313d'), hex('#48c9b4'), 2, 4, 37, false),
    });
    c.isoBox(32, baseY - 26, 27, 13, 36, {
      top: hex('#dce5ef'),
      left: hex('#2f787d'),
      right: hex('#20575c'),
    }, {
      leftFn: makeWindowWall(hex('#2f787d'), hex('#184047'), hex('#90f5e6'), 4, 5, 41, false),
      rightFn: makeWindowWall(hex('#20575c'), hex('#123036'), hex('#69d8c9'), 4, 5, 47, false),
    });
    // Solar panels on roof
    c.isoBox(29, baseY - 64, 11, 5, 3, {
      top: hex('#224d73'),
      left: hex('#183754'),
      right: hex('#11283d'),
    });
    c.save('buildings/bldg_rival_innovator.png');
  }

  // 4. Rival: Apex Dynamics (Agresivo — tall charcoal monolith with gold executive crown)
  {
    const c = new PixelCanvas(64, 120);
    const baseY = 102;
    c.isoBox(32, baseY, 26, 13, 66, {
      top: hex('#37414f'),
      left: hex('#2b3340'),
      right: hex('#1e242e'),
    }, {
      leftFn: makeWindowWall(hex('#2b3340'), hex('#161c26'), hex('#e5a93c'), 7, 4, 53, true),
      rightFn: makeWindowWall(hex('#1e242e'), hex('#11161f'), hex('#c98f2b'), 7, 4, 59, false),
    });
    // Executive gold band + penthouse
    c.isoBox(32, baseY - 67, 18, 9, 12, {
      top: hex('#566170'),
      left: hex('#d99b2e'),
      right: hex('#ad781e'),
    });
    c.line(32, baseY - 82, 32, baseY - 96, hex('#e5a93c'));
    c.save('buildings/bldg_rival_aggressive.png');
  }

  // 5. Rival: ByteValue Corp (Económico — wide practical modular concrete block)
  {
    const c = new PixelCanvas(64, 92);
    const baseY = 74;
    c.isoBox(32, baseY, 28, 14, 42, {
      top: hex('#9ea8b3'),
      left: hex('#7b8694'),
      right: hex('#5f6a78'),
    }, {
      leftFn: makeWindowWall(hex('#7b8694'), hex('#293442'), hex('#a8d8f0'), 4, 5, 61, true),
      rightFn: makeWindowWall(hex('#5f6a78'), hex('#1f2833'), hex('#88bddb'), 4, 5, 67, false),
    });
    // Rooftop ventilation boxes
    c.isoBox(25, baseY - 44, 6, 3, 4, { top: hex('#bcc5cf'), left: hex('#8e98a6'), right: hex('#6f7987') });
    c.isoBox(39, baseY - 44, 6, 3, 4, { top: hex('#bcc5cf'), left: hex('#8e98a6'), right: hex('#6f7987') });
    c.save('buildings/bldg_rival_budget.png');
  }

  // 6. Commercial Shop / Café
  {
    const c = new PixelCanvas(64, 80);
    const baseY = 62;
    c.isoBox(32, baseY, 25, 12, 30, {
      top: hex('#6c7685'),
      left: hex('#c7a47c'),
      right: hex('#9e7f5c'),
    }, {
      leftFn: (dx, dy, u, v) => {
        if (v > 0.56 && v < 0.72) {
          // Striped shop awning
          return Math.floor(u * 8) % 2 === 0 ? hex('#d95b43') : hex('#f4ede1');
        }
        if (v >= 0.72) return hex('#f7d288');
        return makeWindowWall(hex('#c7a47c'), hex('#2c3c4f'), hex('#ffe3a3'), 2, 4, 71, false)(dx, dy, u, v);
      },
      rightFn: makeWindowWall(hex('#9e7f5c'), hex('#223040'), hex('#f2ca7e'), 2, 4, 73, false),
    });
    c.isoBox(32, baseY - 31, 14, 7, 4, {
      top: hex('#8792a3'),
      left: hex('#5e6878'),
      right: hex('#48505e'),
    });
    c.save('buildings/bldg_commercial_shop.png');
  }

  // 7. Coworking Center
  {
    const c = new PixelCanvas(64, 96);
    const baseY = 78;
    c.isoBox(32, baseY, 26, 13, 46, {
      top: hex('#647864'),
      left: hex('#c27a57'),
      right: hex('#945a3f'),
    }, {
      leftFn: makeWindowWall(hex('#c27a57'), hex('#26374a'), hex('#ffe29c'), 4, 4, 79, true),
      rightFn: makeWindowWall(hex('#945a3f'), hex('#1d2b3a'), hex('#92e3d0'), 4, 4, 83, false),
    });
    // Green roof garden accents
    c.ellipse(26, baseY - 47, 5, 3, hex('#3b8a55'));
    c.ellipse(38, baseY - 46, 5, 3, hex('#4aa163'));
    c.save('buildings/bldg_coworking.png');
  }

  // 8. Industrial Datacenter
  {
    const c = new PixelCanvas(64, 84);
    const baseY = 66;
    c.isoBox(32, baseY, 28, 14, 32, {
      top: hex('#5a6470'),
      left: hex('#47515e'),
      right: hex('#343c47'),
    }, {
      leftFn: (dx, dy, u, v) => {
        if (v > 0.25 && v < 0.34 && u > 0.15 && u < 0.85) {
          return Math.floor(u * 16) % 2 === 0 ? hex('#2ec492') : hex('#182430');
        }
        if (Math.floor(u * 12) % 2 === 0 && v > 0.42 && v < 0.85) return hex('#3c4552');
        return hex('#47515e');
      },
      rightFn: (dx, dy, u, v) => {
        if (v > 0.55 && u > 0.25 && u < 0.75) return hex('#232933'); // loading bay
        if (Math.floor(u * 10) % 2 === 0 && v < 0.45) return hex('#2c333d');
        return hex('#343c47');
      },
    });
    // 3 industrial cooling stacks
    for (const ox of [22, 32, 42]) {
      c.isoBox(ox, baseY - 34, 4, 2, 7, {
        top: hex('#8e9aa8'),
        left: hex('#6c7785'),
        right: hex('#515a66'),
      });
    }
    c.save('buildings/bldg_datacenter.png');
  }

  // 9. Industrial Warehouse / Hardware Lab
  {
    const c = new PixelCanvas(64, 78);
    const baseY = 60;
    c.isoBox(32, baseY, 27, 13, 26, {
      top: hex('#737c87'),
      left: hex('#8a7d6b'),
      right: hex('#6b6052'),
    }, {
      leftFn: (dx, dy, u, v) => {
        if (v > 0.48 && u > 0.2 && u < 0.8) {
          return Math.floor(v * 20) % 2 === 0 ? hex('#444c57') : hex('#545d6b');
        }
        return hex('#8a7d6b');
      },
      rightFn: makeWindowWall(hex('#6b6052'), hex('#293340'), hex('#f0c878'), 1, 4, 89, false),
    });
    c.isoBox(32, baseY - 27, 18, 9, 5, {
      top: hex('#82a8c2'),
      left: hex('#5e6773'),
      right: hex('#48505c'),
    });
    c.save('buildings/bldg_warehouse.png');
  }

  // 10. Residential Apartment Block
  {
    const c = new PixelCanvas(64, 98);
    const baseY = 80;
    c.isoBox(32, baseY, 24, 12, 50, {
      top: hex('#636b75'),
      left: hex('#b58468'),
      right: hex('#8c634c'),
    }, {
      leftFn: makeWindowWall(hex('#b58468'), hex('#263242'), hex('#ffe4a1'), 5, 3, 97, true),
      rightFn: makeWindowWall(hex('#8c634c'), hex('#1e2836'), hex('#f0cb84'), 5, 3, 101, false),
    });
    // Rooftop water tower
    c.isoBox(36, baseY - 52, 6, 3, 8, {
      top: hex('#8a94a1'),
      left: hex('#6b7582'),
      right: hex('#505863'),
    });
    c.save('buildings/bldg_apartment.png');
  }

  // 11. Residential Townhouse
  {
    const c = new PixelCanvas(64, 80);
    const baseY = 62;
    c.isoBox(32, baseY, 22, 11, 26, {
      top: hex('#8f4c3f'),
      left: hex('#d4c2a5'),
      right: hex('#ad9b7f'),
    }, {
      leftFn: makeWindowWall(hex('#d4c2a5'), hex('#2d3d4f'), hex('#ffe9b0'), 2, 3, 107, true),
      rightFn: makeWindowWall(hex('#ad9b7f'), hex('#233140'), hex('#ebd194'), 2, 3, 113, false),
    });
    // Terracotta pitched upper cap
    c.isoBox(32, baseY - 27, 17, 8, 6, {
      top: hex('#a85949'),
      left: hex('#8c4638'),
      right: hex('#6e352a'),
    });
    c.save('buildings/bldg_townhouse.png');
  }

  // 12. Urban Props: Tree
  {
    const c = new PixelCanvas(40, 56);
    c.ellipse(20, 44, 11, 5, hex('#0c1018', 110));
    c.rect(18, 30, 4, 15, hex('#5e412c'));
    c.rect(20, 30, 2, 15, hex('#462f1f'));
    c.ellipse(20, 24, 12, 10, hex('#245938'));
    c.ellipse(17, 21, 9, 8, hex('#337a4b'));
    c.ellipse(23, 25, 8, 7, hex('#29663e'));
    c.ellipse(18, 17, 7, 5, hex('#4ba162'));
    c.px(16, 15, hex('#70c282'));
    c.px(21, 16, hex('#70c282'));
    c.save('buildings/prop_tree.png');
  }

  // 13. Urban Props: Park Bench + Planter
  {
    const c = new PixelCanvas(40, 36);
    c.ellipse(20, 26, 11, 5, hex('#0c1018', 90));
    c.isoBox(20, 24, 10, 5, 4, {
      top: hex('#9e6f45'),
      left: hex('#7a5331'),
      right: hex('#593b21'),
    });
    c.isoBox(16, 20, 7, 3, 3, {
      top: hex('#b58255'),
      left: hex('#875d39'),
      right: hex('#664528'),
    });
    c.save('buildings/prop_park_bench.png');
  }

  // 14. Urban Props: Digital Billboard
  {
    const c = new PixelCanvas(48, 64);
    c.ellipse(24, 54, 10, 5, hex('#0c1018', 100));
    c.rect(18, 36, 3, 18, hex('#4b5563'));
    c.rect(28, 34, 3, 18, hex('#39414d'));
    c.isoBox(24, 36, 16, 6, 16, {
      top: hex('#3c4654'),
      left: hex('#16212e'),
      right: hex('#252f3d'),
    }, {
      leftFn: (dx, dy, u, v) => {
        if (u > 0.1 && u < 0.9 && v > 0.15 && v < 0.85) {
          if (v < 0.45) return hex('#2ec492');
          if (u > 0.55) return hex('#e5a93c');
          return hex('#24384f');
        }
        return hex('#16212e');
      },
    });
    c.save('buildings/prop_billboard.png');
  }
}

// ============================================================================
// 3. OFFICE FURNITURE (Interactive OfficeScene)
// ============================================================================
function generateFurniture() {
  // Starter Desk + PC Workstation (combined cohesive isometric station)
  {
    const c = new PixelCanvas(64, 58);
    c.ellipse(32, 46, 22, 10, hex('#0b0f17', 100));
    // Legs
    c.rect(16, 35, 3, 10, hex('#2c3440'));
    c.rect(45, 35, 3, 10, hex('#232933'));
    c.rect(31, 41, 3, 10, hex('#232933'));
    // Desk top
    c.isoBox(32, 37, 20, 10, 4, {
      top: hex('#b88c62'),
      left: hex('#916b48'),
      right: hex('#735336'),
    });
    // Drawer pedestal under right side
    c.isoBox(40, 44, 7, 4, 8, {
      top: hex('#566170'),
      left: hex('#434d5c'),
      right: hex('#323a47'),
    });
    // Monitor stand + glowing code display
    c.rect(28, 24, 4, 6, hex('#2a313d'));
    c.isoBox(30, 24, 9, 4, 11, {
      top: hex('#3b4454'),
      left: hex('#182433'),
      right: hex('#28303d'),
    }, {
      leftFn: (dx, dy, u, v) => {
        if (u > 0.12 && u < 0.88 && v > 0.14 && v < 0.84) {
          if (v > 0.25 && v < 0.36 && u < 0.65) return hex('#2ec492');
          if (v > 0.46 && v < 0.56 && u < 0.78) return hex('#e5a93c');
          if (v > 0.65 && v < 0.74 && u < 0.52) return hex('#7cd4ff');
          return hex('#132233');
        }
        return hex('#252f3d');
      },
    });
    // Keyboard
    c.isoBox(23, 33, 6, 3, 1, {
      top: hex('#394252'),
      left: hex('#282f3b'),
      right: hex('#1e242e'),
    });
    // PC Tower
    c.isoBox(41, 30, 5, 3, 9, {
      top: hex('#434d5c'),
      left: hex('#2f3845'),
      right: hex('#222833'),
    });
    c.px(39, 25, hex('#2ec492'));
    c.save('furniture/furn_pc_basic.png');
  }

  // Ergonomic Chair
  {
    const c = new PixelCanvas(36, 44);
    c.ellipse(18, 35, 9, 4, hex('#0b0f17', 95));
    c.rect(17, 27, 2, 8, hex('#4c5666'));
    c.line(12, 34, 24, 34, hex('#37404d'));
    // Seat
    c.isoBox(18, 28, 8, 4, 3, {
      top: hex('#3a4859'),
      left: hex('#2b3645'),
      right: hex('#202833'),
    });
    // Backrest
    c.isoBox(22, 24, 4, 4, 11, {
      top: hex('#4a5b70'),
      left: hex('#334152'),
      right: hex('#242f3d'),
    });
    c.save('furniture/furn_chair.png');
  }

  // Potted Plant
  {
    const c = new PixelCanvas(36, 46);
    c.ellipse(18, 37, 8, 4, hex('#0b0f17', 90));
    c.isoBox(18, 35, 7, 4, 10, {
      top: hex('#5e4635'),
      left: hex('#c47451'),
      right: hex('#99563a'),
    });
    c.ellipse(18, 20, 9, 7, hex('#266942'));
    c.ellipse(14, 18, 6, 5, hex('#378f58'));
    c.ellipse(22, 19, 6, 5, hex('#2f7d4c'));
    c.ellipse(18, 14, 5, 4, hex('#4fb572'));
    c.save('furniture/furn_plant.png');
  }

  // Mini Server Rack / Router
  {
    const c = new PixelCanvas(44, 62);
    c.ellipse(22, 51, 13, 6, hex('#0b0f17', 110));
    c.isoBox(22, 48, 11, 6, 28, {
      top: hex('#434d5c'),
      left: hex('#252c38'),
      right: hex('#1a2029'),
    }, {
      leftFn: (dx, dy, u, v) => {
        if (Math.floor(v * 10) % 2 === 0 && u > 0.15 && u < 0.85) {
          if (u > 0.68 && u < 0.8) return Math.floor(v * 10) === 4 ? hex('#e5a93c') : hex('#2ec492');
          return hex('#171c24');
        }
        return hex('#252c38');
      },
    });
    c.save('furniture/furn_server_rack.png');
  }

  // Coffee Station
  {
    const c = new PixelCanvas(44, 52);
    c.ellipse(22, 42, 13, 6, hex('#0b0f17', 95));
    c.isoBox(22, 40, 12, 6, 14, {
      top: hex('#c7b399'),
      left: hex('#735843'),
      right: hex('#594332'),
    });
    // Espresso machine
    c.isoBox(20, 26, 6, 3, 9, {
      top: hex('#c94d3c'),
      left: hex('#a63b2d'),
      right: hex('#7d2b20'),
    });
    // Mug
    c.rect(28, 23, 3, 4, hex('#f0ebe1'));
    c.save('furniture/furn_coffee.png');
  }

  // Kanban Whiteboard
  {
    const c = new PixelCanvas(52, 58);
    c.ellipse(26, 48, 14, 5, hex('#0b0f17', 85));
    c.rect(15, 36, 2, 12, hex('#586375'));
    c.rect(35, 34, 2, 12, hex('#434c5c'));
    c.isoBox(26, 36, 14, 4, 20, {
      top: hex('#8a96a8'),
      left: hex('#e8edf2'),
      right: hex('#c4cdd9'),
    }, {
      leftFn: (dx, dy, u, v) => {
        if (u > 0.12 && u < 0.35 && v > 0.2 && v < 0.4) return hex('#e5a93c');
        if (u > 0.42 && u < 0.65 && v > 0.25 && v < 0.45) return hex('#2ec492');
        if (u > 0.7 && u < 0.88 && v > 0.2 && v < 0.38) return hex('#5aa9e6');
        if (u > 0.2 && u < 0.5 && v > 0.55 && v < 0.7) return hex('#e07a5f');
        return hex('#e8edf2');
      },
    });
    c.save('furniture/furn_whiteboard.png');
  }

  // Blueprint Empty Slot Marker (for future employee desks)
  {
    const c = new PixelCanvas(64, 36);
    c.isoDiamond(
      32,
      16,
      27,
      13,
      (dx, dy) => {
        const edge = Math.abs(dx) / 27 + Math.abs(dy) / 13;
        if (edge > 0.84 && ((dx + dy + 64) % 6 < 3)) return hex('#2ec492', 220);
        if (Math.abs(dx) <= 4 && dy === 0) return hex('#2ec492', 170);
        if (Math.abs(dy) <= 2 && dx === 0) return hex('#2ec492', 170);
        return hex('#2ec492', 32);
      },
      null
    );
    c.save('furniture/furn_slot_marker.png');
  }
}

// ============================================================================
// 4. CHARACTERS & VEHICLES (Living Pixel-Art World)
// ============================================================================
function buildPerson(relPath, shirtColor, hairColor, pantsColor, skinColor = hex('#e8b896')) {
  const c = new PixelCanvas(20, 32);
  c.ellipse(10, 28, 6, 3, hex('#0b0f17', 110));
  // Legs
  c.rect(7, 21, 2, 7, pantsColor);
  c.rect(11, 21, 2, 7, shade(pantsColor, 0.85));
  // Shoes
  c.rect(6, 27, 3, 2, hex('#1d222b'));
  c.rect(11, 27, 3, 2, hex('#1d222b'));
  // Torso
  c.rect(6, 12, 8, 9, shirtColor);
  c.rect(11, 12, 3, 9, shade(shirtColor, 0.82));
  // Arms
  c.rect(4, 13, 2, 7, shade(shirtColor, 0.92));
  c.rect(14, 13, 2, 7, shade(shirtColor, 0.78));
  c.rect(4, 19, 2, 2, skinColor);
  c.rect(14, 19, 2, 2, shade(skinColor, 0.9));
  // Head
  c.rect(7, 5, 6, 7, skinColor);
  c.rect(11, 6, 2, 5, shade(skinColor, 0.88));
  // Hair
  c.rect(6, 3, 8, 3, hairColor);
  c.rect(6, 5, 2, 3, hairColor);
  // Eyes
  c.px(8, 8, hex('#1a202c'));
  c.px(11, 8, hex('#1a202c'));
  c.save(relPath);
}

function buildVehicle(relPath, bodyColor, dir, isVan = false) {
  const c = new PixelCanvas(36, 28);
  c.ellipse(18, 21, 13, 6, hex('#0b0f17', 120));
  const hw = isVan ? 12 : 11;
  const hh = isVan ? 6 : 5;
  const h = isVan ? 9 : 6;
  const topC = shade(bodyColor, 1.15);
  const leftC = bodyColor;
  const rightC = shade(bodyColor, 0.76);

  // Lower chassis
  c.isoBox(18, 20, hw, hh, h, { top: topC, left: leftC, right: rightC });
  // Cabin
  if (!isVan) {
    c.isoBox(18, 14, 7, 4, 4, {
      top: shade(topC, 1.05),
      left: hex('#7eb8d6'),
      right: hex('#568ba8'),
    });
  } else {
    // Van windshield strip
    c.rect(12, 11, 5, 3, hex('#7eb8d6'));
    c.rect(19, 11, 5, 3, hex('#568ba8'));
  }

  // Headlights & taillights based on isometric travel direction
  const head = hex('#ffe999');
  const tail = hex('#e04f4f');
  if (dir === 'se') {
    c.rect(25, 19, 2, 2, head);
    c.rect(9, 16, 2, 2, tail);
  } else if (dir === 'nw') {
    c.rect(9, 15, 2, 2, head);
    c.rect(25, 19, 2, 2, tail);
  } else if (dir === 'sw') {
    c.rect(10, 20, 2, 2, head);
    c.rect(24, 15, 2, 2, tail);
  } else {
    // ne
    c.rect(24, 15, 2, 2, head);
    c.rect(10, 20, 2, 2, tail);
  }
  c.save(relPath);
}

function generateCharactersAndVehicles() {
  buildPerson('characters/char_founder.png', hex('#2ec492'), hex('#2c2420'), hex('#243040'));
  buildPerson('characters/char_ped_a.png', hex('#d98a36'), hex('#3d2c22'), hex('#2f3947'));
  buildPerson('characters/char_ped_b.png', hex('#4d88c4'), hex('#1d1e24'), hex('#3c3540'));
  buildPerson('characters/char_ped_c.png', hex('#c45b52'), hex('#593b28'), hex('#2a3542'));

  const dirs = ['ne', 'sw', 'nw', 'se'];
  for (const dir of dirs) {
    buildVehicle(`characters/veh_sedan_${dir}.png`, hex('#d99b2e'), dir, false);
    buildVehicle(`characters/veh_teal_${dir}.png`, hex('#37998f'), dir, false);
    buildVehicle(`characters/veh_van_${dir}.png`, hex('#c8d2de'), dir, true);
  }
}

function generateUiIcons() {
  const c = new PixelCanvas(32, 32);
  c.isoBox(16, 26, 12, 6, 15, {
    top: hex('#2ec492'),
    left: hex('#1d8f6b'),
    right: hex('#14664d'),
  });
  c.isoBox(16, 12, 7, 3, 5, {
    top: hex('#f0bc4d'),
    left: hex('#c9962c'),
    right: hex('#9c711c'),
  });
  c.save('ui/favicon.png');
}

// ============================================================================
// Run Generator
// ============================================================================
generateTiles();
generateBuildings();
generateFurniture();
generateCharactersAndVehicles();
generateUiIcons();

console.log('Generated isometric pixel-art PNG assets in public/assets/');
