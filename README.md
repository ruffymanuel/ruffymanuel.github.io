# Ruffy Manuel — Developer Portfolio

A static, zero-dependency developer portfolio showcasing enterprise-grade web software—built with semantic HTML5, modern CSS3, and modular Vanilla JavaScript. No frameworks, no bundlers, and no build step.

**Live Site:** https://ruffymanuel.github.io

## Featured Systems

* **ITM (Enterprise IT Asset Management):** Database-first asset lifecycle tracking, SQLite WAL concurrency, optimistic edit conflict detection, and offline-first QR audit queues.
* **tallyonPOS (Point-of-Sale & Operations):** Fast cashier checkout, real-time inventory adjustments, approval-gated overrides, and end-of-day reconciliation.
* **On-Premise IT Helpdesk & Asset Ticketing:** Multi-role ticket lifecycle, automated agent routing, live staff presence, and integrated asset management.
* **ShiftLedger (Shift & Attendance Operations):** Single-entrance terminal check-ins, IndexedDB offline punch queues, idempotent synchronization, optimistic locking, and append-only audit trails.

## Project Structure

```text
index.html          # Main no-scroll app-shell markup (Overview, Projects, Approach, Skills, Contact)
showcase.html       # Dedicated per-project showcase view
css/styles.css      # Design tokens, dark-mode theme, layout, and responsive rules
css/showcase.css    # Showcase gallery, lightbox zoom, and detail layout
js/data.js          # Portfolio content, projects, skills matrix, and contact config
js/ui.js            # Toast notifications and focusable-element helpers
js/nav.js           # View switching, mobile menu, and keyboard navigation
js/filter.js        # Project category filtering
js/drawer.js        # Project slide-over / showcase view controls
js/showcase.js      # Screenshot gallery and accessible lightbox
js/contact.js       # One-click email copy and Gmail compose fallback
js/main.js          # App initialization
