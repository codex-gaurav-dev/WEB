# PixelPrompt Studio – Multi-Page Business Website

Responsive 5-page business website built with **HTML5, CSS3 and vanilla JavaScript**.

## Pages
Home · About · Services · FAQ · Contact

## Features
- Responsive navigation with animated mobile menu (Flexbox + Grid layouts)
- Services category filter, FAQ accordion with live search, animated counters, scroll-reveal, back-to-top button
- Contact form with live validation, character counter, honeypot spam trap, and `?service=` pre-selection
- Accessible: skip link, ARIA attributes, keyboard support, focus styles, reduced-motion support

## Contact form delivery
Set `FORM_ENDPOINT` in `js/main.js` to a [Formspree](https://formspree.io) URL to receive submissions by email.
Without it, the form validates, saves a local copy and opens the visitor's email app with the message pre-filled.

## Run locally
Open `index.html` in Chrome, or use the VS Code Live Server extension.

## Deploy (GitHub Pages)
Repo Settings → Pages → Branch: `main` / root → Save.
