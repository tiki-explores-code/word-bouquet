# Word Bouquet

A digital flower bouquet you can gift to someone special. Each flower in the bouquet holds a personal note — the recipient clicks them one by one to reveal messages from friends and family.

**[Live demo](https://tiki-explores-code.github.io/word-bouquet/)**

---

## How it works

1. The page opens with a letter the recipient clicks to dismiss
2. A bouquet of flowers is revealed — one flower per note
3. Clicking a flower opens a card showing the note
4. A confetti burst of a custom photo celebrates each opened flower

---

## Making it your own

### Step 1 — Fork this repository

Click **Fork** at the top right of this page, then clone your fork:

```bash
git clone https://github.com/YOUR_USERNAME/word-bouquet.git
cd word-bouquet
```

### Step 2 — Replace the assets

Swap out the files in `assets/` with your own. The filenames don't matter as long as you update `config.js` to match.

| File | What it is |
|------|-----------|
| `assets/img/letter.png` | The letter shown on the opening screen |
| `assets/img/cursorbase.png` | Custom cursor — hand at rest |
| `assets/img/cursorclick.png` | Custom cursor — hand clicking |
| `assets/img/liam.jpg` | Photo used for the confetti burst when a flower is opened — replace with your recipient's photo |
| `assets/txt/notes.csv` | The messages, one per row (see format below) |

### Step 3 — Edit `config.js`

This is the only file you need to edit. Open it and update the values:

```js
var CONFIG = {
  recipientName: "Alex",
  completionMessage: "All flowers opened! Happy Birthday Alex! 🎉",

  letterImage:   "assets/img/letter.png",
  cursorBase:    "assets/img/cursorbase.png",
  cursorClick:   "assets/img/cursorclick.png",
  confettiImage: "assets/img/alex.jpg",
  notesCSV:      "assets/txt/notes.csv"
};
```

### Step 4 — Prepare your notes CSV

The CSV must have two columns with a header row:

```
"Timestamp","Message"
"2024/01/01 12:00:00","Your first note here"
"2024/01/01 12:01:00","Another note here"
```

**Tip:** The easiest way to collect notes is with a **Google Form** with a single short-answer question. Once submissions are in, go to the form's linked Google Sheet → File → Download → CSV. Drop that file into `assets/txt/` and update the path in `config.js`.

Multi-line messages, emojis, and special characters are all supported.

### Step 5 — Deploy to GitHub Pages

```bash
git add .
git commit -m "Customize for my recipient"
git push
```

Then in your repo on GitHub: **Settings → Pages → Branch: main / (root) → Save**.

Your site will be live at `https://YOUR_USERNAME.github.io/word-bouquet/` within a minute.

---

## Customizing the flower images

The bouquet uses `flower1.png` through `flower8.png` from `assets/img/`. You can replace any of them with your own illustrations — just keep the same filenames, or update the `FLOWER_IMAGES` array at the top of `script.js`.

---

## Privacy

> **Can people see my assets if the repo is public?**

Yes — on a free GitHub account, everything in a public repo is visible to anyone, including your photos and CSV. A few options:

- **Upgrade to GitHub Pro (~$4/mo):** Lets you use GitHub Pages with a *private* repo, so the source files aren't browseable.
- **Use Netlify (free):** Netlify can deploy a private GitHub repo to a public URL. Connect your private repo at [netlify.com](https://netlify.com) and it will publish the site without exposing the source.
- **Accept it as-is:** The files are technically public but not prominently surfaced — someone would have to know to look for them.
