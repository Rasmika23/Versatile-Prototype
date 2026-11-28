# Versatile Prototype

A clickable demo of the new **versatile.lk** website. It runs on your own computer, in your web browser. Nothing is published online, and the forms don't send anything.

You need to set it up **once** on each computer (about 10 minutes). After that, opening it again takes about a minute.

---

## Part 1: One-time setup

### Step 1: Install Node.js

Node.js is the free program that runs the prototype.

1. Go to **https://nodejs.org**
2. Download the version marked **LTS** (the recommended one).
3. Open the downloaded file and click **Next** through the installer, keeping all the default options.
4. When it finishes, **restart the computer**.

### Step 2: Install pnpm

pnpm is a small helper that downloads everything the prototype needs.

1. Open a terminal:
   - **Windows:** press the **Start** button, type **Terminal**, and press **Enter**.
   - **Mac:** press **Cmd + Space**, type **Terminal**, and press **Enter**.
2. Copy this line, paste it into the terminal window, and press **Enter**:

   ```
   npm install -g pnpm
   ```

3. Wait until you can type again. If you see some yellow "warn" lines, that's normal.

### Step 3: Copy the prototype folder onto the computer

Copy the `versatile-prototype` folder onto the computer from a USB stick, a shared drive or a zip file. Your Desktop is fine.

> **Tip:** if the folder you're copying contains **`node_modules`** or **`dist`** folders, you can leave them out. They're big, and the next step recreates them.

### Step 4: Download the prototype's parts

1. Open the `versatile-prototype` folder in File Explorer (Windows) or Finder (Mac).
2. Open a terminal **inside that folder**:
   - **Windows:** right-click an empty space inside the folder and choose **Open in Terminal**.
   - **Mac:** right-click the folder itself and choose **New Terminal at Folder**.
3. Type this and press **Enter**:

   ```
   pnpm install
   ```

4. Wait until you see **Done**. It can take a few minutes the first time.

Setup is finished.

---

## Part 2: Opening the prototype (every time)

1. Open a terminal **inside the `versatile-prototype` folder** (see Step 4, point 2).
2. Type these two lines, pressing **Enter** after each one:

   ```
   pnpm build
   ```
   ```
   pnpm preview
   ```

3. Open your web browser (Chrome is recommended) and go to:

   **http://localhost:4321**

The website is now running. **Keep the terminal window open** while you use it. If you close the terminal, the website stops.

### When you're finished

Click the terminal window and press **Ctrl + C**, or just close the window.

---

## Handy tips for the demo

| To do this | Go to this address |
|---|---|
| Open the home page | http://localhost:4321 |
| Watch the opening animation again | http://localhost:4321/?intro |
| See the calmer version with less motion | http://localhost:4321/?motion=reduced |
| Open the land listings | http://localhost:4321/land |

- **Check it on a phone screen without a phone:** in Chrome, press **F12**, then press **Ctrl + Shift + M** (Mac: **Cmd + Shift + M**) and pick a phone from the list at the top. Press **F12** again to go back.
- **The small dark bar at the bottom of the page** is a developer tool that only appears in this preview. It won't be on the real website.

---

## If something goes wrong

**"No package.json found"**
The terminal isn't inside the right folder. Close it and open a new terminal **inside the `versatile-prototype` folder** (Step 4, point 2).

**"pnpm is not recognized" or "command not found: pnpm"**
Step 2 didn't finish. Restart the computer and do Step 2 again.

**"running scripts is disabled on this system" (Windows)**
Paste this into the terminal, press **Enter**, type **Y** if it asks, and then try again:
```
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

**"Another astro preview server is already running"**
The prototype is already open from an earlier time. Just go to **http://localhost:4321** in your browser.

**"An Application Control policy has blocked this file" (Windows)**
This prototype is already set up to work around this Windows security feature. Make sure you ran `pnpm install` inside the folder (Step 4). **Don't turn off Smart App Control**: once it's off, Windows can't turn it back on without resetting the computer.

**The page looks old after a change**
Press **Ctrl + C** in the terminal, then run `pnpm build` and `pnpm preview` again, and refresh the browser.

**Still stuck?** Take a screenshot of the terminal window and send it to the InnoLabs team.

---

## For the InnoLabs team

- **Stack:** Astro 7 (static output), Tailwind CSS v4, Lenis smooth scroll, and a hand-written spring animation engine in `src/scripts/motion.ts`. All content is mock data in `src/data/prototype.ts`.
- **Package manager:** pnpm, pinned in `package.json`. `pnpm-workspace.yaml` also installs the WebAssembly build of the Astro compiler, because Windows Smart App Control blocks the native one.
- **Hero image:** `src/assets/hero.jpg`. To switch back to the drawn illustration, set `HERO_PHOTO = false` in `src/pages/index.astro`.
- **Live development:** `pnpm dev` runs a dev server with live reload, and `pnpm check` type-checks the project.
- **Reduced motion:** for the demo, the prototype ignores the computer's "reduce motion" setting (`RESPECT_OS_REDUCED_MOTION = false` in `src/layouts/BaseLayout.astro`). Set it to `true` before going live.
