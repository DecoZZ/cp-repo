const COLORS = {
  cream: "#F6F1E7",
  strawberry: "#F4C7C3",
  matcha: "#CFE3D6",
  caramel: "#E6C9A8",
  text: "#4A4A4A",
  textMuted: "#8A8580",
  border: "#D8D2C8",
};

const CELL_BG = [COLORS.strawberry, COLORS.matcha, COLORS.caramel];

function truncate(text, maxLen) {
  if (!text) return "";
  return text.length > maxLen ? text.slice(0, maxLen) + "…" : text;
}

function pickCanvasSize(count) {
  return count > 4 ? { w: 1080, h: 1920 } : { w: 1080, h: 1080 };
}

function wrapText(ctx, text, maxWidth) {
  const chars = text.split("");
  const lines = [];
  let line = "";

  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCell(ctx, cell, x, y, w, h, colorIndex) {
  const pad = 12;
  const bg = CELL_BG[colorIndex % 3];

  ctx.save();
  drawRoundedRect(ctx, x + 4, y + 4, w - 8, h - 8, 16);
  ctx.fillStyle = bg + "55";
  ctx.fill();
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  const cx = x + w / 2;
  let cy = y + h / 2 - 20;

  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.text;

  if (cell) {
    ctx.font = "bold 36px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
    const pair = `${cell.nameA} × ${cell.nameB}`;
    ctx.fillText(pair, cx, cy);

    if (cell.preferSide) {
      ctx.font = "24px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
      ctx.fillStyle = COLORS.textMuted;
      ctx.fillText(truncate(cell.preferSide, 14), cx, cy + 36);
    }

    if (cell.comment) {
      ctx.font = "22px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
      ctx.fillStyle = COLORS.text;
      const lines = wrapText(ctx, truncate(cell.comment, 40), w - pad * 4);
      lines.slice(0, 2).forEach((line, i) => {
        ctx.fillText(line, cx, cy + 72 + i * 28);
      });
    }
  }

  ctx.restore();
}

function generateShareImage(cps, ipName) {
  const count = Math.min(cps.length, 9);
  const { w, h } = pickCanvasSize(count);
  const canvas = document.getElementById("export-canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = COLORS.cream;
  ctx.fillRect(0, 0, w, h);

  const headerH = 120;
  ctx.fillStyle = COLORS.text;
  ctx.font = "bold 42px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(ipName || "CP Repo", w / 2, 70);

  ctx.font = "24px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  ctx.fillStyle = COLORS.textMuted;
  ctx.fillText("CP 分享", w / 2, 105);

  const gridTop = headerH + 20;
  const gridH = h - gridTop - 40;
  const cols = 3;
  const rows = 3;
  const cellW = w / cols;
  const cellH = gridH / rows;

  const slots = Array.from({ length: 9 }, (_, i) => cps[i] || null);

  slots.forEach((cell, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    drawCell(ctx, cell, col * cellW, gridTop + row * cellH, cellW, cellH, i);
  });

  return canvas.toDataURL("image/png");
}

function downloadShareImage(cps, ipName) {
  const dataUrl = generateShareImage(cps, ipName);
  const link = document.createElement("a");
  link.download = `${ipName || "cp"}-share.png`;
  link.href = dataUrl;
  link.click();
}

export { generateShareImage, downloadShareImage };
