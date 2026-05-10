# Williams Air Interactive HVAC Website

This is a static, high-animation, multi-page website for Williams Air. It uses the provided logo, a transparent logo treatment, animated airflow, parallax sections, interactive service panels, a thermostat simulator, seasonal maintenance planner, reviews, FAQ, and a contact form preview.

## Preview locally

No dependencies are required.

Option 1:

```bash
npm run dev
```

Then open:

```text
http://localhost:5173
```

Option 2:

```bash
python3 -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

You can also open `index.html` directly in a browser, though the local server preview is closer to a hosted site.

## Pages included

- `index.html` - animated parallax homepage
- `services.html` - detailed HVAC service page with filters
- `maintenance.html` - seasonal maintenance planner
- `reviews.html` - review wall
- `contact.html` - contact/service request page

## Edit before launch

Update the placeholder phone number, email, real service area, real reviews, and connect the contact form to a backend such as Netlify Forms, Formspree, a CRM, or a custom endpoint.

## Files

- `css/styles.css` - design system and animations
- `js/app.js` - particles, interactions, forms, sliders, filters, reviews, and parallax
- `assets/logo-transparent.png` - transparent version of the supplied logo
- `assets/logo-on-dark.png` - logo version tuned for the dark navigation and hero
- `assets/favicon.svg` - simple airflow favicon
