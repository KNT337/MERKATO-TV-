import QRCode from 'qrcode';
import { Language, Product } from '../types';
import { formatETB } from './format';

export async function generateQrDataUrl(url: string, width = 420): Promise<string> {
  return QRCode.toDataURL(url, {
    width,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#172D45',
      light: '#FFFFFF',
    },
  });
}

export async function generateQrSvgString(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: 'svg',
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#172D45',
      light: '#FFFFFF',
    },
  });
}

function triggerDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadQrPng(url: string, slug: string, size = 1024) {
  const dataUrl = await generateQrDataUrl(url, size);
  triggerDownload(dataUrl, `${slug}-qr-${size}px.png`);
}

export async function downloadQrSvg(url: string, slug: string) {
  const svg = await generateQrSvgString(url);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  triggerDownload(objectUrl, `${slug}-qr.svg`);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const words = text.split(' ');
  let line = '';
  let linesDrawn = 0;
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      linesDrawn++;
      if (linesDrawn >= maxLines) return currentY + lineHeight;
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export async function exportBroadcastQrGraphicPng(options: {
  product: Product;
  url: string;
  logoDataUrl?: string;
  lang: Language;
}) {
  const { product, url, logoDataUrl, lang } = options;
  const width = 1280;
  const height = 720;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean White Broadcast Card Canvas
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Brand Orange Top Header Strip
  ctx.fillStyle = '#F7941D';
  ctx.fillRect(0, 0, width, 112);

  // Outer Frame Border
  ctx.strokeStyle = '#E8EBF0';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  // Header Brand Text or Custom Logo
  if (logoDataUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(220 / img.width, 72 / img.height);
        ctx.drawImage(img, 48, 20, img.width * ratio, img.height * ratio);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = logoDataUrl;
    });
  } else {
    ctx.fillStyle = '#172D45';
    ctx.beginPath();
    ctx.roundRect(48, 22, 68, 68, 12);
    ctx.fill();

    ctx.fillStyle = '#F7941D';
    ctx.beginPath();
    ctx.moveTo(72, 42);
    ctx.lineTo(98, 56);
    ctx.lineTo(72, 70);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "Plus Jakarta Sans", "Noto Sans Ethiopic", sans-serif';
  ctx.fillText('መርካቶ ቲቪ ገበያ  |  MERKATO TV SHOPPING', logoDataUrl ? 290 : 136, 68);

  // Right side TV Broadcast Tag in header
  ctx.fillStyle = '#172D45';
  ctx.beginPath();
  ctx.roundRect(width - 330, 30, 282, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SCAN TO ORDER ON TV', width - 308, 64);

  // Left Column: QR Code Panel
  const qrSize = 420;
  const qrDataUrl = await generateQrDataUrl(url, qrSize);
  const qrBoxX = 56;
  const qrBoxY = 152;

  ctx.fillStyle = '#F7F8FA';
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, 476, 512, 16);
  ctx.fill();
  ctx.strokeStyle = '#F7941D';
  ctx.lineWidth = 4;
  ctx.stroke();

  await new Promise<void>((resolve) => {
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.drawImage(qrImg, qrBoxX + 28, qrBoxY + 24, qrSize, qrSize);
      resolve();
    };
    qrImg.src = qrDataUrl;
  });

  ctx.fillStyle = '#172D45';
  ctx.font = '700 26px "Plus Jakarta Sans", "Noto Sans Ethiopic", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    lang === 'am' ? 'ለማዘዝ ስካን ያድርጉ  ·  SCAN TO ORDER' : 'SCAN THIS CODE TO ORDER',
    qrBoxX + 238,
    qrBoxY + 482
  );
  ctx.textAlign = 'left';

  // Right Column: Product Info + Price
  const rightX = 580;
  ctx.fillStyle = '#E87500';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`SKU: ${product.sku}  ·  ${product.brand}`, rightX, 200);

  ctx.fillStyle = '#172D45';
  ctx.font = '700 44px "Plus Jakarta Sans", "Noto Sans Ethiopic", sans-serif';
  const afterTitleY = wrapText(ctx, product.name_en, rightX, 260, 640, 54, 2);

  if (product.name_am) {
    ctx.fillStyle = '#4B5563';
    ctx.font = '600 30px "Noto Sans Ethiopic", sans-serif';
    wrapText(ctx, product.name_am, rightX, afterTitleY + 12, 640, 40, 2);
  }

  // Price Box
  ctx.fillStyle = '#F7941D';
  ctx.beginPath();
  ctx.roundRect(rightX, 460, 440, 108, 12);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(formatETB(product.price_etb), rightX + 28, 532);

  if (product.original_price_etb && product.original_price_etb > product.price_etb) {
    ctx.fillStyle = '#6B7280';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Was ${formatETB(product.original_price_etb)}`, rightX + 464, 526);
  }

  // Footer URL line
  ctx.fillStyle = '#6B7280';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(url.replace('?qr=1', ''), rightX, 628);

  const outUrl = canvas.toDataURL('image/png');
  triggerDownload(outUrl, `${product.slug}-tv-broadcast-qr.png`);
}

function printHtmlViaIframe(html: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 1500);
  }, 300);
}

export function printSingleQr(product: Product, qrDataUrl: string, url: string) {
  printHtmlViaIframe(`
    <!doctype html>
    <html>
      <head>
        <title>Print QR - ${product.name_en}</title>
        <style>
          body { font-family: system-ui, sans-serif; padding: 32px; text-align: center; color: #172D45; }
          .card { border: 3px solid #F7941D; border-radius: 16px; padding: 32px; max-width: 440px; margin: 0 auto; }
          .brand { color: #F7941D; font-weight: 800; font-size: 20px; margin-bottom: 12px; }
          .qr { width: 300px; height: 300px; margin: 12px auto; }
          .cta { background: #172D45; color: #fff; padding: 10px 18px; border-radius: 8px; font-weight: 700; display: inline-block; margin: 12px 0; }
          .price { font-size: 28px; font-weight: 800; color: #E87500; margin-top: 8px; }
          .meta { font-size: 12px; color: #6B7280; word-break: break-all; margin-top: 10px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="brand">መርካቶ ቲቪ ገበያ | MERKATO TV SHOPPING</div>
          <img class="qr" src="${qrDataUrl}" alt="QR Code" />
          <div class="cta">SCAN TO ORDER</div>
          <h2>${product.name_en}</h2>
          <p>${product.name_am}</p>
          <div class="price">${formatETB(product.price_etb)}</div>
          <div class="meta">SKU: ${product.sku}<br/>${url}</div>
        </div>
      </body>
    </html>
  `);
}

export async function printBulkQrSheet(products: Product[], getUrl: (slug: string) => string) {
  const entries = await Promise.all(
    products.map(async (p) => ({
      product: p,
      url: getUrl(p.slug),
      qr: await generateQrDataUrl(getUrl(p.slug), 280),
    }))
  );
  const cardsHtml = entries
    .map(
      ({ product, url, qr }) => `
      <div class="card">
        <div class="brand">MERKATO TV SHOPPING</div>
        <img src="${qr}" alt="${product.name_en}" />
        <div class="cta">SCAN TO ORDER</div>
        <div class="name">${product.name_en}</div>
        <div class="price">${formatETB(product.price_etb)}</div>
        <div class="sku">${product.sku}</div>
        <div class="url">${url}</div>
      </div>`
    )
    .join('');

  printHtmlViaIframe(`
    <!doctype html>
    <html>
      <head>
        <title>Merkato TV Bulk Product QR Sheet</title>
        <style>
          body { font-family: system-ui, sans-serif; padding: 20px; color: #172D45; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
          .card { border: 2px solid #F7941D; border-radius: 12px; padding: 14px; text-align: center; break-inside: avoid; }
          .brand { font-size: 11px; font-weight: 800; color: #E87500; letter-spacing: 0.04em; }
          img { width: 170px; height: 170px; margin: 8px auto; display: block; }
          .cta { font-size: 11px; font-weight: 800; background: #172D45; color: #fff; padding: 4px 10px; border-radius: 6px; display: inline-block; }
          .name { font-size: 13px; font-weight: 700; margin-top: 8px; }
          .price { font-size: 15px; font-weight: 800; color: #E87500; margin-top: 4px; }
          .sku { font-size: 11px; color: #6B7280; margin-top: 4px; }
          .url { font-size: 9px; color: #6B7280; word-break: break-all; margin-top: 4px; }
        </style>
      </head>
      <body>
        <div style="margin-bottom: 14px; font-weight: 700;">Merkato TV Shopping — Product QR Catalog (${entries.length} items)</div>
        <div class="grid">${cardsHtml}</div>
      </body>
    </html>
  `);
}
