# Chaitanya Yeranagula portfolio

A 3D flip-through magazine. No build step: `index.html` is the site, images are in `img/`, and `api/contact.js` sends the postcard through Resend.

## Deploy with GitHub Actions
`.github/workflows/deploy.yml` deploys to Vercel: every push to `main` goes to production, every pull request gets a preview URL posted as a comment, and you can also run it by hand from the Actions tab.

One-time setup:
1. On your machine run `npx vercel login`, then `npx vercel link` in this folder and pick or create your project. This writes `.vercel/project.json` (git-ignored).
2. Create a token at vercel.com > Account Settings > Tokens.
3. In GitHub, Settings > Secrets and variables > Actions, add:
   - `VERCEL_TOKEN`: the token from step 2
   - `VERCEL_ORG_ID`: `orgId` from `.vercel/project.json`
   - `VERCEL_PROJECT_ID`: `projectId` from `.vercel/project.json`
4. Add the contact form variables below in the Vercel project (Settings > Environment Variables), not in GitHub.
5. In the Vercel project, turn off the Git integration's automatic deploys (or don't connect the repo) so each push isn't deployed twice.

## Contact form environment variables
`api/contact.js` is a serverless function (Node 18+), so it needs a host that runs `/api/*` functions. Set these on that host, never in the page (see `.env.example`):
- `RESEND_API_KEY` (required): from resend.com > API Keys. Without it the postcard fails and visitors are shown your email address instead.
- `CONTACT_TO` (optional): defaults to chey.gig.dev@gmail.com
- `CONTACT_FROM` (optional): defaults to `Portfolio <onboarding@resend.dev>`. After you verify your own domain in Resend, use e.g. `Portfolio <postcard@yourdomain.com>`.

## SEO
- `index.html` has the description, Open Graph and Twitter tags, and JSON-LD (Person, WebSite, ProfilePage, project list).
- The pages are drawn in WebGL, so a screen-reader summary section (`.sr`) repeats the bio and projects as text that crawlers can index.
- `robots.txt` is at the root.

Link previews and search work better with full addresses. When your domain is final, add `<link rel="canonical" href="https://yourdomain/">` and `og:url`, make the `og:image` and `twitter:image` addresses absolute, add a `sitemap.xml`, and submit it in Google Search Console.

## Edit content
Your details (`ME`) and projects (`P`) are at the top of the script in `index.html`.
Screenshots and logos live in `img/`.
