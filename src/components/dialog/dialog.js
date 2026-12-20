/*
  Opens and closes .ui-dialog.

  data-js="dialog-open" data-dialog="<id>"   opens the dialog with that id
  data-js="dialog-close"                     closes the dialog it is in; the
                                             button's value becomes returnValue

  The browser handles Escape, focus and <form method="dialog">.

  Listens on the document, so it also works for HTML that is added later.
  Load it once: <script defer src="…/dialog.js"> or import "…/dialog.js".
*/
if (typeof document !== 'undefined') {
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const trigger = event.target.closest('[data-js="dialog-open"], [data-js="dialog-close"]');
    if (!trigger) return;

    if (trigger.dataset.js === 'dialog-close') {
      trigger.closest('dialog')?.close(trigger.value);
      return;
    }

    const dialog = document.getElementById(trigger.dataset.dialog);
    if (!(dialog instanceof HTMLDialogElement)) {
      console.warn(`No dialog with id "${trigger.dataset.dialog}"`, trigger);
      return;
    }
    if (!dialog.open) dialog.showModal();
  });
}
