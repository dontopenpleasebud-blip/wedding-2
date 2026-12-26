# Vennela · Telugu wedding invitation

## Open the invitation

Open `Vennela.html` from the downloaded ZIP for a self-contained copy. Use a current phone or desktop browser. Tap the music button to start the soundtrack. Tap either lake several times to make crossing ripples. Tap a hanging lantern at the entrance for a chime. In the 3D scene, the lantern brightens and swings on its own chain. Tap the brass bells on the mandapam arch to ring them. Open the menu to switch bell and water sounds on or off independently of music. The preference is saved in browsers that allow local storage.

## Run the editable version

1. Extract the ZIP and install Node.js 20 or later if you do not have it.
2. Open a terminal in the folder containing `package.json`.
3. Run `npm start` and open [http://127.0.0.1:3000/](http://127.0.0.1:3000/).
4. Make your edits in `dist`, save and refresh. Press Ctrl+C to stop the server.

The Three.js bundle, fonts, music and artwork are included. Running the website and making a single-file copy require no package installation. If port 3000 is in use, run `npm start -- 3030` and use port 3030.

## Replace the photos

Use `dist/photos/`. Replace the corresponding file with the same name and format. You can also add a JPG, PNG or WebP under a different filename and update its path in `dist/wedding.js`. For example, set `portrait: 'photos/bhavya.jpg'` on the bride. File paths are case-sensitive and relative to `dist/index.html`. Use simple names with letters, numbers, hyphens or underscores.

| File | Where it appears | Recommended artwork |
| --- | --- | --- |
| `bride.webp` | Bride's portrait | Vertical, 2 by 3, face near the upper third |
| `groom.webp` | Groom's portrait | Vertical, 2 by 3, similar framing to the bride |
| `couple.webp` | Opening aisle | Vertical, full-length transparent PNG or WebP, feet near the bottom |
| `haldi.webp`, `sangeet.webp`, `wedding.webp`, `reception.webp` | Event rows | Square transparent illustrations. Add `framed: true` inside an event to show an ordinary photo in a round frame |

Changing an extension does not convert an image. If your picture is a JPEG, keep the JPEG extension and update its path. Replace old demo photos before publishing a personalized copy.

## Edit the invitation

Open `dist/wedding.js` in a code editor. Keep both languages in each pair, Telugu first and English second. Save as UTF-8. Use double quotes around a line containing an apostrophe, or escape the apostrophe with a backslash.

| Setting | What to change |
| --- | --- |
| `bride` and `groom` | Names, portraits, parents, contact names and numbers. The calligraphy in the entrance and signature uses the English names. |
| `text` | Opening title, prayer, invitation message, section titles, RSVP, farewell and శుభమస్తు. Edit the city in the English invitation and farewell if you change location. |
| `city`, `venue`, `address` | Telugu and English venue details. For an exact entrance pin, paste its full HTTPS map link into `mapLink`. |
| `events` | Use a unique `id` for each event. Keep `wedding` for the main ceremony. Its `start` sets the opening date and ceremony time. The example `2027-02-14T15:00:00+05:30` is 14 February 2027 at 3 PM in India. `minutes` sets the duration. |
| `demoContacts` | Leave this true until you enter real phone numbers, including the international prefix, such as +91 followed by 10 digits. Use digits without spaces after the plus sign and then set this to false. |
| `defaultLight` | Choose `night`, `dawn`, `day`, `dusk` or `auto`. Auto follows the viewer's local time. |
| `defaultLanguage` | Set `te` or `en`. A guest's saved choice takes priority. For a test, append `?lang=en&light=dusk` to the local address. |
| `music` | Path to a locally supplied recording you have permission to use. |

The RSVP form lets guests review a reply and open WhatsApp. The guest chooses whether to send it. There is no central RSVP database. While demo contacts are enabled, calls are disabled and guests can select their own WhatsApp contact. No message is automatically sent.

The remaining interface labels are in `dist/main.js`. The document metadata and social description are in `dist/index.html`. If you host your own copy, change the preview title, description, `og:image` URL and `dist/assets/share.jpg`. Check your links and calendar files before inviting guests.

## Export your edits

Run `npm run standalone` in the project folder. It recreates `Vennela.html` with your current text, referenced pictures, sounds and models embedded. Re-export after editing. A standalone file does not change when you edit the source folder. For web hosting, publish the **contents of `dist/`** to your static host with all paths intact. Use the local server to test the multi-file version because browser restrictions on local files can prevent WebGL textures from loading.

## Deploying to Vercel

Use the extracted **Vennela** folder containing `package.json` and `vercel.json` as the project root. The included settings build with `npm run build` and publish `dist`. Upload only the project source and static assets to your repository. The large offline `Vennela.html` is a separate export and can stay on your computer.

Vercel serves the static files. The phone or computer renders the interactive scene. A faster connection helps the invitation open sooner. GPU speed and the browser determine animation performance. For fast startup, resize replacement photographs to the display size and compress them to WebP. Test the deployed link inside the browser your guests will use, including a cold load over mobile data.

## Loading and motion

- The welcome reads the prayer and both names from `dist/wedding.js`. Its progress bar waits for the current scenery, photo and illustration decodes, fonts and first rendered entrance. The three alternate lighting scenes load on demand. A stalled request releases the welcome after 15 seconds. Broken portraits show an initial.
- The carpet, palace and invitation move in document coordinates with native scrolling. CSS scroll timelines animate the lettering, steps and sky where available. Older browsers receive a small transform update once per animation frame. No scroll smoothing library intercepts swipes.
- The cinematic entrance renders at up to 3× pixel density. At 1× density it uses supersampling to smooth fine edges. The drawing buffer respects the device's maximum texture and viewport size, with a total allocation of up to 15,728,640 pixels or 8,388,608 on memory-constrained devices. Slow frames adjust the animation rate while the resolution and model detail stay fixed. The renderer skips water and marble hidden under the aisle. Visible clouds, lanterns, petals, birds, fire and reflections keep advancing during swipes. The entrance sleeps when it is off screen, the tab is hidden or a dialog covers it. Data Saver and very low memory devices use the illustrated entrance with 2D moving water, as do browsers without WebGL 2. Append `?motion=light` to any invitation link to choose the lighter version on a phone with limited graphics performance. It uses animated layers for the sky, birds and canopy and keeps the two interactive brass bells above the mandapam.
- The invitation and Sumuhurtham peacocks follow the scroll position in both directions. The birds move within their own view timelines, keeping the text, edge and ornamental border fixed to the paper. Older browsers use the same keyframes with the scroll position supplied by `dist/motion.js`.
- Two instanced meshes draw the six hanging lanterns. The turned brass and glass are defined in `scene/models.js`. Edit their placement and wind response in `scene/royal.js`. The lightweight view uses `dist/assets/lanterns.webp` and `dist/assets/lanterns-m.webp`, rendered from the 3D canopy, with tap positions in `dist/motion.js`.
- System Reduce Motion shortens the welcome and removes the animated journey. Tap sounds remain separately controllable. Replace `dist/assets/bell.mp3` or `dist/assets/drop.mp3` to change the effects.
- For device checks, swipe down and back up through the doorway, then inspect the carpet junction at the crown. Both should stay attached when reversing direction. Switch to English and try the scene in portrait and landscape.

## Edit the ceremony arch

The carved bracket, fluted columns, hanging finials, canopy and separate brass bell are modeled in Blender. The browser loads the transparent renders in `dist/assets/portico.webp` and `dist/assets/pendant.webp` once. Each bell hangs from its own pivot. Tapping a bell adds a damped swing and a chime. The mandapam fire and stools continue to use Three.js.

The two WebP files are ready to use. To change the geometry or materials, edit `models/portico.py` and use Blender 4.3 in background mode from the project root.

```sh
blender -b --factory-startup -t 3 -P models/portico.py -- --output rendered --save-blend
```

That command writes editable Blender scenes and renders in `rendered/`. Copy the two updated WebP files into `dist/assets/`. Keep the transparent margins and the central chain pivot in place. Run `npm run standalone` to refresh the portable version. Blender is optional for running or deploying the website.

## For developers

This is a static HTML, CSS and JavaScript invitation with Three.js 0.174 and esbuild. For 3D source edits, run `npm ci` once, then `npm run build` after editing `scene/`. Run `npm test` to check the rendering budget, ripple timing and geometry, file serving, audio range requests, event data and assets. The build regenerates `dist/royal.min.js` only. Re-export the standalone copy after a build.

| Source | Purpose |
| --- | --- |
| `scene/royal.js` and `scene/models.js` | Entrance, blooming roses, hanging lanterns, flying birds, lamps and the embroidered aisle |
| `scene/surfaces.js`, `scene/ripples.js` and `scene/closing.js` | Shared lake shader, independent wave simulation, closing reflections, clouds, palace and aisle |
| `scene/budget.js` | Entrance resolution, hardware limits and adaptive frame timing |
| `dist/effects.js` | Overlapping tap sounds and mute setting |
| `scene/mandap.js` | Pelli peetalu, bells, fire, embers and the stepped copper altar in front of the illustrated mandapam |
| `dist/main.js` and `dist/motion.js` | Text rendering, articulated peacocks, calendar, music, RSVP, time of day, taps and scrolling |
| `dist/style.css` | Layout, typography, silk borders, peacock animation and responsive sizing |
| `dist/assets/` | Scenery, fallback renders, fonts, music and licenses |
| `scripts/` | Local HTTP server, single-file export and project tests |

The full scene uses WebGL 2. Browsers without it get the lightweight lake and still renders of the 3D decorations. Reduced motion disables ambient movement, animated scrolling and tap waves. The two landscape variants for each lighting mode are aligned to the lake horizon. If you replace scenery, preserve the shoreline in each image. The mandapam overlay uses a 1672 by 941 coordinate system. Refresh pre-rendered fallbacks when changing geometry or perspective.

The sample couple, portraits, schedule, family information and venue are for demonstration. The lake palace is an illustration. NTR, Tiro Telugu, Great Vibes and Cormorant Garamond are local fonts. Font and Three.js licenses are in `dist/assets/`.
