<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/d8ff87d4-8513-4c5f-adc2-f1ec6967aa93

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
    `npm install`
2. Add Sightengine credentials to `.env.local`:
    `SIGHTENGINE_API_USER="your_sightengine_api_user"`
    `SIGHTENGINE_API_SECRET="your_sightengine_api_secret"`
    Keep these server keys private; do not commit them.
3. Run the app:
    `npm run dev`

Image/video and audio files are sent to Sightengine's detection model. PDFs can be submitted, but are marked for human review because this integration does not extract PDF text for automated text detection.

Image/video and audio files are sent to Hive's corresponding detector. PDFs can be submitted, but are marked for human review because this integration does not extract PDF text for Hive's AI-text detector.


## Interface redesign notes ("Aegis Glass")

Visual layer only - no feature logic, API route, type or storage code was changed.

- `app/globals.css` - design system: glassmorphism surfaces, aurora/grid/noise background, neon focus states, animations, reduced-motion support.
- `components/landing/` - new: `AuroraBackground` (cursor-reactive trust-network canvas), `Hero` + `AegisShield` (animated SVG shield, live stat counters), `TrustMarquee`, `ProtocolFlow` (5-stage pipeline + animated routing map), `FeatureGrid` (spotlight cards), `hooks` (count-up, scroll reveal).
- `TopNav`, `PanicButton`, footer authority gateway, toast - restyled.
- `StudentPortal` - sticky filing progress rail, numbered steps, radar-style forensic scan animation, upgraded evidence dropzone.
- `DirectorPortal` - new live case-pipeline donut chart in Analytics.

Fonts (Space Grotesk, Inter, JetBrains Mono) load from Google Fonts; the app falls back to system fonts offline.


### Colour theme
Sage palette: #5C7057, #89A482, #ACC5A6, #D1EDD3 on a deep forest base. Colours are remapped centrally via `@theme` in `app/globals.css`; rose/amber are kept for danger/warning states.
