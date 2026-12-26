# themcventuregroup.com

The public website of **MC Venture Group LLC**, built to meet Apple's requirements for an Apple Developer Program organization account and for App Store listings.

Plain HTML and CSS, plus one small script for the home page's scroll scenes. No build step, no libraries, and nothing loaded from other sites: the font, videos and script are all in this repo. GitHub Pages serves it straight from the `main` branch.

## Pages

| Page | URL | Use it for |
| --- | --- | --- |
| Home | https://themcventuregroup.com/ | Developer enrollment website, App Store Connect **Marketing URL** |
| Support | https://themcventuregroup.com/support/ | App Store Connect **Support URL** (required) |
| Privacy Policy | https://themcventuregroup.com/privacy/ | App Store Connect **Privacy Policy URL** (required), and the in-app privacy link |
| Terms of Use | https://themcventuregroup.com/terms/ | Optional link in the app and store description |

`app-ads.txt` tells advertisers that Google AdMob may sell our apps' ads. Google reads it at https://themcventuregroup.com/app-ads.txt, so keep it at the root. The line comes from AdMob, under Apps > app-ads.txt.

## What Apple asks for, and where this site covers it

| Apple requirement | Source | Covered by |
| --- | --- | --- |
| Organization website is "publicly available and functional", its domain is "associated with your organization", and it is not a social page, registrar page or a site with "minimal content" | [Program enrollment help](https://developer.apple.com/help/account/membership/program-enrollment/) | Home page names MC Venture Group LLC, its work, its games and its contact details |
| Work email on the organization's domain | Same page | ben@themcventuregroup.com (Zoho mail on this domain) |
| Support URL that leads to "actual contact information" and "an easy way to contact you" | [App information reference](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information), [Guideline 1.5](https://developer.apple.com/app-store/review/guidelines/#developer-information) | Support page |
| Privacy policy that says what data is collected, how, and every use; that third parties give equal protection; retention and deletion; how to revoke consent and request deletion | [Guideline 5.1.1(i)](https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage) | Privacy Policy, sections 3 to 9 |
| Account deletion inside the app, if the app has accounts | Guideline 5.1.1(v) | Privacy Policy section 8 and Support FAQ (the app must also offer it) |
| License agreement | [Custom license agreement help](https://developer.apple.com/help/app-store-connect/manage-app-information/provide-a-custom-license-agreement) | Apple's standard EULA applies by default; Terms of Use point to it |

## Hosting and DNS

GitHub Pages serves this repo at the custom domain in `CNAME`. The domain's DNS is on Cloudflare. Email runs on Zoho, so leave the MX and TXT records alone.

Add these records in Cloudflare (**DNS > Records**), each with the proxy turned **off** (grey cloud, "DNS only") so GitHub can issue the HTTPS certificate:

| Type | Name | Content |
| --- | --- | --- |
| A | `@` | 185.199.108.153 |
| A | `@` | 185.199.109.153 |
| A | `@` | 185.199.110.153 |
| A | `@` | 185.199.111.153 |
| AAAA | `@` | 2606:50c0:8000::153 |
| AAAA | `@` | 2606:50c0:8001::153 |
| AAAA | `@` | 2606:50c0:8002::153 |
| AAAA | `@` | 2606:50c0:8003::153 |
| CNAME | `www` | mc-venture-group.github.io |

Then in the repo's **Settings > Pages**, wait for the DNS check to pass and tick **Enforce HTTPS**. To guard the domain against takeover, also verify it under your GitHub account's **Settings > Pages > Add a domain** (it gives one TXT record to add in Cloudflare).

Make sure no Cloudflare Access policy covers this domain: Apple's reviewers must reach the site without signing in.

## The home page

The home page is one day, told by scrolling. Phones gather into one, that phone swipes through the games from sunrise to night while the sky changes with them, then it shows the app in use. Then five words (Swipe, Pull, Hold, Draw, Slice) each act out the move of one game, and the sun comes up again for the About section.

- `assets/home.js` runs it. The timetable (how long each part lasts) and the sky for each part (colors, sun, hills, time on the phone's clock) are lists near the top.
- `assets/home.css` starts with a plain stacked page. That is what visitors get without JavaScript or with Reduce Motion on. The rules that begin with `.scenic` are the pinned version.
- `assets/video/` holds a silent clip and a still (`.jpg`, shown while the clip loads) for every game and every app step.
- The `move-*.mp4` clips in the Swipe, Pull, Hold, Draw and Slice section are larger (900 x 1956, 6 seconds), because the phone is bigger there.
- The font is Anybody (SIL Open Font License, `assets/fonts/anybody-LICENSE.txt`). Its width can change, which is how each half of a game's name stretches to fill its side.

**To add or swap a game:** copy an `<li class="game">` in `index.html`, put `<slug>.mp4` (600 x 1304, H.264, no sound, under 3 MB) and `<slug>.jpg` in `assets/video/`, and add its sky to `SKIES` in `home.js`, in the order of the day. `FAN` in the same file picks which games stand in the opening scene. The clip must be real gameplay with no app name and no test buttons on screen.

## Editing

Each page is one HTML file (`index.html`, `support/index.html`, `privacy/index.html`, `terms/index.html`) sharing `assets/site.css`. The home page adds `assets/home.css` and `assets/home.js`. Edit, commit, push to `main`, and GitHub Pages publishes within a minute or two. When you change the Privacy Policy or Terms, update the "Effective and last updated" date at the top of that page and the dates in `sitemap.xml`.

## Before the first app goes to review

- [ ] Add the app's name to the home page once it is final (the site shows the games but does not name the app yet, on purpose).
- [ ] Check the Privacy Policy against what the shipping app really does. It is written for the planned features (optional Apple or Google sign-in, cloud saves, in-app purchases, AdMob ads behind the tracking prompt, analytics, crash reports, age range check). Remove anything the app does not do and add anything it does.
- [ ] Make the App Store Connect **App Privacy** answers match the policy.
- [ ] Make sure the app has: a link to the Privacy Policy, **Restore Purchases**, **Delete account** (if accounts exist), personalized ads off for players known to be children, and a consent prompt for ads in the EEA, UK and Switzerland. The policy promises these.
- [ ] If the app shows AdMob ads, add `app-ads.txt` at the site root with the publisher line from AdMob, and set this site as the developer website on the store listing.
- [ ] For universal links, add `.well-known/apple-app-site-association` (the `.nojekyll` file is already here so GitHub Pages serves the `.well-known` folder).
- [ ] Have a lawyer review the Privacy Policy and Terms of Use, including the governing-law clause.
