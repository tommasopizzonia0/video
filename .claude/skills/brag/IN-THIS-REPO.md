# /brag inside this video editor

This file is ours (tommasopizzonia0/video), not part of upstream /brag. It adapts /brag and
/brag-slim to this repo. Upstream rules (creative laws, tones, plan, privacy, poster, share copy)
all still apply; this file only changes *where the video is built* and *which tools check it*.
Where the two disagree, this file wins.

## Language

Tomm writes in Italian. On-screen text, share copy and your messages are in Italian unless he asks
for another language. Keep `brag-plan.md` in Italian too, so he can read it.

## Output

Deliverables go to `brag-output/` (or `brag-output-YYYY-MM-DD-HHmmss/`), which is gitignored, as
upstream says. Never commit renders.

## Build route: the Motion engine first

Default route: build the video as a **Motion composition** (`brag-output/brag.json`, assets in
`brag-output/media/` with paths relative to the JSON), not as a loose HTML page. Then the video
opens in the studio (`npm run dev`, `#motion` or `#live`) and Tomm, or Claude through the arrows,
can keep editing it after delivery. That is the point of having /brag inside the editor.

1. Read `docs/MOTION.md` and the `motion-video` skill before writing the comp.
2. The storyboard of `brag-plan.md` maps one-to-one onto `scenes` (keep a `comment` per scene with
   the beat of the plan it implements). Real UI: screenshots or exported frames of the product as
   `image`/`video` layers animated with the engine (push-ins, masks, `studio` for product shots),
   never a static pan over a flat screenshot.
3. Style skills that fit a brag: `/swiss-grid` (calm, editorial), `/hologram` (tech/spec),
   `/globe-arcs` (shipping, coverage), `/map-route` (from A to B).

Allowed exception: when the brag is about a codebase whose real React/HTML components should be
rendered live (for example this editor itself), use upstream's own route (brag-slim's browser
frames, or `/brag --full` with Hyperframes via `npx hyperframes`). Then put the resulting MP4 into a
small Motion comp as a `video` layer for the finishing (captions, mix, checks below), so the
delivery still passes through the editor.

## Sound

- Upstream's bundled music (`assets/music/`, CC BY 4.0 by Sascha Ende, ende.app) and SFX
  (`assets/sfx/`, Kenney, CC0, `.ogg`) work as Motion `audio` assets: copy the files you pick into
  `brag-output/media/`. If you use the music, put the credit line from `assets/music/README.md` in
  `share-copy.txt`.
- Beat grid: `npm run beats -- brag-output/media/<track>.mp3` gives a `beats` asset; give scenes
  `beats: n` and cut on a *stacco forte*. The cue presets in `assets/music/cues/` are a good
  second opinion for the bundled tracks.
- The engine's own synthesized `sfx` (`whoosh`, `impact`, `click`, …) need no files and no licence.
- For premium sound use the `real-sound` skill, and `earshot` to listen before you say how it sounds.
  Leave `mix.loudness` at -14 LUFS.

## Checks (replace upstream's "draw the bands on a still")

- `npm run render -- brag-output/brag.json --contact 24`: read the sheet for every scene.
- `npm run render -- brag-output/brag.json --still t1,t2`: mid-transition times taken from the
  timeline, as upstream asks.
- `npm run render -- brag-output/brag.json --check --platform reels` (or `tiktok`, `feed`,
  `youtube`): safe zones, text size, contrast, reading time, hook. Fix every ERRORE.
- Final: `npm run render -- brag-output/brag.json -o brag-output/brag.mp4`. Never call it ready
  while the spec report it prints lists a problem.

## Poster and frame 0

Pick the settled frame with `--still`, save it as `brag-output/brag.jpg`, then bake it into frame 0
of `brag.mp4` as upstream says (replace the frame, keep the duration and the audio).

## Websites and the network

Some sites (for example app-statera.it) are blocked from the cloud container. If a site will not
load there, use the browser on Tomm's PC, or ask him for screenshots, instead of inventing the UI.
Real people's data never goes in the video: use plausible placeholder names and say so in the plan.

## Updating /brag

`npm run brag:update` downloads the latest upstream release into `.claude/skills/brag` and
`.claude/skills/brag-slim`, keeps this file and re-adds the pointer line to it. Read the diff before
committing it.
