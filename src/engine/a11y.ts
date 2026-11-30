const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function getVisibleFocusable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0,
  );
}

/**
 * Trap `Tab` / `Shift+Tab` keyboard focus within an open modal dialog.
 */
export function handleFocusTrap(container: HTMLElement, event: KeyboardEvent): void {
  if (event.key !== 'Tab') return;
  const focusables = getVisibleFocusable(container);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey) {
    if (document.activeElement === first || !container.contains(document.activeElement)) {
      event.preventDefault();
      last.focus();
    }
  } else if (document.activeElement === last || !container.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Inject a visually-hidden "Skip to main content" link pointing to `<main>`.
 */
export function ensureSkipLink(): void {
  if (typeof document === 'undefined' || !document.body) return;
  const main = document.querySelector('main');
  if (!main) return;
  if (!main.id) main.id = 'main-content';
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  if (!document.getElementById('hdht-skip-link')) {
    const skip = document.createElement('a');
    skip.id = 'hdht-skip-link';
    skip.href = `#${main.id}`;
    skip.className = 'hdht-skip-link';
    skip.textContent = 'Skip to main content';
    document.body.insertBefore(skip, document.body.firstChild);
  }
}
