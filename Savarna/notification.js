/* ==========================================================================
   Savarna Jewels — Notification System
   Toast notifications & confirmation dialog
   
   Usage:
     SavarnaNotification.showToast('Message', 'success', 4000);
     SavarnaNotification.showConfirm({ title, message, ... }).then(...);
     SavarnaNotification.dismissAll();
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function createElement(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'className') {
          el.className = attrs[k];
        } else if (k === 'innerHTML') {
          el.innerHTML = attrs[k];
        } else if (k === 'textContent') {
          el.textContent = attrs[k];
        } else if (k === 'style' && typeof attrs[k] === 'object') {
          Object.keys(attrs[k]).forEach(function (s) { el.style[s] = attrs[k][s]; });
        } else {
          el.setAttribute(k, attrs[k]);
        }
      });
    }
    return el;
  }

  /* ------------------------------------------------------------------------
     Icons (inline SVG strings)
     ------------------------------------------------------------------------ */
  var ICONS = {
    success: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    error: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    warning: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
  };

  var QUESTION_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  var DANGER_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  var toastContainer = null;
  var activeToasts = [];
  var activeDialog = null;
  var previouslyFocused = null;

  /* ------------------------------------------------------------------------
     Ensure toast container exists
     ------------------------------------------------------------------------ */
  function getToastContainer() {
    if (!toastContainer) {
      toastContainer = document.querySelector('.sav-toast-container');
      if (!toastContainer) {
        toastContainer = createElement('div', { className: 'sav-toast-container', 'aria-live': 'polite', role: 'status' });
        document.body.appendChild(toastContainer);
      }
    }
    return toastContainer;
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  function showToast(message, type, duration) {
    if (!message) return;
    type = type || 'info';
    duration = typeof duration === 'number' ? duration : 4000;

    var container = getToastContainer();

    // Build toast element
    var iconEl = createElement('span', {
      className: 'sav-toast__icon',
      innerHTML: ICONS[type] || ICONS.info,
      'aria-hidden': 'true'
    });

    var msgEl = createElement('p', {
      className: 'sav-toast__message',
      textContent: message
    });

    var contentEl = createElement('div', {
      className: 'sav-toast__content'
    });
    contentEl.appendChild(msgEl);

    var closeBtn = createElement('button', {
      className: 'sav-toast__close',
      innerHTML: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
      'aria-label': 'Dismiss notification'
    });

    var progressBar = createElement('div', {
      className: 'sav-toast__progress'
    });
    progressBar.style.setProperty('--duration', duration + 'ms');

    var toast = createElement('div', {
      className: 'sav-toast sav-toast--' + type
    });
    toast.appendChild(iconEl);
    toast.appendChild(contentEl);
    toast.appendChild(closeBtn);
    toast.appendChild(progressBar);

    // Store reference for dismissAll
    var data = { el: toast, timer: null, removing: false };
    activeToasts.push(data);

    // Close button handler
    closeBtn.addEventListener('click', function () {
      dismissToast(data);
    });

    // Auto-dismiss
    data.timer = setTimeout(function () {
      dismissToast(data);
    }, duration);

    // Insert into DOM (stack newest at bottom)
    container.appendChild(toast);

    // Force reflow animation
    toast.offsetHeight;

    return data;
  }

  function dismissToast(data) {
    if (data.removing) return;
    data.removing = true;

    clearTimeout(data.timer);

    data.el.classList.add('sav-toast--removing');

    // Remove from DOM after animation
    var el = data.el;
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      var idx = activeToasts.indexOf(data);
      if (idx !== -1) activeToasts.splice(idx, 1);
    }, 300);
  }

  /* ------------------------------------------------------------------------
     Confirmation Dialog
     ------------------------------------------------------------------------ */
  function showConfirm(opts) {
    opts = opts || {};
    var title = opts.title || 'Confirm';
    var message = opts.message || 'Are you sure?';
    var confirmText = opts.confirmText || 'Confirm';
    var cancelText = opts.cancelText || 'Cancel';
    var onConfirm = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
    var onCancel = typeof opts.onCancel === 'function' ? opts.onCancel : null;
    var danger = opts.danger === true;
    var closeOnOverlay = opts.closeOnOverlay !== false;

    // If a dialog is already open, reject it
    if (activeDialog) {
      return Promise.reject(new Error('A confirmation dialog is already open.'));
    }

    return new Promise(function (resolve) {
      // Save focus
      previouslyFocused = document.activeElement;

      // Build overlay
      var overlay = createElement('div', { className: 'sav-confirm-overlay' });

      // Build dialog
      var iconType = danger ? 'danger' : 'default';
      var iconHTML = danger ? DANGER_ICON : QUESTION_ICON;

      var iconEl = createElement('div', {
        className: 'sav-confirm__icon sav-confirm__icon--' + iconType,
        innerHTML: iconHTML,
        'aria-hidden': 'true'
      });

      var titleEl = createElement('h2', {
        className: 'sav-confirm__title',
        textContent: title
      });

      var msgEl = createElement('p', {
        className: 'sav-confirm__message',
        textContent: message
      });

      var confirmBtn = createElement('button', {
        className: 'sav-confirm__btn ' + (danger ? 'sav-confirm__btn--confirm-danger' : 'sav-confirm__btn--confirm'),
        textContent: confirmText
      });

      var cancelBtn = createElement('button', {
        className: 'sav-confirm__btn sav-confirm__btn--cancel',
        textContent: cancelText
      });

      var actionsEl = createElement('div', { className: 'sav-confirm__actions' });
      actionsEl.appendChild(cancelBtn);
      actionsEl.appendChild(confirmBtn);

      var dialog = createElement('div', { className: 'sav-confirm' });
      dialog.appendChild(iconEl);
      dialog.appendChild(titleEl);
      dialog.appendChild(msgEl);
      dialog.appendChild(actionsEl);
      dialog.setAttribute('role', 'alertdialog');
      dialog.setAttribute('aria-labelledby', 'sav-confirm-title');
      dialog.setAttribute('aria-describedby', 'sav-confirm-message');
      dialog.setAttribute('aria-modal', 'true');
      titleEl.id = 'sav-confirm-title';
      msgEl.id = 'sav-confirm-message';

      overlay.appendChild(dialog);

      var resolved = false;

      function cleanup(result) {
        if (resolved) return;
        resolved = true;

        overlay.classList.add('sav-confirm-overlay--removing');
        dialog.classList.add('sav-confirm--removing');

        setTimeout(function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          if (previouslyFocused && previouslyFocused.focus) {
            try { previouslyFocused.focus(); } catch (_) {}
          }
          previouslyFocused = null;
        }, 200);

        activeDialog = null;
        document.removeEventListener('keydown', keyHandler);
        resolve(result);

        if (result === true && onConfirm) onConfirm();
        if (result === false && onCancel) onCancel();
      }

      // Button handlers
      confirmBtn.addEventListener('click', function () { cleanup(true); });
      cancelBtn.addEventListener('click', function () { cleanup(false); });

      // Overlay click (configurable)
      if (closeOnOverlay) {
        overlay.addEventListener('click', function (e) {
          if (e.target === overlay) cleanup(false);
        });
      }

      // Escape key
      function keyHandler(e) {
        if (e.key === 'Escape') {
          cleanup(false);
          return;
        }

        // Tab trap
        if (e.key === 'Tab') {
          var focusable = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          if (focusable.length === 0) return;

          var first = focusable[0];
          var last = focusable[focusable.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === first) {
              e.preventDefault();
              last.focus();
            }
          } else {
            if (document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
      }

      document.addEventListener('keydown', keyHandler);

      // Focus first button (cancel)
      setTimeout(function () { cancelBtn.focus(); }, 50);

      activeDialog = {
        overlay: overlay,
        dialog: dialog,
        cleanup: cleanup
      };

      document.body.appendChild(overlay);
    });
  }

  /* ------------------------------------------------------------------------
     Dismiss All
     ------------------------------------------------------------------------ */
  function dismissAll() {
    // Dismiss all toasts
    activeToasts.slice().forEach(function (data) {
      dismissToast(data);
    });

    // Dismiss dialog
    if (activeDialog) {
      activeDialog.cleanup(false);
    }
  }

  /* ------------------------------------------------------------------------
     Global API
     ------------------------------------------------------------------------ */
  window.SavarnaNotification = {
    showToast: showToast,
    showConfirm: showConfirm,
    dismissAll: dismissAll
  };

})();
