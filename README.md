# RentLens

Landing page for RentLens, a browser for City of Toronto RentSafeTO apartment building evaluations. It's a static site (`index.html`, `styles.css`, `app.js`) with no build step. Leaflet 1.9.4 loads from unpkg with SRI.

Run locally: `python -m http.server` and open http://localhost:8000. Dashboard: https://rentlens-pi.vercel.app/

## Data sources
- Example scores, evaluation dates, elevator categories and distances: City of Toronto Apartment Building Evaluations, records as of 5 Dec 2026, under the Open Government Licence – Toronto. The distances are the dashboard's recorded values.
- Marker positions come from OpenStreetMap (ODbL), geocoded through Nominatim: 177 Mutual way/70079303, 40 Gerrard E way/30979352, 392 Sherbourne way/33405961, 269 Jarvis way/35160059. The Gerrard & Jarvis centre is node/29603394.
- `assets/55-triller-ave-march-2026.jpg`: photo by Qviri, March 2026, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:55_Triller_Avenue_seen_from_Callender_parking_lot,_March_2026.jpg. This 960px resize, and the crop shown on the page, are shared under CC BY-SA 4.0.
