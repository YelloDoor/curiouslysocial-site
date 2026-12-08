# Curiously Social website changelog

Newest first. Every change: date, version, one line on what changed.

- 2026-12-07 · v8 · Experience cards now have visible buttons, because visitors didn't know to click the photo: open experiences (The 2027 Edit) get "Reserve your seat" straight to Luma plus "Details"; coming soon experiences get "See details". Photo and title still open the experience page.

- 2026-12-07 · v7 · The 2027 Edit is free (her call): "Free" on its card (home and Experiences) and a Price: Free line on its page; event structured data now says free (price 0); llms.txt says Free. Luma ticket changed to free the same night.

- 2026-12-07 · v6 · Fix: the Experiences page and other inner pages had lost the card, step and section styles since v3 (they lived inside the home page block, so only the homepage got them). The experience cards showed as squashed strips with underlined text. Those styles now sit in the shared part of src/site.html so every page gets them. No copy changes.

- 2026-12-07 · v5 · Founder line on the homepage and the end of Our Story: "I couldn't find the community I was longing for, so I'm building it. Come build it with me." Founder heading now "I'm building the community I couldn't find." (was "I built").

- 2026-12-07 · v4 · Keywords: "new girlfriends", "safe space", "not intimidating", "40+" and "looking for connection" (40+ only in hidden tags, visible copy says midlife). New FAQs "How do I make new girlfriends in midlife?" and "Is Curiously Social intimidating if I don't know anyone?". New home section "A safe space: Walking in alone? So is everyone else." Price removed from The 2027 Edit (card, event page, structured data, llms.txt). Everyday and Signature labels and the member price line removed from all experiences for now (her call). Link share picture is now the logo only on every page (img/share-logo.jpg), her ask. Tiers repriced: Curious $99, Social $195, Inner Circle $295 a month; Social now includes 1 everyday and 1 signature experience a month; Inner Circle: 2 everyday, 1 signature, a guest pass every month and exclusive Inner Circle experiences. Membership page intro rewritten: everyday = coffee dates, book club, hikes, meetups; signature = elevated dinners, tea parties, wellness, workshops, guest speakers (guest pass each month, VIP Inner Circle dinners).
- 2026-12-07 · v3 · Real pages: /experiences/ and one page per experience, /membership/, /our-story/, /apply/, /faq/ and the policy pages, each with its own title, description, canonical link and structured data (event, FAQ, breadcrumbs). Pages are built from src/site.html by build.js. Old #links redirect to the new pages. Sitemap lists every page. Google Search Console verification file added.
- 2026-12-07 · v2 · SEO and AI: new title, description and share tags (Plan A: "social club" only in hidden tags); branded share image; structured data (organization, The 2027 Edit event, FAQ); five friendship FAQs in search language; areas line in footer; hero line names the Sacramento area; experience cards written into the page; robots.txt, sitemap.xml, llms.txt. "The fashionista" tile now uses Shereen's Nicole Hodgson photo.

- 2026-12-07 · v1 · Starting point: the live site as published Dec 7 2026 at 12:51 AM (Shereen's curiouslysocial-site_10.zip, confirmed identical to the live homepage). Version stamp added in the page code.
