import { expect, test } from '@playwright/test';
import sharp from 'sharp';

function luminance(rgb) {
  const [red, green, blue] = rgb.map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function measureContrast(visible, background, width, { box, color }) {
  let samples = 0;
  let minimum = Infinity;
  const textLuminance = luminance(color);
  for (let y = Math.ceil(box.top); y < Math.floor(box.bottom); y++) {
    for (let x = Math.ceil(box.left); x < Math.floor(box.right); x++) {
      const offset = (y * width + x) * 3;
      const ink = visible.subarray(offset, offset + 3);
      const backdrop = background.subarray(offset, offset + 3);
      // Sample glyph cores and use the corresponding artwork pixel with the ink suppressed.
      if (!ink.every((channel, i) => Math.abs(channel - color[i]) <= 12)) continue;
      if (!ink.some((channel, i) => Math.abs(channel - backdrop[i]) >= 15)) continue;
      const backdropLuminance = luminance(backdrop);
      const contrast = (Math.max(textLuminance, backdropLuminance) + 0.05)
        / (Math.min(textLuminance, backdropLuminance) + 0.05);
      minimum = Math.min(minimum, contrast);
      samples++;
    }
  }
  return { minimum, samples };
}

test('Responsive CSS Layout lead has sufficient contrast over its rendered artwork', async ({ page }) => {
  const selector = '.interior-lead :is(h1, .interior-deck)';
  for (const width of [390, 720, 721, 767, 768, 820, 900, 1024, 1025, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/topics/responsive-layout/');
    await expect(page.getByRole('heading', { name: 'Responsive CSS Layout', level: 1 })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const leadText = page.locator(selector);
    const text = await leadText.evaluateAll(elements => elements.map(el => {
      const { top, bottom, left, right } = el.getBoundingClientRect();
      const color = getComputedStyle(el).color.match(/\d+/g).map(Number);
      return { box: { top, bottom, left, right }, color };
    }));
    const visible = await sharp(await page.screenshot({ scale: 'css' })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    await leadText.evaluateAll(elements => elements.forEach(el => { el.style.color = 'transparent'; }));
    const background = await sharp(await page.screenshot({ scale: 'css' })).removeAlpha().raw().toBuffer();
    expect(visible.info.width).toBe(width);

    for (const [index, name, threshold] of [[0, 'title', 3], [1, 'deck', 4.5]]) {
      const { minimum, samples } = measureContrast(visible.data, background, width, text[index]);
      expect(samples, `Rendered ${name} glyphs at ${width}px`).toBeGreaterThan(100);
      expect(minimum, `${name} contrast at ${width}px`).toBeGreaterThanOrEqual(threshold);
    }
  }
});
