# ZIYAARA Quran Sharif

The Holy Quran as a realistic digital book: Arabic, Roman English, Roman Hinglish and an English translation, laid out page for page on the 604-page Madinah Mushaf.

It is a plain static website. There is nothing to install and nothing to build.

![ZIYAARA](assets/brand/ziyaara-logo.svg)

## Put it on GitHub Pages

### In the browser, without any tools

1. Sign in to GitHub and create a new repository, for example `ziyaara-quran`. Set it to **Public** (free accounts can only publish public repositories).
2. In the new repository choose **uploading an existing file**.
3. Open the unzipped `ziyaara-quran` folder on your computer, select **everything inside it**, and drag it on to the page. `index.html` must be at the top level of the repository, not inside another folder.
4. Press **Commit changes**.
5. Open **Settings**, then **Pages**. Under **Build and deployment** choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and press **Save**.
6. After a minute or two the address appears on the same page: `https://YOUR-NAME.github.io/ziyaara-quran/`

### With Git

```bash
cd ziyaara-quran
git init -b main
git add .
git commit -m "ZIYAARA Quran Sharif"
git remote add origin https://github.com/YOUR-NAME/ziyaara-quran.git
git push -u origin main
```

Then do step 5 above.

## Try it on your computer

```bash
cd ziyaara-quran
python3 -m http.server 8000
```

Open `http://localhost:8000`. Double-clicking `index.html` also works, but the offline copy and installing as an app need a web address.

## After you publish: a short check

- The loading emblem appears, then the closed book.
- Opening the book plays the Bismillah, and pages turn with sound.
- **Listen** recites an ayah (this needs internet).
- **Settings, Background** shows seven scenes, and your own picture is still there after a reload.
- On a phone, *Add to Home Screen* shows the ZIYAARA emblem.

## What is where

```
index.html                 the page itself
404.html                   shown for a wrong address
manifest.webmanifest       name, colours and icons when installed as an app
service-worker.js          keeps a copy for reading without internet
favicon.ico
assets/
  css/                     style.css (interface), fonts.css
  js/                      one file per part of the application, loaded in number order
  fonts/                   fonts, with their licences
  audio/                   Bismillah and page-turning sounds
  images/backgrounds/      background scenes and their small previews
  icons/                   app icons, favicon, sharing picture
  brand/                   the ZIYAARA logo in every version
data/                      the Quran text, one file per script or translation
CREDITS.md                 sources and licences
```

## Changing things

**After changing any file, also change `VERSION` at the top of `service-worker.js`.** Otherwise returning readers keep the old copy.

- **Text:** the files in `data/` hold one surah per line. Do not alter the Arabic without checking it against a printed Mushaf.
- **A new background:** add `name.webp` (about 1920 x 1080) and `name-thumb.webp` (360 x 202) to `assets/images/backgrounds/`, then add one line to `SCENES` in `assets/js/21-background.js`.
- **The default background:** change `BG_DEFAULT` in the same file.
- **A reciter:** add a line to `RECITERS` in `assets/js/17-recitation.js`.
- **Colours:** the first lines of `assets/css/style.css`.
- **The sharing picture:** some apps need a full address. In `index.html`, change `og:image` to `https://YOUR-NAME.github.io/ziyaara-quran/assets/icons/share.jpg`.

## Privacy

Reading position, bookmarks and settings stay in the reader's own browser. So do pictures added as backgrounds. Only the **Listen** recitation contacts another website, everyayah.com, with cdn.islamic.network as a reserve.

## Browsers

Current versions of Chrome, Edge, Safari and Firefox, on desktop, tablet and phone.
