# Night Drift

A low-poly drift racing game that runs as a **Telegram Mini App**. Every race is a long point-to-point **sprint** (about 3.5 km) through one of four seasons. Race solo against 3 AI drivers, or online against **up to 6 players**.

- 4 season maps:
  - **Spring – Sakura Pass:** cherry blossom trees and falling petals
  - **Summer – Grand Canyon:** red-rock mesas, stepped canyon walls, saguaro cacti and blowing dust
  - **Autumn – Maple Valley:** red, orange and yellow maples with leaves falling and covering the road
  - **Winter – Frost Ridge:** snowing, snowy pines and guardrails
- Drift sound made in the browser (no audio files): engine with gear changes, tyre screech, gravel, crashes and countdown beeps. Tap the speaker button on the main menu to turn it off
- 6 drift cars, each its own 3D model: Hachi (free), Hayate R, Kaminari FC, Dustrunner 2, Stallion GT and Tsukuba IV
- 14 paint colours and 4 upgrades per car (Engine, Turbo, Tyres, Angle kit), each with 5 levels
- Drift scoring with a **TANDEM ×2** bonus when you drift close to another car
- Graphics settings: High (shadows, glow, reflections) or Low (for weaker phones)
- Progress is saved to Telegram CloudStorage, so it follows the player to other devices

The server is a single file (`server.js`) with **no dependencies**. It serves the game and runs the WebSocket rooms.

## Game modes

Race (3 rivals) · Drift Challenge (90 s score attack with medals) · Time Attack (with a ghost of your record run) · Touge Battle (1 v 1, first to the finish or 200 m ahead) · Survival (drifts, near misses and perfect drifts add time) · Police Chase (reach the finish before the busted meter fills).
After any race: **Watch replay** (TV, chase and orbit cameras, seek bar) and **Photo mode** (free camera; the photo opens full screen to save).

## Maps and weather

Spring, Summer, Autumn, Winter, Neon City, Tokyo Streets, Abandoned Factory, Coastal Highway, Volcano Road, Underground Parking.
Weather per race: map default, clear, rain (wet reflective road, less grip), fog, snow (less grip). Indoors stays dry.

## Garage

Rarity (Common → Legendary), 360° view (drag / pinch), rev button, lights. Parts per car: paint finish, rims, spoiler, bumpers & body kit, headlights, tail lights, window tint, underglow, exhaust (changes the engine sound), stickers. Tap a part to try it, tap again to buy. Other players see your parts online.

## Driving and scoring

- **Drift**: steer hard, pull the handbrake (HB / Space), or flick left-right. Counter-steer to hold the angle; holding the car past ~60° spins it out.
- **Chains and combos**: drifts linked within 2.2 s form a chain; each linked drift adds ×0.5 to the multiplier (up to ×5). The chain is banked when it times out and lost on a wall hit, bump, spin or going off road.
- **Bonuses**: PERFECT DRIFT (a steady 24–56° slide for 2 s or more), CLOSE TO WALL (rear within half a metre of the rail mid-drift), NEAR MISS (pass another car within about a metre without touching), TANDEM ×2.
- **Nitro (N₂O / Shift)**: the ring fills while drifting and from bonuses; hold to boost.
- **Controls** (menu chip or pause menu): touch buttons, on-screen steering wheel, or tilt (gyroscope).

## Walkie-talkie, horn, lights, camera

In a race the buttons on the right (icons in `public/img/`) are: camera (C), headlights (L), horn (hold, H) and walkie-talkie (hold to talk, T).
The walkie-talkie works in online races: the first press asks for microphone permission, then your voice goes to everyone in the room
(16 kHz µ-law over the game's WebSocket, about 16 KB/s while talking) and plays with a radio filter. The server relays it only inside a running race.

## Run it on your computer

```bash
node server.js
# open http://localhost:3000
```

You need Node 18 or newer. There is nothing to install with npm.

## Deploy (GitHub + Render)

1. Create a new GitHub repository and upload every file from this folder, keeping the folder structure.
2. On [render.com](https://render.com), click **New → Web Service** and connect the repository.
   - Runtime: **Node**
   - Build command: `echo ok`
   - Start command: `node server.js`
   - Or choose **New → Blueprint** and Render will read `render.yaml` for you.
3. When it finishes deploying you get a URL like `https://night-drift.onrender.com`. Open it in a browser to check the game loads.

## Make it a Telegram Mini App

1. In Telegram, open **@BotFather** and send `/newbot` (or use an existing bot).
2. Send `/newapp`, choose your bot and fill in the title and description. For **Web App URL**, paste your Render URL. Choose a short name, for example `drift`.
3. BotFather gives you a link like `https://t.me/YourBot/drift`.
4. In Render, open the service and go to **Environment**. Add `BOT_APP_URL` = `https://t.me/YourBot/drift` and save. The service redeploys.
   This setting makes the in-game **Invite friends** button send a link that opens the game straight into your room (`?startapp=ROOMCODE`).
5. Optional: in BotFather use `/setmenubutton` so the game opens from the bot's menu button.

## How online play works

- **Find random opponent** searches for other drivers. Once 2 are found it waits 8 more seconds for others (up to 6), then the race starts by itself on a random map. With 6 drivers it starts right away.
- **Create private room** gives you a 4-letter code. Share it, or tap **Invite friends**.
- The host picks the map and taps **Start race**. After the first driver crosses the finish line, everyone else has 40 seconds to finish.
- The first driver across the line wins. Drifting earns points, which turn into coins, plus a bonus for 1st to 6th place.

Render's free plan puts the server to sleep after about 15 minutes with no visitors. The first visit after that takes 30–60 seconds while it wakes up.

## Controls

- Hold the left or right side of the screen to steer. The car accelerates by itself.
- Steer hard at speed to start a drift. Let go to straighten out.
- On a computer, use the arrow keys or A/D. Space is the handbrake.

## Project files

```
server.js          web server + WebSocket rooms (no dependencies)
render.yaml        Render blueprint
public/index.html  screens and HUD
public/css/        styles
public/js/main.js  game loop, menus, garage, online flow, Telegram integration
public/js/world.js tracks, scenery, lighting, smoke and skid marks
public/js/cars.js  car list, upgrades and car models (bodies built from cross-sections)
public/js/garage.js the garage workshop scene shown behind the menus
public/js/physics.js drift physics
public/js/net.js   WebSocket client
public/js/audio.js engine and drift sounds (Web Audio)
public/js/store.js save data (Telegram CloudStorage + localStorage)
```

To make changes: car stats and prices are in `CARS` in `cars.js`, and map colours are in `THEMES` in `world.js`.

## Credits

Car models (all [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/), recoloured, re-scaled, colours baked into one texture and wheels separated for the game):

- ["Toyota AE86 LOW POLY"](https://sketchfab.com/3d-models/toyota-ae86-low-poly-eddfeae1992d425c895cad821485b444) by [IvOfficial](https://sketchfab.com/IvOfficial) → `public/models/ae86.glb` (Hachi)
- ["1997 BMW M3- Low Poly"](https://sketchfab.com/3d-models/1997-bmw-m3-low-poly-2ab3cfcf51ce4ac8a81beb1b6f5d7cc0) by [Poly-On](https://sketchfab.com/Poly-On) → `public/models/m3.glb` (Kaiser M)
- ["Mazda RX7 Stylised"](https://sketchfab.com/3d-models/mazda-rx7-stylised-898e9be8c8964f6298188a2901216e80) by [SheldonJ99](https://sketchfab.com/sheldonj99) → `public/models/rx7.glb` (Kaminari FD)
- ["Classic Muscle car"](https://sketchfab.com/3d-models/classic-muscle-car-641efc889e5f4543bae51d0922e6f4b3) by [Lexyc16](https://sketchfab.com/Lexyc16) → `public/models/muscle.glb` (Rumble 70)
- ["Skyline Nissan R32 Low Poly"](https://sketchfab.com/3d-models/skyline-nissan-r32-low-poly-cd952c00073a40c9822fa3a3d1e08965) by [MR-CARAMBA](https://sketchfab.com/MR-CARAMBA) → `public/models/r32.glb` (Ryujin R)
- ["Lancer 10 EVO"](https://sketchfab.com/3d-models/lancer-10-evo-ebb534047d6940cfa612e90c2c7c9447) by [MR-CARAMBA](https://sketchfab.com/MR-CARAMBA) → `public/models/evo.glb` (Tsukuba X)

Each car has its own file. The files are prepared once with `tools/prep6.py` (uses `prep_car.py` and `prep_atlas.py`) (body + four wheels, facing forward, real length). If a model file is missing, that car falls back to the AE86 model or the built-in car bodies.


## Walkie-talkie through LiveKit Cloud (optional)
Set these three on Render (service → Environment) and redeploy:

| Variable | Where to find it |
|---|---|
| `LIVEKIT_URL` | LiveKit Cloud → your project → Settings (starts with `wss://`) |
| `LIVEKIT_API_KEY` | LiveKit Cloud → Settings → Keys (starts with `API`) |
| `LIVEKIT_API_SECRET` | shown once when the key is created |

Never put the secret in the code or on GitHub. The server uses it to sign a 2-hour pass for each racer, for their own race's voice room only, with microphone-only rights.
In an online race everyone joins the voice room at the start; holding the walkie-talkie button turns your mic on.
Without these variables (or if LiveKit can't be reached) the walkie-talkie falls back to the game's own WebSocket voice.
