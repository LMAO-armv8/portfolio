# Chaitanya Yeranagula portfolio

A 3D flip-through magazine. No build step: `index.html` is the site, images are in `img/`, and `api/contact.js` sends the postcard through Resend.

## Deploy
Vercel's Git integration deploys every push to `main` to production and builds a preview for every pull request.

## Contact form environment variables
`api/contact.js` is a serverless function (Node 18+), so it needs a host that runs `/api/*` functions. Set these on that host, never in the page (see `.env.example`):
- `RESEND_API_KEY` (required): from resend.com > API Keys. Without it the postcard fails and visitors are shown your email address instead.
- `CONTACT_TO` (optional): defaults to chey.gig.dev@gmail.com
- `CONTACT_FROM` (optional): defaults to `Portfolio <onboarding@resend.dev>`. After you verify your own domain in Resend, use e.g. `Portfolio <postcard@yourdomain.com>`.

## SEO
- `index.html` has the description, Open Graph and Twitter tags, and JSON-LD (Person, WebSite, ProfilePage, project list).
- The pages are drawn in WebGL, so a screen-reader summary section (`.sr`) repeats the bio and projects as text that crawlers can index.
- `robots.txt` and `sitemap.xml` are at the root.
- The live address, `https://chey-portfolio.vercel.app`, is written into the canonical link, `og:url`, the `og:image` and `twitter:image` addresses, the JSON-LD and `sitemap.xml`, `robots.txt`. If the domain changes, replace it everywhere it appears.
- When you change the content, also update the summary section and the `lastmod` date in `sitemap.xml`.
- Submit `https://chey-portfolio.vercel.app/sitemap.xml` in Google Search Console.

## Edit content
Your details (`ME`) and projects (`P`) are at the top of the script in `index.html`.
Screenshots and logos live in `img/`.
