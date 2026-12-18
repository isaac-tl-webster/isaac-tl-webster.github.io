# My personal research site

A nature-themed (greens, ferns, butterflies, bees, ladybugs) static site for GitHub Pages. No build step, no dependencies.

## Files

- `index.html` – all the content and SVG art
- `style.css` – colors live in the `:root` variables at the top
- `script.js` – mobile menu, scroll reveal, nav highlighting, ladybug easter egg

## Make it yours

Search `index.html` for anything in `[square brackets]` or "Your Name" and replace it. To add a photo, create an `images/` folder, drop in `me.jpg`, and replace the `.portrait` placeholder `<div>` with:

```html
<div class="portrait"><img src="images/me.jpg" alt="Photo of Your Name"></div>
```

## Photos

Make an `images` folder on your computer, in the same folder as `index.html`, with one subfolder per page: `power-lab`, `ires`, `holgerson-lab`, `teaching-mentorship`, `other-experiences`. Put files named `photo-1.jpg`, `photo-2.jpg`, ... in each. Push the `images` folder to GitHub along with everything else.

## Publish on GitHub Pages

1. Create a repo named `your-username.github.io` (exactly, with your GitHub username).
2. Put these files in the repo root and push to `main`.
3. In the repo, go to **Settings → Pages**, set the source to **Deploy from a branch → main / (root)**.
4. After a minute or two the site is live at `https://your-username.github.io`.

To preview locally, open `index.html` in a browser, or run `python3 -m http.server` in this folder.
