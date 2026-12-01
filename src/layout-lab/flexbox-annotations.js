// Geometry comes from layout after the browser resolves flexing and margins.
const px = value => Number(value.toFixed(1));
export const inspections = {
  pair(sample, measured, parts) {
    const bars = sample.querySelectorAll('.item-a, .item-b');
    if (bars.length) {
      const gap = parseFloat(getComputedStyle(bars[0].parentElement).columnGap);
      parts.push(`${px(measured-gap)} px for items + ${gap} px gap`);
      return Array.from(bars, bar => {
        const actual = bar.getBoundingClientRect().width;
        const basis = parseFloat(getComputedStyle(bar).flexBasis);
        const delta = px(actual-basis);
        parts.push(`${bar.textContent}: ${basis} → ${px(actual)} px (${delta>=0?'+':''}${delta})`);
        bar.style.setProperty('--basis-marker',Math.min(basis,actual)+'px');
        return `Item ${bar.textContent} is ${px(actual)} CSS pixels wide.`;
      }).join(' ');
    }
  },
  footerSpace(sample) {
    for (const footer of sample.querySelectorAll('.card-actions')) {
      const preceding = footer.previousElementSibling.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(footer.parentElement).rowGap);
      const spare = footer.getBoundingClientRect().top - preceding.bottom - gap;
      footer.style.setProperty('--margin-guide',Math.max(0,spare)+'px');
    }
  },
  inlineSpace(sample) {
    const last = sample.querySelector('.last-item, .site-header .account');
    if (last) {
      const parentStyle = getComputedStyle(last.parentElement);
      const previous = last.previousElementSibling.getBoundingClientRect();
      const box = last.getBoundingClientRect();
      const sameLine = box.top < previous.bottom && previous.top < box.bottom;
      const distance = parentStyle.direction === 'rtl' ? previous.left - box.right : box.left - previous.right;
      const spare = sameLine ? distance - parseFloat(parentStyle.columnGap) : 0;
      last.style.setProperty('--inline-guide',Math.max(0,spare)+'px');
    }
  },
};
