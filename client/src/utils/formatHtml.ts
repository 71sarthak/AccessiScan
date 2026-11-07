export function formatHtml(html: string | undefined | null): string {
  if (!html) return '';

  const tab = '  ';
  let result = '';
  let indent = '';

  // Clean up existing whitespace between tags
  let cleanHtml = html.replace(/>\s+</g, '><').trim();

  // Split by tag boundaries
  const elements = cleanHtml.split(/(?=<)|(?<=>)/);

  for (let i = 0; i < elements.length; i++) {
    let element = elements[i].trim();
    if (!element) continue;

    if (element.match(/^<\//)) {
      // Closing tag
      if (indent.length >= tab.length) {
        indent = indent.substring(tab.length);
      }
      // If the previous element was text, don't indent the closing tag on a new line
      if (i > 0 && !elements[i-1].match(/>$/)) {
        result = result.trimEnd() + element + '\n';
      } else {
        result += indent + element + '\n';
      }
    } else if (element.match(/^<[^!/?][^>]*>$/)) {
      // Opening tag
      result += indent + element + '\n';
      // Increase indent if it's not a self-closing tag
      if (!element.match(/\/>$/) && !element.match(/<(img|input|br|hr|meta|link|area|base|col|command|embed|keygen|param|source|track|wbr)(?:.*)?>/i)) {
        indent += tab;
      }
    } else if (element.match(/^<!--/)) {
      // Comment
      result += indent + element + '\n';
    } else {
      // Text node
      result += indent + element + '\n';
    }
  }

  return result.trim();
}
