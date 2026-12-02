# Restaurant ad screen prototype

By Ammar Belal

A full-screen web page that rotates 3 ads, changes them by time of day (morning, lunch, evening) and keeps playing without internet.

## Run

Serve the folder over HTTP (any static host works), then open `index.html` on the TV or Android browser.

    npx serve .
    # or: python3 -m http.server 8080

The service worker caches every file after the first load, so the screen keeps working offline. It needs HTTPS or localhost.

## Edit ads

- From a file: edit `ads.json` (name, price, image per period).
- From the page: tap the gear icon at the top corner. Edits are saved in the browser on that device.

## Time periods

Morning 6:00 to 11:00, lunch 11:00 to 17:00, evening after 17:00 (device clock).

Sample dishes, prices and AI-generated photos are placeholders.
