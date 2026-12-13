# سفير — Safir Paper Products Factory

Arabic-first bilingual website for **مصنع سفير للمنتجات الورقية / Safir Paper Products Factory**, Riyadh. Content follows the 2026 company profile; colours, type and logo follow the 2026 brand identity guideline.

Plain static HTML/CSS/JS on GitHub Pages. Live: https://yusefamin.github.io/safir-site/

## Pages

| Arabic | English | Page |
| --- | --- | --- |
| `index.html` | `en/index.html` | Home |
| `solutions.html` | `en/solutions.html` | Nine solutions, from raw materials to rolls |
| `about.html` | `en/about.html` | Who we are, heritage, vision, capabilities, quality, sustainability, industries |
| `contact.html` | `en/contact.html` | 3-step quote request that sends via WhatsApp or email |

`products.html` and `story.html` redirect to the new pages so old links keep working.

## Brand tokens

Safir Green `#1C6F3D` · Deep Green `#103D29` · Safir Gray `#8A8C8E` · Paper White `#F2F4F2` · Charcoal `#202A25`
Type: Tajawal (Arabic), Montserrat (English), from Google Fonts.

## Editing

Copy lives in `_source/content.py` (Arabic and English side by side). Run `python3 _source/build.py .` to regenerate both languages (needs Jinja2), then copy images into `assets/`.

## Before going live

- Replace the WhatsApp number and sales email at the top of `assets/site.js` (`SAFIR_WA`, `SAFIR_EMAIL`) and the "to be added" text in `_source/content.py`.
- Add a location map on the contact page.
- Photos are cropped from the company profile PDF; swap in original high-resolution files when available.
