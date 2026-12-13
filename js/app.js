/* InvoiceForge — free invoice & quotation generator.
   Vanilla JS, no dependencies. All data stays in the browser (localStorage). */
(function () {
  'use strict';

  var STORAGE_KEY = 'invoiceforge_docs_v1';
  var $ = function (id) { return document.getElementById(id); };

  var CURRENCIES = {
    USD: { symbol: '$', code: 'USD' },
    GBP: { symbol: '£', code: 'GBP' },
    EUR: { symbol: '€', code: 'EUR' },
    AUD: { symbol: 'A$', code: 'AUD' },
    CAD: { symbol: 'C$', code: 'CAD' },
    BDT: { symbol: '৳', code: 'BDT' },
    INR: { symbol: '₹', code: 'INR' }
  };

  /* ---------- state ---------- */
  var state = {
    items: [
      { desc: 'Business website — design & build (5 pages)', qty: 1, rate: 899 },
      { desc: 'On-page SEO setup', qty: 1, rate: 149 },
      { desc: 'Monthly site care — first month', qty: 1, rate: 149 }
    ]
  };

  /* ---------- helpers ---------- */
  function money(n) {
    var c = CURRENCIES[$('currency').value] || CURRENCIES.USD;
    return c.symbol + Number(n || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });
  }

  function fmtDate(value) {
    if (!value) return '—';
    var d = new Date(value + 'T00:00:00');
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function isoDate(date) {
    return date.toISOString().slice(0, 10);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Amount in words (English, whole units only — cents shown as a fraction). */
  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function wordsBelowThousand(n) {
    var out = '';
    if (n >= 100) {
      out += ONES[Math.floor(n / 100)] + ' Hundred';
      n %= 100;
      if (n) out += ' ';
    }
    if (n >= 20) {
      out += TENS[Math.floor(n / 10)];
      if (n % 10) out += '-' + ONES[n % 10];
    } else if (n > 0) {
      out += ONES[n];
    }
    return out;
  }

  function numberToWords(n) {
    if (!n || n <= 0) return 'Zero';
    var scales = ['', ' Thousand', ' Million', ' Billion'];
    var parts = [];
    var i = 0;
    while (n > 0 && i < scales.length) {
      var chunk = n % 1000;
      if (chunk) parts.unshift(wordsBelowThousand(chunk) + scales[i]);
      n = Math.floor(n / 1000);
      i++;
    }
    return parts.join(' ');
  }

  /* ---------- totals ---------- */
  function calcTotals() {
    var subtotal = state.items.reduce(function (sum, it) {
      return sum + (Number(it.qty) || 0) * (Number(it.rate) || 0);
    }, 0);
    var discVal = Number($('discountValue').value) || 0;
    var discount = $('discountType').value === 'percent'
      ? subtotal * discVal / 100
      : Math.min(discVal, subtotal);
    var afterDiscount = subtotal - discount;
    var taxRate = Number($('taxValue').value) || 0;
    var tax = afterDiscount * taxRate / 100;
    var total = afterDiscount + tax;
    return { subtotal: subtotal, discount: discount, tax: tax, total: total, taxRate: taxRate };
  }

  /* ---------- rendering ---------- */
  function renderItems() {
    var list = $('itemsList');
    list.innerHTML = '';
    state.items.forEach(function (it, idx) {
      var row = document.createElement('div');
      row.className = 'item-row';
      row.innerHTML =
        '<input type="text" class="item-desc" value="' + escapeHtml(it.desc) + '" placeholder="Service or product" aria-label="Item description">' +
        '<input type="number" class="item-qty" min="0" step="1" value="' + it.qty + '" aria-label="Quantity">' +
        '<input type="number" class="item-rate" min="0" step="0.01" value="' + it.rate + '" aria-label="Rate">' +
        '<span class="item-amount">' + money((Number(it.qty) || 0) * (Number(it.rate) || 0)) + '</span>' +
        '<button type="button" class="item-remove" aria-label="Remove item" title="Remove item">×</button>';
      row.querySelector('.item-desc').addEventListener('input', function (e) {
        it.desc = e.target.value; renderPreview();
      });
      row.querySelector('.item-qty').addEventListener('input', function (e) {
        it.qty = Number(e.target.value) || 0; renderItems(); renderPreview();
      });
      row.querySelector('.item-rate').addEventListener('input', function (e) {
        it.rate = Number(e.target.value) || 0; renderItems(); renderPreview();
      });
      row.querySelector('.item-remove').addEventListener('click', function () {
        if (state.items.length <= 1) {
          showToast('An invoice needs at least one item.');
          return;
        }
        state.items.splice(idx, 1);
        renderItems(); renderPreview();
      });
      list.appendChild(row);
    });
  }

  function renderPreview() {
    var t = calcTotals();
    var c = CURRENCIES[$('currency').value] || CURRENCIES.USD;

    $('pvDocType').textContent = $('docType').value;
    $('pvDocNumber').textContent = $('docNumber').value || '—';
    $('pvIssueDate').textContent = fmtDate($('issueDate').value);
    $('pvDueDate').textContent = fmtDate($('dueDate').value);

    var status = $('docStatus').value;
    var badge = $('pvStatus');
    badge.textContent = status;
    badge.className = 'status-badge ' + status.toLowerCase();

    $('pvFromName').textContent = $('fromName').value || 'Your Business';
    $('pvFromName2').textContent = $('fromName').value || 'Your Business';
    $('pvFromWebsite').textContent = $('fromWebsite').value;
    $('pvFromEmail').textContent = $('fromEmail').value;
    $('pvFromPhone').textContent = $('fromPhone').value;
    $('pvFromAddress').textContent = $('fromAddress').value;

    $('pvToName').textContent = $('toName').value || 'Client';
    $('pvToEmail').textContent = $('toEmail').value;
    $('pvToAddress').textContent = $('toAddress').value;

    $('pvNotes').textContent = $('notes').value;
    $('pvPaymentInfo').textContent = $('paymentInfo').value;

    var tbody = $('pvItems');
    tbody.innerHTML = '';
    state.items.forEach(function (it) {
      var tr = document.createElement('tr');
      var amount = (Number(it.qty) || 0) * (Number(it.rate) || 0);
      tr.innerHTML =
        '<td>' + escapeHtml(it.desc || '—') + '</td>' +
        '<td>' + (Number(it.qty) || 0) + '</td>' +
        '<td>' + money(it.rate) + '</td>' +
        '<td>' + money(amount) + '</td>';
      tbody.appendChild(tr);
    });

    $('pvSubtotal').textContent = money(t.subtotal);
    $('pvDiscountRow').hidden = t.discount <= 0;
    $('pvDiscount').textContent = '−' + money(t.discount);
    $('pvTaxRow').hidden = t.tax <= 0;
    $('pvTax').textContent = money(t.tax) + (t.taxRate ? ' (' + t.taxRate + '%)' : '');
    $('pvTotal').textContent = money(t.total);

    var roundedTotal = Math.round(t.total * 100) / 100;
    var whole = Math.floor(roundedTotal);
    var cents = Math.round(roundedTotal * 100) % 100;
    var words = numberToWords(whole) + ' ' + c.code;
    if (cents) words += ' and ' + cents + '/100';
    $('pvAmountWords').textContent = t.total > 0 ? 'Amount in words: ' + words + ' only.' : '';
  }

  function renderAll() {
    renderItems();
    renderPreview();
    updateSavedCount();
  }

  /* ---------- saved documents ---------- */
  function loadSaved() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function storeSaved(docs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    } catch (e) { /* storage full or unavailable — saving is best-effort */ }
  }

  function updateSavedCount() {
    $('savedCount').textContent = loadSaved().length;
  }

  function collectDoc() {
    return {
      docType: $('docType').value,
      docNumber: $('docNumber').value,
      docStatus: $('docStatus').value,
      issueDate: $('issueDate').value,
      dueDate: $('dueDate').value,
      currency: $('currency').value,
      fromName: $('fromName').value,
      fromEmail: $('fromEmail').value,
      fromPhone: $('fromPhone').value,
      fromAddress: $('fromAddress').value,
      fromWebsite: $('fromWebsite').value,
      toName: $('toName').value,
      toEmail: $('toEmail').value,
      toAddress: $('toAddress').value,
      items: state.items.map(function (it) { return { desc: it.desc, qty: it.qty, rate: it.rate }; }),
      discountValue: $('discountValue').value,
      discountType: $('discountType').value,
      taxValue: $('taxValue').value,
      notes: $('notes').value,
      paymentInfo: $('paymentInfo').value,
      savedAt: new Date().toISOString()
    };
  }

  function applyDoc(doc) {
    $('docType').value = doc.docType || 'INVOICE';
    $('docNumber').value = doc.docNumber || '';
    $('docStatus').value = doc.docStatus || 'Unpaid';
    $('issueDate').value = doc.issueDate || '';
    $('dueDate').value = doc.dueDate || '';
    $('currency').value = doc.currency || 'USD';
    $('fromName').value = doc.fromName || '';
    $('fromEmail').value = doc.fromEmail || '';
    $('fromPhone').value = doc.fromPhone || '';
    $('fromAddress').value = doc.fromAddress || '';
    $('fromWebsite').value = doc.fromWebsite || '';
    $('toName').value = doc.toName || '';
    $('toEmail').value = doc.toEmail || '';
    $('toAddress').value = doc.toAddress || '';
    state.items = (doc.items && doc.items.length ? doc.items : [{ desc: '', qty: 1, rate: 0 }])
      .map(function (it) { return { desc: it.desc, qty: it.qty, rate: it.rate }; });
    $('discountValue').value = doc.discountValue != null ? doc.discountValue : 0;
    $('discountType').value = doc.discountType || 'percent';
    $('taxValue').value = doc.taxValue != null ? doc.taxValue : 0;
    $('notes').value = doc.notes || '';
    $('paymentInfo').value = doc.paymentInfo || '';
    renderAll();
  }

  function saveCurrent() {
    var docs = loadSaved();
    var doc = collectDoc();
    var existing = -1;
    docs.forEach(function (d, i) {
      if (d.docNumber && d.docNumber === doc.docNumber) existing = i;
    });
    if (existing >= 0) docs[existing] = doc;
    else docs.unshift(doc);
    storeSaved(docs);
    updateSavedCount();
    showToast('Saved ' + (doc.docNumber || 'document') + ' in this browser.');
  }

  function nextDocNumber() {
    var docs = loadSaved();
    var prefix = $('docType').value === 'QUOTATION' ? 'QUO' : ($('docType').value === 'RECEIPT' ? 'REC' : 'INV');
    var year = new Date().getFullYear();
    var max = 0;
    docs.forEach(function (d) {
      var m = /^([A-Z]+)-(\d{4})-(\d+)$/.exec(d.docNumber || '');
      if (m && m[1] === prefix && Number(m[2]) === year) max = Math.max(max, Number(m[3]));
    });
    return prefix + '-' + year + '-' + String(max + 1).padStart(3, '0');
  }

  function renderSavedList() {
    var docs = loadSaved();
    var box = $('savedList');
    box.innerHTML = '';
    if (!docs.length) {
      box.innerHTML = '<p class="saved-empty">No saved documents yet. Fill in an invoice and press Save — it stays in this browser.</p>';
      return;
    }
    docs.forEach(function (doc, i) {
      var t = doc.items.reduce(function (s, it) { return s + (Number(it.qty) || 0) * (Number(it.rate) || 0); }, 0);
      var row = document.createElement('div');
      row.className = 'saved-row';
      row.innerHTML =
        '<div><strong>' + escapeHtml(doc.docNumber || 'Untitled') + '</strong> — ' + escapeHtml(doc.toName || 'No client') +
        '<small>' + escapeHtml(doc.docType || 'INVOICE') + ' · ' + fmtDate(doc.issueDate) + ' · ' +
        escapeHtml(doc.currency || 'USD') + ' ' + t.toLocaleString('en-US', { minimumFractionDigits: 2 }) +
        ' · ' + escapeHtml(doc.docStatus || '') + '</small></div>' +
        '<div class="row-actions">' +
        '<button type="button" class="btn btn-ghost btn-load">Open</button>' +
        '<button type="button" class="btn btn-danger btn-delete">Delete</button>' +
        '</div>';
      row.querySelector('.btn-load').addEventListener('click', function () {
        applyDoc(doc);
        closeSaved();
        showToast('Opened ' + (doc.docNumber || 'document') + '.');
      });
      row.querySelector('.btn-delete').addEventListener('click', function () {
        var all = loadSaved();
        all.splice(i, 1);
        storeSaved(all);
        renderSavedList();
        updateSavedCount();
        showToast('Deleted ' + (doc.docNumber || 'document') + '.');
      });
      box.appendChild(row);
    });
  }

  function openSaved() {
    renderSavedList();
    $('savedModal').hidden = false;
  }

  function closeSaved() {
    $('savedModal').hidden = true;
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var toast = $('toast');
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3000);
  }

  /* ---------- wire up ---------- */
  ['docType', 'docNumber', 'docStatus', 'issueDate', 'dueDate', 'currency',
   'fromName', 'fromEmail', 'fromPhone', 'fromAddress', 'fromWebsite',
   'toName', 'toEmail', 'toAddress', 'notes', 'paymentInfo',
   'discountValue', 'discountType', 'taxValue'
  ].forEach(function (id) {
    $(id).addEventListener('input', renderPreview);
    $(id).addEventListener('change', renderPreview);
  });

  $('docType').addEventListener('change', function () {
    if (!$('docNumber').value || /^(INV|QUO|REC)-\d{4}-\d+$/.test($('docNumber').value)) {
      $('docNumber').value = nextDocNumber();
      renderPreview();
    }
  });

  $('btnAddItem').addEventListener('click', function () {
    state.items.push({ desc: '', qty: 1, rate: 0 });
    renderItems();
    renderPreview();
    var inputs = document.querySelectorAll('.item-desc');
    var last = inputs[inputs.length - 1];
    if (last) last.focus();
  });

  $('btnSave').addEventListener('click', saveCurrent);
  $('btnPrint').addEventListener('click', function () { window.print(); });
  $('btnSaved').addEventListener('click', openSaved);
  $('btnCloseSaved').addEventListener('click', closeSaved);
  $('savedModal').addEventListener('click', function (e) {
    if (e.target === $('savedModal')) closeSaved();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSaved();
  });

  $('btnNew').addEventListener('click', function () {
    var keepFrom = {
      fromName: $('fromName').value, fromEmail: $('fromEmail').value,
      fromPhone: $('fromPhone').value, fromAddress: $('fromAddress').value,
      fromWebsite: $('fromWebsite').value
    };
    applyDoc({
      docType: 'INVOICE', docStatus: 'Unpaid',
      issueDate: isoDate(new Date()),
      dueDate: isoDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)),
      currency: $('currency').value,
      fromName: keepFrom.fromName, fromEmail: keepFrom.fromEmail,
      fromPhone: keepFrom.fromPhone, fromAddress: keepFrom.fromAddress,
      fromWebsite: keepFrom.fromWebsite,
      toName: '', toEmail: '', toAddress: '',
      items: [{ desc: '', qty: 1, rate: 0 }],
      discountValue: 0, discountType: 'percent', taxValue: 0,
      notes: 'Thank you for your business!',
      paymentInfo: $('paymentInfo').value
    });
    $('docNumber').value = nextDocNumber();
    renderPreview();
    showToast('New document started — your business details were kept.');
  });

  /* ---------- defaults ---------- */
  if (!$('issueDate').value) $('issueDate').value = isoDate(new Date());
  if (!$('dueDate').value) $('dueDate').value = isoDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));

  renderAll();
})();
