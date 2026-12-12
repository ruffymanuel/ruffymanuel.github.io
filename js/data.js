/* Content + configuration. Edit this file to personalise the site. */
(function () {
  'use strict';

  window.Portfolio = window.Portfolio || {};

  Portfolio.config = {
    name: 'Ruffy Manuel',
    email: 'ruffymanuel.work@gmail.com',
    github: 'https://github.com/ruffymanuel',
    linkedin: ''
  };

  Portfolio.categories = {
    asset: 'Asset & Lifecycle Systems',
    pos: 'POS & Commerce',
    helpdesk: 'Helpdesk & Operations'
  };

  Portfolio.showcaseOrder = ['itm', 'tallyonpos', 'helpdesk'];

  Portfolio.studies = {
    itm: {
      title: 'ITM — Enterprise IT Asset Management System',
      category: 'asset',
      showcase: {
        role: 'Standalone internal asset operations tool',
        stack: ['Vanilla PHP', 'SQLite WAL', 'Vanilla JavaScript', 'CSS3', 'Google Sheets API', 'PHP GD'],
        screenshots: [
          { src: 'assets/images/showcase/itm-dashboard.png', alt: 'ITM asset dashboard with inventory status summaries', caption: 'Dashboard overview: asset totals, operational status, department activity, and audit attention.' },
          { src: 'assets/images/showcase/itm-detail.png', alt: 'ITM asset detail and edit approval screen', caption: 'Asset detail and approval workflow: field-level changes, history, and administrator review.' },
          { src: 'assets/images/showcase/itm-audit.png', alt: 'ITM QR audit and offline queue screen', caption: 'QR audit workflow: scan, verify, record discrepancies, and queue records while offline.' },
          { src: 'assets/images/showcase/itm-sync.png', alt: 'ITM Google Sheets sync and snapshot status', caption: 'Sync and snapshot status: reconciliation health, queued operations, and database backups.' }
        ]
      },
      problem:
        'IT assets were tracked across spreadsheets and memory: laptops, monitors, and peripherals moved between people and repair shops with no reliable history. Physical audits happened in storage rooms and offices with poor connectivity, and different staff needed different levels of access. The goal was a single system of record that worked on ordinary PHP hosting and kept working offline.',
      architecture: [
        { t: 'Server', d: 'Vanilla PHP with a thin routing layer and server-enforced permissions on every endpoint. No framework, no build step, deployable by uploading a folder.' },
        { t: 'Database', d: 'SQLite in WAL mode with busy_timeout and BEGIN IMMEDIATE write transactions. Concurrent readers stay available while writes are serialized safely.' },
        { t: 'Client', d: 'Vanilla JavaScript and CSS3. A local queue holds audit scans while offline and replays them when the connection returns.' },
        { t: 'Integrations', d: 'Google Sheets two-way reconciliation uses per-field timestamps; PHP GD generates Avery 5160 QR label sheets.' }
      ],
      highlights: [
        { t: 'Role-based access', d: 'Administrator, Staff, and Auditor roles are enforced on the server, keeping permissions reliable even if the interface is altered.' },
        { t: 'Offline QR audit queue', d: 'Auditors scan asset QR codes without a connection. Each scan carries a unique key, so sync is idempotent and retries never create duplicates.' },
        { t: 'Optimistic edit checks', d: 'Edit requests retain the expected before-value and are rejected if the record changed meanwhile, preventing silent overwrite.' },
        { t: 'Two-way Google Sheets merge', d: 'Field-level timestamp comparison decides which side wins per field, so edits in the app and in the sheet merge instead of overwriting each other.' },
        { t: 'Repair & loaner inheritance', d: 'When an asset goes to repair, a loaner can inherit its assignment, and the chain is restored cleanly when the original returns.' },
        { t: 'Avery 5160 QR sticker generator', d: 'Print-ready label sheets generated with PHP GD, aligned to the standard 30-up layout.' },
        { t: 'Safe snapshots', d: 'Consistent database backups using VACUUM INTO, taken without stopping the application.' }
      ],
      impact: [
        'One authoritative asset record with a complete history of who had what, and when.',
        'Audits can run anywhere in the building, including dead zones, without lost or duplicated scans.',
        'Teams keep their spreadsheets while the system stays consistent with them.',
        'Zero-framework deployment on commodity hosting, with backups that are simple to restore.'
      ]
    },

    tallyonpos: {
      title: 'tallyonPOS — Point-of-Sale & Operations System',
      category: 'pos',
      showcase: {
        role: 'Point-of-sale and stock operations system',
        stack: ['Web Application', 'Relational Database', 'Role-Based Controls', 'Transaction Reporting'],
        screenshots: [
          { src: 'assets/images/showcase/tallyon-pos.png', alt: 'tallyonPOS checkout and cart screen', caption: 'Checkout workflow: fast item lookup, cart changes, tax, and payment completion.' },
          { src: 'assets/images/showcase/tallyon-inventory.png', alt: 'tallyonPOS inventory and stock view', caption: 'Inventory view: item quantities, reorder thresholds, and movement-led stock status.' },
          { src: 'assets/images/showcase/tallyon-report.png', alt: 'tallyonPOS sales and transaction report', caption: 'Transaction reporting: payment totals, operators, items, and end-of-day review.' }
        ]
      },
      problem:
        'Store operations needed a fast counter workflow, inventory that matched physical stock, and reliable transaction totals without manual end-of-day reconciliation.',
      architecture: [
        { t: 'Checkout layer', d: 'A focused web interface keeps item lookup, quantity changes, and payment steps short for busy counter use.' },
        { t: 'Data layer', d: 'Products, sales, line items, stock movements, and users are stored in a structured relational database.' },
        { t: 'Transaction boundary', d: 'A sale and its stock effects are committed together, preventing a paid transaction from leaving inventory unchanged.' },
        { t: 'Reporting layer', d: 'End-of-day and transaction summaries are derived from the same records written during checkout.' }
      ],
      highlights: [
        { t: 'Fast item lookup', d: 'Search and category flows minimise clicks while keeping the operator on the checkout screen.' },
        { t: 'Movement-led inventory', d: 'Sales and adjustments append stock movements, so current quantities are explainable from history.' },
        { t: 'Role-based controls', d: 'Cashier, supervisor, and administrator capabilities limit sensitive overrides and administrative actions.' },
        { t: 'Transaction reporting', d: 'Payment, item, operator, and end-of-day totals stay tied to the original sale records.' }
      ],
      impact: [
        'A consistent checkout flow keeps counter work fast and predictable.',
        'Stock levels can be reconciled against the movement trail instead of guessed.',
        'Sensitive actions remain attributable to the role that performed them.',
        'End-of-day review uses the same data captured during normal operation.'
      ]
    },

    helpdesk: {
      title: 'On-Premise IT Helpdesk & Asset Ticketing System',
      category: 'helpdesk',
      showcase: {
        role: 'Standalone on-premise support and asset platform',
        stack: ['Vanilla PHP', 'MySQL', 'JavaScript', 'Apache / XAMPP', 'Role-Based Access'],
        screenshots: [
          { src: 'assets/images/showcase/helpdesk-queue.png', alt: 'Helpdesk ticket queue and assignment screen', caption: 'Ticket queue: ownership, priority, status, and automated assignment visibility.' },
          { src: 'assets/images/showcase/helpdesk-detail.png', alt: 'Helpdesk ticket detail and conversation screen', caption: 'Ticket detail: history, collaboration, resolution notes, and linked asset context.' },
          { src: 'assets/images/showcase/helpdesk-presence.png', alt: 'Helpdesk staff availability and chat screen', caption: 'Staff presence and chat: availability, live collaboration, and work distribution.' },
          { src: 'assets/images/showcase/helpdesk-guest.png', alt: 'Helpdesk guest ticket submission flow', caption: 'Guest ticket flow: public request submission and ticket tracking without a staff account.' }
        ]
      },
      problem:
        'IT requests arrived by chat, phone, and hallway conversation, with no ownership, no priority, and no link to the equipment involved. The organisation needed a ticketing system that ran on its own local server, stayed fast on the LAN, and tied tickets to the assets they concern.',
      architecture: [
        { t: 'Server', d: 'Standalone Vanilla PHP on Apache, packaged for XAMPP with minimal setup and no framework runtime.' },
        { t: 'Database', d: 'MySQL with relational tables for tickets, users, roles, assets, and ticket history.' },
        { t: 'Client', d: 'Plain JavaScript for live updates, presence indicators, and quick ticket actions.' },
        { t: 'Asset module', d: 'Integrated asset records linked directly to tickets, so history follows the equipment.' }
      ],
      highlights: [
        { t: 'Role-based ticket lifecycle', d: 'Requesters, agents, and administrators each see and do only what their role allows, from open through resolved and closed.' },
        { t: 'Automated agent assignment', d: 'New tickets are routed to an available agent by rule, reducing triage work and preventing unowned requests.' },
        { t: 'Live presence tracking', d: 'Agents can see who is online and who is working on a ticket, avoiding duplicated effort.' },
        { t: 'Integrated asset management', d: 'Link a ticket to a device and see its full support history in one place.' },
        { t: 'Local-server performance', d: 'Built for fast execution on the LAN, with no external dependencies at runtime.' }
      ],
      impact: [
        'Every request has an owner, a status, and a history.',
        'Less manual triage through automated assignment.',
        'Recurring hardware problems become visible through asset-linked tickets.',
        'Runs entirely on-premise, so data stays inside the organisation.'
      ]
    }
  };
})();
