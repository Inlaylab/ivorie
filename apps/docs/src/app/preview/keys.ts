/** Sent up by a preview frame: a key pressed in it, for the page's single-key shortcuts. */
export interface KeyMessage {
  type: 'ivorie-preview-key';
  key: string;
}

/**
 * The single-key shortcut a keydown asks for, in lower case: none while typing, with a modifier,
 * or inside a dialog, listbox or menu, which use the keys themselves.
 */
export function shortcutKey(e: KeyboardEvent): string | undefined {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return undefined;
  const target = e.target as HTMLElement | null;
  if (target?.closest?.('input:not([type="radio"]), textarea, select, [contenteditable], [role="dialog"], [role="listbox"], [role="menu"]')) return undefined;
  const key = e.key.toLowerCase();
  return key.length === 1 || key === 'escape' ? key : undefined;
}
