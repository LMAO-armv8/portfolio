# Chaitanya Yeranagula portfolio

A 3D flip-through magazine. No build step: `index.html` is the site, images are in `img/`, and `api/contact.js` sends the postcard through Resend.

## Deploy on Vercel
1. Push this folder to a GitHub repo, then in Vercel choose Add New > Project and import it.
   Framework preset: Other. Leave build and output settings empty.
2. In Project > Settings > Environment Variables add (see `.env.example`):
   - `RESEND_API_KEY`: from resend.com > API Keys
   - `CONTACT_TO`: chey.gig.dev@gmail.com
   - `CONTACT_FROM`: `Portfolio <onboarding@resend.dev>` until you verify your own domain in Resend, then e.g. `Portfolio <postcard@yourdomain.com>`
3. Deploy. Fill in the postcard on the back cover to test it.

## SEO
- `index.html` has the description, canonical URL, Open Graph and Twitter tags, and JSON-LD (Person, WebSite, ProfilePage, project list).
- The pages are drawn in WebGL, so a screen-reader summary section (`.sr`) repeats the bio and projects as text that crawlers can index.
- `robots.txt` and `sitemap.xml` are at the root.

The site address is set to `https://chaitanya-yeranagula.vercel.app`. If the Vercel URL or your custom domain is different, find and replace it in `index.html`, `robots.txt` and `sitemap.xml`. Then submit the sitemap in Google Search Console.

## Edit content
Your details (`ME`) and projects (`P`) are at the top of the script in `index.html`.
Screenshots and logos live in `img/`.
