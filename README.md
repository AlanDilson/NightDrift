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

Car models (all [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/), recoloured, re-scaled and with wheels separated for the game):

- ["Toyota Corolla AE86 – Super Drift 3D"](https://sketchfab.com/3d-models/toyota-corolla-ae86-super-drift-3d-911e87b9ffbd4d6fa76a5f4475394f27) by [Aeroux Games 3D](https://sketchfab.com/aerouxgames) → `public/models/car.glb` (Hachi)
- ["Honda Civic EK9 – Super Drift 2"](https://sketchfab.com/3d-models/honda-civic-ek9-super-drift-2-f683404c03b54507a5449467b33b109b) by [Aeroux](https://sketchfab.com/aeroux) → `public/models/hayate.glb` (Hayate R)
- ["Mazda RX-7 FC (Tuned) – Super Drift 3D"](https://sketchfab.com/3d-models/mazda-rx-7-fc-tuned-super-drift-3d-f4c7078d864d453b89e1d1c2245715e9) by [Aeroux](https://sketchfab.com/aeroux) → `public/models/rotor.glb` (Kaminari FC)
- ["Ford Escort MK2 Rally Car – Super Rally 3D"](https://sketchfab.com/3d-models/ford-escort-mk2-rally-car-super-rally-3d-3dbdea3e316b4cbda042b76c17f6990b) by [Aeroux](https://sketchfab.com/aeroux) → `public/models/dustrunner.glb` (Dustrunner 2)
- ["Ford Mustang GT 2005"](https://sketchfab.com/3d-models/ford-mustang-gt-2005-244222815f1441389a26c475668d64d6) by [Aeroux](https://sketchfab.com/aeroux) → `public/models/stallion.glb` (Stallion GT)
- ["Mitsubishi Lancer Evolution IV [FIXED]"](https://sketchfab.com/3d-models/mitsubishi-lancer-evolution-iv-fixed-45abd8dc56514cb2980c2665c4f10d70) by [Aeroux Games 3D](https://sketchfab.com/aerouxgames) → `public/models/tsukuba.glb` (Tsukuba IV)

Hachi uses `car.glb`; each other car has its own file. The other files are prepared once with `tools/prep_car.py` (body + four wheels, facing forward, real length). If a model file is missing, that car falls back to the AE86 model or the built-in car bodies.

