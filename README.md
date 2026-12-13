# سفير — Safir Paper Products Factory

Arabic-first bilingual website for **مصنع سفير للمنتجات الورقية / Safir Paper Products Factory**, Riyadh.
Layout and motion from the October 2026 design; logo, colours and type from the 2026 brand identity guideline; copy from the 2026 company profile.

Plain static HTML/CSS/JS on GitHub Pages: https://yusefamin.github.io/safir-site/

## Pages

| Arabic | English | Page |
| --- | --- | --- |
| `index.html` | `en/index.html` | Home |
| `solutions.html` | `en/solutions.html` | Nine solutions with filter and full details |
| `about.html` | `en/about.html` | Vision, mission, values, timeline, factory, quality, sustainability |
| `contact.html` | `en/contact.html` | 3-step quote request sent via WhatsApp or email |

`products.html` and `story.html` forward to the new pages. **EN / ع** in the header switches language on any page.

## Brand tokens

Safir Green `#1C6F3D` · Deep Green `#103D29` · Safir Gray `#8A8C8E` · Paper White `#F2F4F2` · Charcoal `#202A25`
Type: Tajawal (Arabic), Montserrat (English).

## Editing

Copy lives in `_source/content.py` and `_source/content2.py` (Arabic and English side by side), templates in `_source/tpl/`.
Rebuild with `python3 _source/build2.py .` (needs Jinja2).

## Before going live

- Replace the WhatsApp number and sales email at the top of `assets/v2.js` (`SAFIR_WA`, `SAFIR_EMAIL`) and the "to be added" text in `_source/content.py`.
- Add a location map on the quote page.
- Swap in original high-resolution photos when available (current ones are cropped from the profile PDF).
