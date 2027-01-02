// The same HTML and CSS feed the live specimens and both source panels.
// Defaults show the edge cases even when the reader has JavaScript disabled.
export const logicalPropertiesDemos = {
  'logical-notice': {
    title: 'Which edge belongs to the sentence?',
    html: `<div class="notices">
  <div>
    <code>border-left</code>
    <p class="notice physical" lang="LABlang" dir="LABdir">
      LABsentence
    </p>
  </div>
  <div>
    <code>border-inline-start</code>
    <p class="notice logical" lang="LABlang" dir="LABdir">
      LABsentence
    </p>
  </div>
</div>`,
    css: `.notices {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1.5rem;
  padding: 1rem;
  overflow-wrap: anywhere;
}
.notice {
  margin: 0.75rem 0 0;
  font-size: 1.25rem;
  line-height: 1.65;
  text-align: start;
}
.physical {
  border-left: 0.375rem solid;
  padding-left: 1rem;
}
.logical {
  border-inline-start: 0.375rem solid;
  padding-inline-start: 1rem;
}`,
    controls: [{ key: 'notice', label: 'Notice language', values: [
      { label: 'Arabic (RTL)', lang: 'ar', dir: 'rtl', sentence: 'تبدأ الفقرة الثانية في التاسعة.' },
      { label: 'English (LTR)', lang: 'en', dir: 'ltr', sentence: 'The second set starts at nine.' },
    ] }],
    code: 'both',
    caption: 'The physical border stays on the left. The logical border follows the beginning of the line, on the right in Arabic and on the left in English.',
  },
  'logical-axes': {
    title: 'Follow the solid and dashed edges',
    html: `<div class="stage">
  <p class="program" lang="LABlang" dir="LABdir">
    LABtitle<br>LABshow
  </p>
</div>`,
    css: `.stage {
  display: grid;
  justify-items: center;
  padding: 1rem;
}
.program {
  writing-mode: LABmode;
  margin: 0;
  padding: 0.875rem;
  border-inline-start: 0.375rem solid;
  border-block-start: 0.25rem dashed;
  font-size: 1.125rem;
  line-height: 1.8;
  text-align: start;
  overflow-wrap: anywhere;
}`,
    controls: [{ key: 'sample', label: 'Writing sample', values: [
      { label: 'Japanese · horizontal-tb', lang: 'ja', dir: 'ltr', mode: 'horizontal-tb', title: '今夜のジャズ', show: 'ピアノとベース' },
      { label: 'Japanese · vertical-rl', lang: 'ja', dir: 'ltr', mode: 'vertical-rl', title: '今夜のジャズ', show: 'ピアノとベース' },
      { label: 'Japanese · vertical-lr', lang: 'ja', dir: 'ltr', mode: 'vertical-lr', title: '今夜のジャズ', show: 'ピアノとベース' },
      { label: 'Arabic · horizontal-tb', lang: 'ar', dir: 'rtl', mode: 'horizontal-tb', title: 'جاز الليلة', show: 'بيانو وكونترباص' },
    ] }],
    code: 'both',
    caption: 'The program says “Jazz tonight” and “Piano and bass.” Solid marks the start of each line. Dashed marks the side where the first line sits. The Japanese vertical-lr setting is a layout comparison.',
  },
  'logical-credit': {
    title: 'Who owns the space?',
    html: `<div class="credit" dir="ltr">
  <span>Piano</span>
  <bdi dir="auto" lang="LABlang">LABname</bdi>
</div>`,
    css: `.credit {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  padding: 1rem;
  overflow-wrap: anywhere;LABgap
}
.credit > * {
  padding: 0.25rem;
  border: 1px solid;
}LABmargin`,
    controls: [
      { key: 'performer', label: 'Pianist', values: [
        { label: 'Layla (Arabic)', lang: 'ar', name: 'ليلى' },
        { label: 'Maya (English)', lang: 'en', name: 'Maya' },
      ] },
      { key: 'spacing', label: 'Space supplied by', values: [
        { label: 'Margin on the name', gap: '', margin: '\n.credit bdi {\n  margin-inline-start: 1rem;\n}' },
        { label: 'Gap on the row', gap: '\n  gap: 1rem;', margin: '' },
      ] },
    ],
    code: 'both',
    caption: 'The row stays left to right. A start margin sits on the right of the Arabic name. A flex gap separates the two boxes with either name.',
  },
  'logical-margins': {
    title: 'Where did the second margin come from?',
    html: `<div class="frame" dir="LABdir" lang="LABlang">
  <div class="set-list">LABtext</div>
</div>`,
    css: `.frame {
  border: 1px dashed;
}
.set-list {
  border: 2px solid;
  padding: 0.625rem;
  overflow-wrap: anywhere;LABlegacy
  margin-inline-start: 2rem;
}`,
    controls: [
      { key: 'direction', label: 'Direction', values: [
        { label: 'Right to left', lang: 'ar', dir: 'rtl', text: 'برنامج الحفل' },
        { label: 'Left to right', lang: 'en', dir: 'ltr', text: 'Show program' },
      ] },
      { key: 'rules', label: 'Declarations', values: [
        { label: 'Both margins', legacy: '\n  margin-left: 1rem;' },
        { label: 'Logical margin only', legacy: '' },
      ] },
    ],
    code: 'both',
    caption: 'Look between the dashed frame and the solid box. In RTL, removing margin-left clears the extra space on the left. In LTR, both settings give the same result.',
  },
};
