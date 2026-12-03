# MINAH TECH

A React portfolio built with Vite, Tailwind CSS v4, Framer Motion, and Lucide. Firebase Authentication and Cloud Firestore power the public enquiry form and private admin inbox.

## Run And Build

```sh
npm install
npm run dev
npx tsc --noEmit
npm run build
npm run preview
```

The complete deployable site is in `dist/`. The existing Vite configuration bundles application code into the HTML; images and fonts remain optimized, locally served static files.

## Edit Content

| File                       | Content                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| `src/data/company.js`      | Company details, external logo, contact details, WhatsApp URL, and social URLs           |
| `src/data/projects.js`     | Completed projects, categories, copy, image paths, supplied technologies, and live links |
| `src/data/services.js`     | Six services, descriptions, expandable details, and deliverables                         |
| `src/data/testimonials.js` | Client-approved reviews and optional video testimonials                                  |
| `src/data/types.ts`        | Content schema and video format definitions                                              |

Only projects with `completed: true` appear. Technology lists are intentionally empty where the company did not supply them. Missing live URLs are never fabricated: project details open instead. Optional `caseStudyUrl` displays a real case study link when supplied.

Set `company.logo` to `/logo/your-logo.svg` or an external image URL to replace the built-in mark. If the external image fails, the built-in mark is restored.

Social profiles were not supplied. The footer identifies them as forthcoming, without fake or dead links. Add each real URL in `company.socials` to make it a live external link.

## Project Imagery

The Swag Shopping Mall, Sahara Enterprises, and AIRONIX images are authentic captures of the exact supplied public URLs. The billing project capture shows its public sign-in page only; no client data or credentials are used.

Al-Wafa Interiors, NMF Global Services, and Growmore Edtechnologies use labeled illustrative photography, not fabricated project screenshots or claims about client premises. Both image alt text and the details dialog explain this. Replace the image path, alt text, and `imageType: 'screenshot'` when actual screenshots are approved. Optional `imageSmall` supplies a 700-pixel responsive variant. Source captures and photos are preserved outside the published image directory in `assets/source-images/`.

Photography credits (Pexels):

- Al-Wafa illustrative cover: Hello Pipcke, photo 20285350, https://www.pexels.com/photo/interior-design-of-living-room-20285350/
- NMF illustrative cover: Zulfugar Karimov, photo 33719779, https://www.pexels.com/photo/modern-building-with-green-foliage-contrast-33719779/
- Growmore illustrative cover: Marcus Lenk, photo 18587779, https://www.pexels.com/photo/modern-library-interior-18587779/

`scripts/capture-projects.mjs` can refresh public captures. `scripts/optimize-images.mjs` produces WebP images and smaller variants from the sources. Do not use generated mockups in place of real screenshots.

## Publish Genuine Testimonials

The review array is empty by design. A professional empty state appears until real reviews are added. Only reviews marked `approved: true`, with a client name and review text, are published. The following is a schema, not a testimonial:

```js
export const testimonials = [
  {
    id: "UNIQUE_ID",
    name: "CLIENT_APPROVED_NAME",
    company: "CLIENT_COMPANY",
    review: "EXACT_CLIENT_APPROVED_REVIEW",
    image: "/images/APPROVED_CLIENT_PHOTO.webp", // Optional.
    approved: false, // Change only after permission to publish.
    video: {
      // Omit the whole object for a text-only review.
      type: "mp4", // Or 'youtube' or 'vimeo'.
      url: "/videos/APPROVED_TESTIMONIAL.mp4",
      thumbnail: "/images/APPROVED_VIDEO_THUMBNAIL.webp",
      captions: "/videos/APPROVED_CAPTIONS.vtt", // Optional MP4 captions.
    },
  },
];
```

YouTube watch, short, and embed URLs and Vimeo video URLs are normalized to their official embeds. Videos load only when selected. MP4 supports native controls and WebVTT captions. Review text is available alongside the player. Dialogs have keyboard focus management, Escape dismissal, and scroll locking. Only use media you have permission to publish.

## Contact Form

The form validates enquiries and stores them in the Firebase project's `messages` collection. A success message appears only after Firestore accepts the write; if it fails, the visitor's entries remain available to retry, with an email fallback.

The private inbox is available at `/admin`. It uses Google sign-in, requires the verified admin email configured in `src/lib/firebase.ts`, and displays the latest 100 enquiries. Firestore Security Rules independently restrict reads and message updates/deletions to that verified account; public users can only create validated enquiry documents. Keep the admin email in `src/lib/firebase.ts` and `firestore.rules` in sync.

### Firebase setup and deployment

The client Firebase configuration in `src/lib/firebase.ts` is a public web-app configuration, not a server credential. Do not put service-account keys in the website. In the Firebase Console for the configured project:

1. Create/enable Cloud Firestore.
2. Enable Google as a Firebase Authentication provider.
3. Add `minahtech-official.vercel.app` and any custom production domain to Authentication's authorized domains. Add `localhost` for local development; Vercel preview deployment hostnames must also be authorized if signing in from previews.
4. Ensure the configured admin Google account uses the matching verified email.

After signing in to the Firebase CLI with an account that can deploy to the project, deploy the Hosting app and rules together:

```sh
firebase login
firebase use minah-tech-f4fda
npm run build
firebase deploy --only hosting,firestore:rules
```

Do not deploy the rules before enabling Firestore and confirming the authorized admin email. Automated browser tests exercise validation and the protected admin sign-in screen; configure Firebase and verify a real submission and inbox read in the project before announcing live collection.

## Deployment

- Vercel: import the repository. `vercel.json` defines the build and output directory.
- Netlify: import the repository or deploy `dist/`. Build settings and cache headers are in `netlify.toml`.
- Firebase Hosting: follow the Firebase setup and deployment steps above. `firebase.json` serves the built site and rewrites `/admin` to the app.

Public-site navigation uses same-page anchors; Firebase Hosting rewrites `/admin` to the app entry point. Do not deploy source assets or the whole repository in place of `dist/`.

## SEO And Accessibility

The site includes self-hosted fonts, WebP project imagery, responsive image variants, semantic sections, accessible labels, form errors, reduced-motion support, focus-visible styles, a skip link, SVG and PNG favicons, an Open Graph image, Organization JSON-LD, `robots.txt`, and `sitemap.xml`.

If the domain or company details change, update `index.html`, `public/robots.txt`, `public/sitemap.xml`, and `src/data/company.js` together. Replace the OG image when changing the brand.

## Browser Checks

```sh
npx playwright install --with-deps chromium
npx playwright test
```

Tests cover project filters, dialogs, navigation, mobile overflow, service selection, required fields, email and phone validation, the protected admin sign-in screen, video/carousel fixtures, and automated axe accessibility checks. Browser tests do not submit real enquiries or verify live Firebase rules.
