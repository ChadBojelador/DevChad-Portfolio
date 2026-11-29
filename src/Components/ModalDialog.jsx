import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const MODAL_OPEN_CLASS = 'has-open-modal';
const IFRAME_ESCAPE_MESSAGE = 'portfolio:escape';

let openModalCount = 0;

/**
 * A native modal <dialog>, rendered into document.body so no page stacking
 * context can sit above it. showModal() moves focus into the dialog, makes the
 * rest of the page inert and closes on Escape. On close, focus goes back to
 * whatever was focused when the dialog opened, and the page behind stops
 * scrolling while any modal is open.
 */
function ModalDialog({ className = '', onClose, children, ...dialogProps }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const pointerStartedOnBackdropRef = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const returnFocusTo = document.activeElement;

    if (!dialog.open) dialog.showModal();
    openModalCount += 1;
    document.documentElement.classList.add(MODAL_OPEN_CLASS);

    return () => {
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) document.documentElement.classList.remove(MODAL_OPEN_CLASS);
      if (dialog.open) dialog.close();
      if (returnFocusTo instanceof HTMLElement && returnFocusTo.isConnected) {
        returnFocusTo.focus({ preventScroll: true });
      }
    };
  }, []);

  // Key presses inside an iframe never reach this document, so embedded pages
  // forward Escape with postMessage. Only frames inside this dialog count.
  useEffect(() => {
    const closeOnFrameEscape = (event) => {
      if (event.data?.type !== IFRAME_ESCAPE_MESSAGE) return;
      const frames = dialogRef.current?.querySelectorAll('iframe') ?? [];
      const isFromOwnFrame = Array.from(frames).some((frame) => frame.contentWindow === event.source);
      if (isFromOwnFrame) onCloseRef.current();
    };
    window.addEventListener('message', closeOnFrameEscape);
    return () => window.removeEventListener('message', closeOnFrameEscape);
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`modal-dialog ${className}`.trim()}
      onCancel={(event) => {
        // Let React state own open/closed instead of the browser closing it.
        event.preventDefault();
        onCloseRef.current();
      }}
      onMouseDown={(event) => {
        pointerStartedOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pointerStartedOnBackdropRef.current && event.target === event.currentTarget) onCloseRef.current();
        pointerStartedOnBackdropRef.current = false;
      }}
      {...dialogProps}
    >
      {children}
    </dialog>,
    document.body,
  );
}

export default ModalDialog;
