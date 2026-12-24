# Plan: Add "Happy Birthday Mayiluuu" on a wall

## Goal
Render "Happy Birthday Mayiluuu" at the top of a wall where no picture exists.

## Decisions
- Wall: front (S) wall, top region (no existing pictures there), centered (offset 0).
- Vertical position: y ≈ 3.9 (near ceiling, above the existing pictures at y=1.9).
- Form: wide banner (4.0 × 0.9), static display (no click/focus interaction).
- Custom canvas texture `birthdayTexture()` matching banner aspect ratio.

## Changes (game.js)
1. Add `birthdayTexture()` returning `THREE.CanvasTexture` (~1000×225) with festive background and centered "Happy Birthday Mayiluuu" text.
2. In `buildPicture`, support optional `p.y` to override vertical position (default 1.9).
3. In `buildPicture`, if `p.birthday` is true, use `birthdayTexture()` instead of `loadPictureTexture`, and skip click-focus registration (or leave group out of pictureGroups). Since static, do not push to `pictureGroups`/`flyingGroups`.
4. Add PICTURES entry:
   - title: "Happy Birthday Mayiluuu"
   - artist: ""
   - wall: "S"
   - offset: 0
   - y: 3.9
   - size: [4.0, 0.9]
   - birthday: true
   - audio: null

## Edge cases
- Static banner not in pictureGroups → not hoverable/clickable, no audio.
- Texture colorSpace SRGB.
- Top placement avoids overlap with existing pictures and bench.

## Validation
- Serve locally; confirm banner renders high on front wall with readable text.
- No console errors; no interaction attempted.
