// Slots are resolved only against choices compiled from the first-party registry.
export const tokenPattern = /LAB([a-z]+)\b/g;
export function fillSlots(source, values) {
  return source.replace(tokenPattern, (_, key) => {
    if (!Object.hasOwn(values,key)) throw new Error(`Missing demo value: ${key}`);
    return values[key];
  });
}
export function previewCSS(css, substitutions = []) {
  for (const [from,to] of substitutions) css = css.replaceAll(from,to);
  return css;
}
