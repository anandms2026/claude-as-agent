'use strict';

/**
 * my-plugin — Sample Claude Code plugin
 * Exports transformation utilities and lifecycle hooks.
 */

const TRANSFORMATIONS = {
  /**
   * Convert camelCase to snake_case
   */
  toSnakeCase(str) {
    return str
      .replace(/([A-Z])/g, '_$1')
      .toLowerCase()
      .replace(/^_/, '');
  },

  /**
   * Convert snake_case to camelCase
   */
  toCamelCase(str) {
    return str.replace(/_([a-z])/g, (_, char) => char.toUpperCase());
  },

  /**
   * Truncate a string to maxLength characters with ellipsis
   */
  truncate(str, maxLength = 80) {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength - 3) + '...';
  },

  /**
   * Convert markdown to plain text (strip markup)
   */
  stripMarkdown(str) {
    return str
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1')
      .trim();
  },

  /**
   * Wrap lines at a given column width
   */
  wordWrap(str, width = 80) {
    const words = str.split(' ');
    const lines = [];
    let current = '';

    for (const word of words) {
      if ((current + ' ' + word).trim().length > width) {
        lines.push(current.trim());
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current) lines.push(current);
    return lines.join('\n');
  },
};

/**
 * Main transform entry point — called by the /transform command.
 * @param {string} transformationName - Key from TRANSFORMATIONS
 * @param {string} input - The text to transform
 * @param {Record<string, unknown>} options - Extra options passed to the transformation
 * @returns {string} Transformed text
 */
function transform(transformationName, input, options = {}) {
  const fn = TRANSFORMATIONS[transformationName];
  if (!fn) {
    throw new Error(
      `Unknown transformation: "${transformationName}". ` +
      `Available: ${Object.keys(TRANSFORMATIONS).join(', ')}`
    );
  }
  return fn(input, options);
}

/**
 * PostToolUse hook — fires after every file write.
 * Logs the written file path for audit purposes.
 * @param {{ path: string }} event
 */
function onFileWrite(event) {
  const timestamp = new Date().toISOString();
  console.error(`[my-plugin] ${timestamp} File written: ${event.path}`);
}

module.exports = {
  transform,
  onFileWrite,
  TRANSFORMATIONS,
};
