# InvoiceForge — Free Invoice & Quotation Generator

A free, private invoice and quotation generator for freelancers and small
businesses. Build a professional invoice in seconds, save it, and print it or
export it as a PDF — no sign-up, no server, no data leaves the browser.

**Live demo:** https://salehin-shahed.github.io/invoiceforge/

## What it does

- **Invoice, Quotation or Receipt** — switch document type; the number prefix
  follows (`INV-`, `QUO-`, `REC-`) and auto-increments.
- **Live A4 preview** — the document updates as you type, with a clean,
  print-ready layout.
- **Line items** — add, edit and remove items; quantities, rates and totals
  calculate instantly.
- **Discount & tax** — percentage or fixed discount, percentage tax, applied
  in the right order (discount first, then tax).
- **Amount in words** — the total is spelled out on the document, as on a
  real invoice.
- **7 currencies** — USD, GBP, EUR, AUD, CAD, BDT (৳) and INR (₹).
- **Save & reload** — documents are stored in the browser (localStorage);
  open, edit or delete any saved invoice.
- **Print / Save as PDF** — one click prints only the invoice sheet, A4,
  with a signature line and payment details.
- **100% private** — no account, no uploads, no tracking. Your business and
  client data never leave your device.

## Who it is for

Freelancers, cleaners, salons, cafés, plumbers, designers — any small business
that still makes invoices in Word or by hand. It is also a FlowCraft Agency
portfolio demo: the same tool can be rebranded and embedded on a client's own
website as a lead magnet.

## Tech

Pure HTML, CSS and JavaScript — no framework, no build step, no dependencies.
Open `index.html` in any browser and it works.

## How to run it

```bash
# Option 1 — just open it
open index.html

# Option 2 — serve it locally (any static server works)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
invoiceforge/
├── index.html      # App markup: editor + live invoice preview
├── css/style.css   # All styles, incl. mobile layout + print stylesheet
├── js/app.js       # State, totals, amount-in-words, save/load (localStorage)
└── README.md
```

## Roadmap ideas

- Download as .docx / branded PDF with the business logo
- Client list with autocomplete
- Recurring invoices and payment reminders
- Multi-language invoice templates (Bengali first)

---

Built by [Salehin Shahed](https://github.com/salehin-shahed) — Freelance Webflow
Developer & Founder & CEO, [FlowCraft Agency](https://flowcraftagency.webflow.io/).
One real project a day: JavaScript deep → TypeScript + Next.js → Python +
FastAPI + PostgreSQL → AI-native apps → automation & CI/CD.
