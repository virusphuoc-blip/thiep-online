const NO_ANIM =
  "*,*::before,*::after{animation:none!important;transition:none!important}" +
  ".tc-flip-digits{perspective:none!important}.tc-flip-digit{transform:none!important}";

async function waitImages(el: HTMLElement) {
  await Promise.all(
    Array.from(el.querySelectorAll("img")).map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>(
            (r) => ((img.onload = () => r()), (img.onerror = () => r())),
          ),
    ),
  );
}

/** Chụp phần tử thành canvas độ phân giải cao (html2canvas, chạy hoàn toàn phía trình duyệt). */
export async function captureElement(
  el: HTMLElement,
  targetWidth = 1440,
): Promise<HTMLCanvasElement> {
  const { default: html2canvas } = await import("html2canvas");
  await document.fonts?.ready;
  await waitImages(el);
  const scale = Math.max(2, targetWidth / Math.max(1, el.offsetWidth));
  // Tailwind preflight đặt img{display:block} làm html2canvas đo sai baseline chữ (chữ bị lệch xuống).
  const fix = document.createElement("style");
  fix.textContent =
    "body > div:not(#root) > img{display:inline!important;vertical-align:baseline!important}";
  document.head.appendChild(fix);
  try {
    return await html2canvas(el, {
      scale,
      useCORS: true,
      logging: false,
      backgroundColor: getComputedStyle(el).backgroundColor || "#ffffff",
      onclone: (doc) => {
        const s = doc.createElement("style");
        s.textContent = NO_ANIM;
        doc.head.appendChild(s);
      },
    });
  } finally {
    fix.remove();
  }
}

function save(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function downloadPng(el: HTMLElement, filename: string) {
  const c = await captureElement(el);
  save(c.toDataURL("image/png"), filename);
}

/** PDF khổ A5 dọc để in, ảnh thiệp căn giữa, nền theo màu mẫu. */
export async function downloadPdf(el: HTMLElement, filename: string) {
  const [c, { jsPDF }] = await Promise.all([
    captureElement(el),
    import("jspdf"),
  ]);
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a5" });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const ratio = Math.min(W / c.width, H / c.height);
  const w = c.width * ratio;
  const h = c.height * ratio;
  const bg = getComputedStyle(el).backgroundColor;
  const m = bg.match(/\d+/g);
  if (m) {
    pdf.setFillColor(Number(m[0]), Number(m[1]), Number(m[2]));
    pdf.rect(0, 0, W, H, "F");
  }
  pdf.addImage(
    c.toDataURL("image/jpeg", 0.95),
    "JPEG",
    (W - w) / 2,
    (H - h) / 2,
    w,
    h,
  );
  const url = URL.createObjectURL(pdf.output("blob"));
  save(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
