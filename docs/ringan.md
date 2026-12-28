# The engine

The engine of Jogjarama is in the folder `ringan/` (Indonesian for "light"). It does the heavy work before the page is opened. The page is served on port 8099 and built into `dist-ringan/`. The landmark builders and the registry of maps are in `src/`. Until 26 December 2026 the JakSim engine was here as well; [jaksim.md](jaksim.md) lists the files of it that are still used.

## Why it is faster

The JakSim engine read map data in the browser, built every mesh there, compiled about 110 shader programs and drew several passes per frame. The idea to bake the city into tiles beforehand came from studying [Dijawa](https://dijawa.github.io/), another project based on JakSim. Its repository has no licence, so nothing was copied from it: no code, models or map files. The tile format, shaders, simulation and interface here were written for Jogjarama.

| Step | What is done |
|---|---|
| Bake | Node builds all meshes once and writes compressed tiles of 500 m. The landmark builders in `src/world/landmarks/yogya` run here. |
| Loading | The browser undoes the gzip compression and hands the bytes to the graphics card. No mesh is decoded or built. |
| Vertices | 16 bytes each. Round parts carry a packed normal of three bytes; for flat ones the shader derives it. |
| Shaders | About ten small programs. Windows, roof tiles, shop signs and lane lines are drawn by the shader, not by pictures. Uneven surfaces read their noise from one small table of 256 x 256 values. |
| Drawing | One pass at the resolution of the screen with four-sample smoothing. The miniature lens is an optional step after it. |
| Shadows | One map that is redrawn only when the view, the sun or the tiles change. |
| Far buildings | Once a metre is about one pixel, an ordinary building is drawn from one record of 24 bytes as a box with its roof, ten triangles, instead of its mesh. Tall and irregular ones keep the mesh, and small parts of landmarks are left out. The step is chosen by size on the screen, so it also holds in the parallel view, and it has two limits so that a tile does not flicker between them. A damaged city uses the full meshes. |
| Far trees | All far plants of a tile are one draw call. Their kind is a byte of the record. |
| Far shader | Beyond 1.5 km a simpler shader is used, because a window is then smaller than a pixel. |

## What it can show

| Group | Content |
|---|---|
| Transport | Timetable monitor, follow and ride along, boards of stops, junction cameras, flights at the airport |
| Street | Motorcycles with one to three people, bicycles, becak and horse carts; people who walk, jog, stand and cross |
| Day | Clock on a ribbon of departures, a whole day in two and a half minutes, eight kinds of day (working day, Friday, Sunday, Saturday night, car-free Malioboro, Ramadan, Lebaran, match day), Javanese five-day week |
| Weather | Clear, cloudy, rain and thunderstorm, or automatic by season and hour; wind lines, moon and stars; clouds whose shadows cross the city; puddles in the rain |
| Disasters | Four earthquakes, Merapi, two whirlwinds, three meteors, two nuclear explosions, and seven invented attacks |
| View | Miniature lens, perspective or parallel projection, natural or inked drawing, level of detail, names, an inspector for buildings, vehicles and walkers, day and night colours, sound, English and Indonesian |

Damage is kept in one texture over the map, one cell for about 2.8 m. A cell holds collapse, burning, fallen plants, power cut and a six-bit code of the building, so a house never takes over the damage of its neighbour. The shader reads it and sinks, tilts, burns or removes the building; no mesh is built again. Streets in a crater are cut, vehicles turn around, and people run. The movement of the attackers is in `src/disaster/` and is driven through a small adapter; the tripods have their own.

The earthquake of 27 May 2006 uses the position (7.955° S, 110.430° E), depth (10 km) and magnitude (6.3) published by the [USGS](https://earthquake.usgs.gov/product/poster/20060526/us/1461770047809/poster.pdf). Shaking and damage are computed from distance and are not a record of what happened.

## Attackers and storms

The monsters, tripods, saucers, the mothership and the meteor rock are modelled in Blender by the scripts in `ringan/blender/`. A script shapes a fine version, reduces it to a mesh the browser can draw, and bakes colour, relief, wear and glow into textures. `ringan/src/model.js` loads a file only when its disaster starts and hangs it on the moving parts of the simulation, so behaviour and damage stay the same. If a file is missing, the plain shape is shown.

| File in `ringan/public/model/` | Script | Used by |
|---|---|---|
| `kaiju.glb`, `titan.glb` | `kaiju.py`, then `gerak_kaiju.py` | The two horned monsters: sculpture, then 39 joints and 21 motions |
| `naga.glb`, `yuyu.glb` | `makhluk.py`, then `gerak_kaiju.py` | The three-headed dragon (55 joints: two more necks, two wings) and Yuyu Kangkang, the river crab (45 joints: six more legs), with the same 21 motions |
| `baja.glb` | `baja.py`, then `gerak_kaiju.py` | Kalabaja, the steel kaiju: plates on the same 39 joints |
| `tripod.glb` | `mesin.py tripod` | All three tripod attacks |
| `induk.glb`, `piring.glb` | `mesin.py induk`, `mesin.py piring` | Mothership and scouts; the file holds one slice, repeated around the axis |
| `meteor.glb` | `mesin.py meteor` | All three meteors |
| `robot.glb` | `robot.py` | Jagabaya, the giant robot: 34 joints, 30 motions, the keris, and the engines of the five machines |
| `rimbaraya.glb` | `robot.py` with the plates of `rimbaraya.py` | Rimbaraya, the second robot: same joints and motions, a trident, and five animal machines |

A whirlwind or tornado has no mesh to look at. Its funnel is a volume of dust that the shader walks through, with sunlight falling off inside it.

Blender 4.5 makes the files again. Only this is needed after a change to a script:

```bash
node ringan/blender/tulang-kaiju.mjs tulang.json
blender -b --python ringan/blender/kaiju.py -- tulang.json patung-kaiju.glb v0.0026 u2048
blender -b --python ringan/blender/kaiju.py -- tulang.json patung-titan.glb titan v0.0026 u2048
blender -b --python ringan/blender/gerak_kaiju.py -- patung-kaiju.glb ringan/public/model/kaiju.glb
blender -b --python ringan/blender/gerak_kaiju.py -- patung-titan.glb ringan/public/model/titan.glb
blender -b --python ringan/blender/makhluk.py -- naga naga.blend v0.0026 u2048   # the same for yuyu
blender -b --python ringan/blender/baja.py -- baja baja.blend u2048
blender -b --python ringan/blender/gerak_kaiju.py -- naga.blend ringan/public/model/naga.glb naga   # the same for baja and yuyu
blender -b --python ringan/blender/mesin.py -- tripod ringan/public/model/tripod.glb u2048
blender -b --python ringan/blender/robot.py -- robot ringan/public/model/robot.glb u2048 gerak
blender -b --python ringan/blender/robot.py -- robot ringan/public/model/rimbaraya.glb rimbaraya u2048
```

`u2048` is the texture size (1024 for `piring` and `meteor`). Add `foto=FOLDER` for preview pictures. `robot.py` can keep the baked robot with `simpan=FILE.blend` and read it back with `dari=FILE.blend`, so a new motion does not need a new bake.

## The robot battle

Jagabaya and Rimbaraya are giant robots in the manner of tokusatsu series. Their shapes, names and music were made for Jogjarama and copy no existing robot or tune. Jagabaya carries a keris. Rimbaraya is made of five animals of the Javan forest, a hawk-eagle, a leopard, a rhinoceros and two banteng, and carries a trident; both share joints, motions and battle. The chosen robot fights one of nine attackers, chosen on the Disasters page or already walking through the city. It is built as tall as the opponent asks for, from 62 m against the saucers to 386 m against the 450 m tripod.

`ringan/src/laga.js` is the director. A battle is one generator that yields once a frame: the attacker arrives, five machines join in the sky, four or five exchanges follow, the robot draws its weapon, and one of 17 endings closes the story. Seven endings let the robot win, seven let the enemy win and three are a draw. `ringan/src/akhir.js` lists them with the opponents that can play them. Endings not seen yet come first, and the same one never comes twice in a row. The browser remembers which ones were seen, and those can be played again.

The camera is directed too. Dragging the map or following a vehicle takes it back; the camera button returns it. A shot is framed in the room below the board, stands on the sunny side of a face and stays above the roofs. With reduced motion set in the system there are no cuts.

### Movement

`ringan/blender/gerak.py` is the motion kit for both rigs. A motion is a list of poses on a clock. The kit joins them with curves that keep their speed, lets hips lead and hands follow, and puts the feet where the pose wants them. `ringan/src/raga.js` plays the result. A new motion takes over the speed of the last one, so nothing jumps. A foot that carries weight stays where it is on the ground, and the body takes a step when it has turned too far. Blows push the spine, landings bend the knees, the head follows the opponent, and each joint of the tail turns a little later than the one before it.

Soft joints (spine, arms, neck, jaw, wings, tail) are also springs that trail the pose by a moment. The body leans into a start, a stop and a turn. Pushes, turns, the slow motion after a hit and the thrust of the jets grow and fade instead of switching on in one frame. Fighters that wait for an opening circle each other. In two seeded battles the jumps in body speed fell from 62 to 18 and from 71 to 10, and sudden changes of tempo from 26 and 34 to none.

### Arrival and joining

A kaiju comes from the sea, from the sky or out of the ground (`ringan/src/kedatangan.js`). Yogyakarta has no coast on this map, so the sea is a stage of its own, 5.2 km south of the edge (`ringan/src/laut.js`), and the beast then walks in over the southern border. The Disasters page has the choice, also for a kaiju without the robot, whose story is in `ringan/src/kaiju.js`. Tripods fall from the sky and ships descend.

In `ringan/src/gabung.js` five machines fly in formation and climb. The legs, the arms and the head lock on one after the other, the finished robot strikes a pose, and it lands in front of the enemy. The same motion runs backwards when the robot comes apart.

### Music

`ringan/bake/tema.py` writes the score at 160 beats a minute in C minor and plays it with the instruments of the FluidR3 sound font: brass, galloping bass, guitars, runs of strings, choir, with bonang and gong around them. The joining lasts 12 seconds, and each lock falls on a stroke of the music. The theme follows without a gap and goes round after 72 seconds. `ringan/bake/musik.mjs` makes the blows, beams and voices. Both write into `ringan/public/audio/laga/`. They have a switch of their own on the board, so they play while the city sound is off. The mix was checked by measurement, not by ear.

### Addresses and new endings

A battle can be opened by address: `?bencana=robot&robot=rimbaraya&lawan=titan&hasil=kalah`, or `&akhir=kepala` for one ending. `&datang=laut`, `langit` or `tanah` sets the arrival, also with `?bencana=kaiju`. Blows, falls and explosions damage the city like any other attack.

`ringan/src/makhluk.js` says what sets each kaiju apart: size and pace, glow, voice, mouths and breath. The dragon breathes green fire from three mouths, Kalabaja fires a red ray, and the crab spits water, which knocks houses down but lights no fire, so it cannot play the ending `hangus`. Yuyu Kangkang comes from the tale of Ande-Ande Lumut; the shapes of all three are our own.

To add a kaiju: a model with the joints and motions of `gerak_kaiju.py`, an entry in `MAKHLUK`, one in `LAWAN`, one in `DAFTAR` (`bencana.js`), the file name in `model.js`, a picture in `ringan/public/gambar/` and the words `name` and `nameI`. To add a robot: a model with the joints and mesh names of `robot.glb`, an entry in `ROBOT` (`akhir.js`) and the word `s-name` for its weapon. The tests check both lists.

To add an ending: a line in `AKHIR`, a method `a_name` in `Laga`, and the words `a-name` in both languages. `tests/ringan.test.mjs` checks that all three are there, and `node ringan/uji/halaman.mjs akhir` plays every ending to its last frame.

## Miniature lens

The lens (`ringan/src/lensa.js`, key K, on at first) makes the city look like a model on a table. One upright plane is sharp and everything before and behind it melts away. The plane follows the pointer, a followed vehicle or the last place clicked. Where the picture is sharp the full-resolution pixels are kept; only the blurred part is computed at half size. The lens fades out close to the ground and high above the region, and it is off in junction cameras.

## Sound

Every place in the Places list has its own mix in `ringan/src/tempat-suara.js`: waves of three kinds on the coasts, wind on hills, pines at Mangunan, gamelan in the Kraton from 10:00 to 12:00, doves at the palaces, silversmiths and the bedug at Kotagede, frogs around the temples at night. Only eight places are crowded. Street noise comes from the vehicles within about 300 m, less behind walls. The nearest place drowns its neighbours. The switch in the View page says what is heard, loudest first.

Loops are fetched when first heard and dropped after 30 s of silence, because one decoded loop takes about 10 MB. Sources, guesses and what was left out are in [research/yogya-sound.md](research/yogya-sound.md). The mix was checked by measurement, not by ear.

## Files

| Path | Purpose |
|---|---|
| `ringan/bake/semua.mjs` | Bakes every map that is missing or older than its sources (`npm run bake`) |
| `ringan/bake/panggang.mjs` | Bakes one map: ground, streets, railway, buildings, trees, road graph, routes |
| `ringan/bake/tengara.mjs` | Runs the landmark builders in Node and collects their triangles |
| `ringan/bake/bentuk-kota.mjs`, `jala.mjs` | Shapes of ordinary buildings and streets; mesh writer and file format |
| `ringan/bake/rincian.mjs` | Parts that stick out of walls and roofs, stored as boxes; garden walls |
| `ringan/bake/kasar.mjs` | Far shape of ordinary buildings; sorts the parts of landmarks by size |
| `ringan/bake/pohon.mjs`, `perabot.mjs`, `kendaraan.mjs` | Trees; street furniture (signals, arrows, one-way signs, power lines, parked vehicles); the truck and the distant parked motorcycle of JakSim and the distant parked cars, in the format of this engine |
| `ringan/bake/bandara.mjs` | Ground of the airport from its mapped lines, and the ways of the aircraft |
| `ringan/bake/normal.mjs` | Smooth normals for the round parts of landmarks |
| `ringan/bake/rute.mjs`, `rute-bus.mjs` | Turn Overpass answers into `ringan/data/rute-osm.json`; the second one builds the bus trips |
| `ringan/bake/searah.mjs` | Reads the raw map tiles and writes `ringan/data/searah.json`, the direction rules by hour and vehicle |
| `ringan/src/mesin.js`, `bahan.js` | Renderer and shaders |
| `ringan/src/angkutan.js` | Timetable of buses and trains, as functions of the clock |
| `ringan/src/lalin.js` | Street traffic, traffic lights and level crossings |
| `ringan/src/kotak.js`, `simpang.js`, `bus.js` | Outlines, the right of way at junctions, and buses between the other traffic. Without drawing |
| `ringan/src/kecelakaan.js`, `ambulans.js` | Accidents, the people in them, ambulances and their route. Without drawing, so Node can test them |
| `ringan/data/rumah-sakit.json` | Hospitals that send an ambulance |
| `ringan/src/armada.js`, `kendaraan.js` | Places and draws vehicles, trains and walkers |
| `ringan/src/pejalan.js`, `lapangan.js` | People beside the streets; flights as a function of the clock. Both without drawing, so Node can test them |
| `ringan/src/halus.js` | Builder for small smooth models |
| `ringan/src/sosok.js`, `mobil.js`, `wahana.js`, `pesawat.js` | Models made with it: people, bicycles and motorcycles; cars; bus, trains, becak and horse cart; aircraft and helicopter |
| `ringan/src/kerumunan.js` | Draws people, bicycles and motorcycles in two levels of detail |
| `ringan/src/pantau.js` | Transport monitor, follow card and junction cameras |
| `ringan/src/antarmuka.js`, `gaya.css`, `unsur.js` | Pages, panel and view buttons; styles; small building blocks. Read `ringan/DESIGN.md` first |
| `ringan/src/pita.js`, `rel.js`, `ringkasan.js` | Header and day chart; the axis in Places; the Now page |
| `ringan/src/hutan.js` | Chooses the trees of a view one by one and draws them near to far |
| `ringan/src/mutu.js` | Level of detail, chosen by hand or by the speed of the device |
| `ringan/uji/ukur.mjs` | Measures and photographs builds side by side |
| `ringan/src/lampu.js` | Map of the street lamps and floodlights at night |
| `ringan/src/lensa.js`, `model.js` | Miniature lens; models of the attackers |
| `ringan/blender/` | Blender scripts for the models |
| `ringan/src/label.js`, `peta-kecil.js`, `periksa.js` | Names on the map, overview map, inspector |
| `ringan/src/jadwal.js` | Kinds of day, Javanese calendar, simulated weather and wind |
| `ringan/src/kalender.js`, `perayaan.js`, `hias.js` | Celebrations: their days, without drawing; the scenes; their models |
| `ringan/src/bencana.js`, `rusak.js`, `zarah.js`, `tripod.js`, `gunung.js` | Disasters, damage store, smoke and fire, tripods, Merapi and Merbabu |
| `ringan/src/laga.js`, `akhir.js`, `petarung.js`, `makhluk.js` | Robot battle: director; robots, opponents and endings; what each fighter can do; what sets each kaiju apart |
| `ringan/src/raga.js` | Plays the motions of a rigged body: transitions, planted feet, springs, head and tail |
| `ringan/src/efek.js`, `kedatangan.js`, `laut.js`, `gabung.js`, `kaiju.js` | Stage for giants with camera and effects; arrivals; the sea; the joining; a kaiju without the robot |
| `ringan/src/papan-laga.js`, `suara-laga.js` | Board over the map during a battle; its music and blows |
| `ringan/src/udara.js`, `burung.js`, `hujan.js` | Aircraft and helicopter, wind and lightning; birds; rain |
| `ringan/src/suara.js`, `tempat-suara.js` | Sound mixer; what is heard at each place, by hour and day |
| `ringan/bake/bunyi.mjs`, `musik.mjs` | Shared synthesis tools; blows, beams and voices of the robot battle |
| `ringan/bake/tema.py` | Score of the battle; needs Python, libfluidsynth and `FluidR3_GM.sf2` |
| `ringan/bake/suara.mjs` | Renders the synthesised loops into `ringan/public/audio/jogja/` (needs ffmpeg; run it only after a change) |
| `ringan/src/bahasa.js` | All words, in English and Indonesian |

The files in `ringan/public/peta/` are generated and not in the repository (199 MB for all 13 maps, 36 MB of it wall parts of the city).

## Celebrations

A chosen date (`app.tanggal`, `?tanggal=2026-12-25`) replaces today everywhere: weekday, kind of day, weather, moon, prayer times. `app.saat` is that moment in milliseconds. New code asks it and not `Date.now()`. "Live" clears the date.

`kalender.js` says which celebrations are on at an hour of a day. `perayaan.js` holds one function for each in `ADEGAN`. It runs when the day comes, may build models then, and returns `maju(dt, t)`, which writes instances anew in every frame, `lihat()` for the camera and, if something can be followed, `ikut()`. To add one: a line in `RAYA`, a scene in `ADEGAN`, the words `r-<id>` and `r-<id>I` in both languages, and a row in `docs/research/yogya-celebrations.md`. A test compares the four. `tiap` marks what comes back every evening or week and is no celebration: it is listed, but not announced. The moving dates of 2028 are estimates, and the list says so.

Models that carry lamps are lit a little at night through `uB.w` between 0.1 and 0.5 in the shader. Fireworks and the trail of the sleigh are particles of the kind `kembang` in `zarah.js`.

## What is real and what is not

- **From OpenStreetMap:** streets, their direction, buildings, 116 routes (24 bus, 92 train; read on 25 December 2026), stops, service hours, most bus intervals, positions of traffic lights and stations.
- **Inferred:** the path of a bus between two stops, as described below, and the order of pieces where a train route has gaps. Lines without an interval get one of 20 minutes, or 12 on the UGM campus. An unnamed stop takes the name of the nearest stop or street; stops outside the map have no name and are shown as "beyond this map".
- **Invented:** train times, traffic light timing, the number of vehicles and people, delays, flights with their stands and liveries, and the running speed between stops. So are the street lamps and the floodlights on sights, parked vehicles, power lines, awnings, shop signs, equipment on roofs, eaves, balconies, porches and other parts on walls, and the colours and window patterns of ordinary buildings. A bus is late only when simulated traffic, a red light or a closed crossing holds it.

- **Simulated:** weather, wind, crowds, flights, street closures, accidents and ambulances, disasters and all damage counts. Nothing of it is a forecast or a warning.

The page says this in its help page and under the lists.

## Traffic

About 100 to 600 vehicles exist at a time, in a circle around the view and around an open junction camera. Each one looks along the streets it is going to take, keeps its distance, and stops at red lights and closed crossings. Mapped traffic lights within 48 m of each other form one junction, and every approach gets its own green.

Vehicles, buses and people do not pass through each other. Four rules see to that, all on turned boxes (`ringan/src/kotak.js`):

- **Permit for a junction** (`ringan/src/simpang.js`). A vehicle waits at the mouth of the street until its whole way over the junction crosses nobody else's way and there is room for it behind the junction. Whoever is gone in time does not count. After 5 seconds of waiting others leave the gap to it.
- **Look ahead.** About ten times a second a vehicle follows its own way, bends included, and brakes for the first outline on it. While it stands it looks five times a second.
- **No step into anybody.** Every move is tested before it is made. Two that block each other look for a free place beside their lane.
- **Own half.** Where two one-way streets overlap on the map, each keeps to its share of the width (`Lalin.bagi`).

Buses (`ringan/src/bus.js`) follow the timetable, wait for lights, vehicles and people, and make up for the delay slowly. A vehicle that stood for 60 seconds, or 170 at a red light or in view, is taken away.

Measured in Node on 28 December 2026, with 330 vehicles and 130 people, accidents off, 4.3 simulated minutes at each place, counted from an overlap of 0.15 m for vehicles and 0.08 m for people. The city places are given by x, z:

| Place | Vehicle in vehicle, before and now | Person in vehicle, before and now | Mean speed, before and now |
|---|---|---|---|
| 6300, 0 | 681 times, 0 | 449 times, 1 | 18.1 km/h, 14.2 |
| 5450, 0 | 602 times, 0 | 488 times, 0 | 15.6 km/h, 13.9 |
| 5400, 500 | 473 times, 0 | 428 times, 0 | 21.7 km/h, 17.0 |

Traffic is slower because it now has to wait. In 3.3 minutes on two other maps no vehicles overlapped; people touched a vehicle 4 times on Monjali and never on Prambanan. With buses at 5450, 0 the overlap with a bus fell from 329 to 4 seconds in 3.3 minutes.

What is left: a bus that has been blocked for 90 seconds, and an ambulance after 26, pushes through for a few seconds. In the page, the call that moves vehicles, buses and people took 3.4 ms instead of 2.5 (median, both versions in turn on a busy laptop at reduced clock speed). Frame times could not be compared reliably that day.

Bicycles are most common early in the morning and before sunset. They keep to the edge, faster vehicles pass them, and they may use streets that are closed to motor vehicles.

## Accidents and ambulances

Everything here is invented. The rates are chosen so that there is something to see; they are not statistics of Yogyakarta.

![Two paramedics carry somebody on a stretcher to the ambulance, two motorcycles lie on the street](screenshots/ringan/ambulance.jpg)

- **Cause.** Now and then one driver near the view stops paying attention for a few seconds: no braking for the vehicle ahead, red lights or people. If two outlines then touch, `ringan/src/kecelakaan.js` computes the blow from mass, speed and angle. Light vehicles are thrown further and motorcycles fall over. A pedestrian who steps out without looking can be hit too.
- **Limits by design.** No blood, nobody dies, at most two people are hurt in one accident, and there are at most two open accidents at a time. Motorcycles with a child, buses, becak and horse carts are never involved.
- **After it.** Wrecks block their lane. Each vehicle nearby samples the path it is going to take, also over a junction, against the outlines of wrecks and people, and looks for the smallest move aside that is free. Traffic passes there, both directions in turn; who finds no room waits, takes another street or turns round. Bystanders stop, and some walk over to help. An unhurt rider gets up.
- **Ambulance.** `ringan/src/ambulans.js` searches the quickest way over the street graph from the hospital that can be there first, along open streets and in their direction. It drives with siren and red lamps, passes red lights slowly, and other vehicles pull over. Those ahead of it may clear the way past a red light, and two ambulances pass each other on the left. The crew treats the injured, carries them in on a stretcher and drives back. Then the street is cleared.
- **Hospitals.** `ringan/data/rumah-sakit.json` lists OpenStreetMap buildings. The city map has eight; Kalasan, Monjali, Merapi and Sermo have one each. On the other eight maps the ambulance comes from the edge of the map. The name of PKU Muhammadiyah is INFERRED from its address, the others come from the map data. The hospital on the Merapi map has no name there. Whether each one runs an ambulance is UNKNOWN.
- **Measured in Node** on 28 December 2026, three runs of 7 simulated minutes with 330 vehicles and accidents set to often: 4 to 5 accidents a run, ambulances on their way at 40 to 42 km/h on average, vehicles overlapped a wreck or somebody on the ground for 4 to 6 vehicle-seconds a run, and traffic kept 21 to 22 km/h. After the new traffic rules of the same day: 3 to 4 accidents a run, ambulances at 30 to 35 km/h, 0 to 2 seconds in wrecks, traffic at 16 to 18 km/h. In two of the three runs an ambulance was stuck and pushed through, once in one and three times in the other.
- **Cost.** In Chrome at 1280 x 800 on the laptop used here, one run: a frame took 16.7 ms without and 17.3 ms with two accidents and an ambulance; the script for vehicles and people went from 2.0 to 4.1 ms a frame.
- **Control.** Transport, page "Accidents": never, sometimes (about every 5 minutes) or often (about every minute), and a button that causes one near the view. `?celaka=sering` sets it from the address. There are no accidents during a disaster, above 10x speed, or where the view is too high for traffic.

## People

`ringan/src/pejalan.js` keeps people on the pavement within about 330 m of the view. While baking, both sides of every street get one bit for each 4 m that tells whether a building, water or part of a landmark is in the way, so people step around it. People go alone or in pairs, stop, turn at corners, and wait for a gap in the traffic before they cross. They walk round vehicles that stand in the way. Who has waited 2.5 seconds holds out a hand, and drivers who can still brake stop. Drivers see everybody on foot and go round those at the edge. Parked vehicles count as obstacles too: people walk at the edge of the street beside them. In 2.3 minutes with 130 people they still touched parked vehicles for 0 to 20 seconds at three places. How many there are and how many of them jog depends on the hour. The curves are guesses, not counts.

One model per kind of person carries a joint number at each vertex, and the shader bends hips, knees, shoulders and elbows. Nothing is computed per joint in JavaScript. Beyond 34 m a simpler figure takes over.

## Flights

On the Glagah map aircraft land at Yogyakarta International Airport, taxi, park, are pushed back and take off. `ringan/src/lapangan.js` is a pure function of the clock, like the timetable of buses: any moment can be asked for without playing the time before it. By day there is a landing slot every nine minutes, most of them used, and an aircraft stays for six slots. At night the aircraft on the apron stay parked. A test walks through a whole day and fails if an aircraft jumps or if two come too close.

Runway, taxiways, apron, stands and jet bridges lie where OpenStreetMap has them. Their paint, the order of the stands, the vehicles beside the aircraft and all flights are not from a source. The camera may follow an aircraft beyond the edge of the map; the ground reaches to the horizon there, but it has no streets or houses.

## One-way streets

Every vehicle follows the direction in OpenStreetMap. Besides plain one-way streets the engine knows three kinds of rule, kept in `ringan/data/searah.json`: one-way for cars only, one-way at certain hours, and closed to motor vehicles at certain hours. `Lalin.aturJam` applies them when the clock moves. Malioboro and Margo Mulyo are therefore empty of cars and motorcycles from 17:00 to 22:00, while Trans Jogja, becak and andong still pass and people use the street.

A bus line is rebuilt from its mapped streets and stops. The builder looks for the shortest round trip that passes every stop on the left side and never runs against a street. Streets that are not part of the line cost three times their length, a U-turn costs as much as 900 m, and a stop that needs a detour of more than 1.7 km off the line is left out. A line may run against a street only if its own mapped route does so and there is no other way; that happens on UGM line 1, for 318 m. A test drives every line over the baked city map and fails if a bus goes against a street.

Streets, sources and open points are listed in [research/yogya-one-way.md](research/yogya-one-way.md). To read the map again:

```bash
node ringan/bake/rute.mjs answer1.json answer2.json   # Overpass answers; later ones replace earlier ones
node ringan/bake/searah.mjs                            # reads the raw map tiles of the compiler
```

## Buildings, trees and vehicles

- **Fronts:** offices use one of five patterns (curtain wall, ribbon windows, pilasters and others) and shops one of four, chosen by the building's number. Awnings, blade signs, air conditioners, stair houses and tanks are real triangles and are drawn up to 1 km away. Windows are recessed: the shader shifts the pane against the wall by the direction of view and shades the sides of the opening. Open shops have depth in the same way.
- **Parts on walls and roofs:** eaves, ridge caps, window hoods, sills, balconies, pilasters, sun shades, porches, drainpipes, and garden walls with a gate where a house stands back from its lane (`ringan/bake/rincian.mjs`). Each part is a box stored as one record of 24 bytes, and the shader makes its corners. They lie in files of their own (`r_*.bin.gz`), are fetched for the tiles around the camera only, and are drawn up to 430 m, small ones up to 95 m. Their places follow the window pattern of the shader, so a change to that pattern in `bahan.js` must be made in `rincian.mjs` too. Some low houses get a roof with two pitches after the joglo. All of this is invented, not surveyed.
- **Parts on landmarks:** the builders add window frames, sills, glazing bars, louvres, ridge caps and tile edges through `src/world/landmarks/yogya/rinci.js`. They use the same records and the same distances. `B.pane` and `B.arch` with a glass colour, and `B.hip`, `B.gable` and `B.frustum`, add theirs without being asked; other parts come from `B.R`.
- **Trees:** the common kinds have crowns of uneven clumps. Cards on the clumps carry leaves that the shader cuts out. From 110 m on they leave one by one, and far away a tree is a simple ball with smooth shading, on a stem if its crown starts high. `hutan.js` tests each plant against the view and sorts them from near to far, so a crown hides what stands behind it before that is shaded. The solid core of a crown and its loose leaves are drawn apart, because only the leaves need the costly test for holes.
- **Round parts:** columns, domes, bells and statues of the landmarks get smooth normals while baking. How far an edge may turn before it stays sharp depends on the width of the face, so walls and roofs keep their edges.
- **Vehicles:** close to the camera detailed models are drawn, beyond that simple ones. Six kinds of car are built by `ringan/src/mobil.js` when the page opens, in two levels of detail; the change is at about 62 m. They are generic types, not models of a make. The truck comes from JakSim (`kendaraan.bin.gz`, made by `npm run bake`). Motorcycles, bicycles, becak, horse carts, buses and trains were built for this engine. A vehicle keeps its model and paint.
- **Wheels** of the detailed models turn by the distance the vehicle has covered. What is built inside `putar()` or `roda()` of `halus.js` hangs on an axle; the distant models and the truck have fixed wheels.
- **Surfaces:** the shaders add streaks under sills, damp at the foot of walls, tiles that differ a little from each other, patches and wheel tracks on asphalt. Each of these fades out before it would be smaller than a pixel. None is surveyed.
- **Signals:** poles stand at the stop line on the left, and the lit lamp is the one the traffic obeys.
- **Light:** the sun has its true place for the date and hour. In December it stands south of the city at noon, so a view from the south-east in the morning shows few shadows; turn the map or change the hour to see the relief.
- **Sky:** one layer of cloud at 1400 m, and a thin veil. The same field throws the shadows on the ground, shifted along the light. Haze is bluer when thin and warmer towards the sun. Every shader ends in `akhir()`, which holds the haze; light from below is `uGndP`, worked out once a frame.
- **Night:** `lampu.js` works out one brightness for every 8 m of the map from the width of the streets, and the shaders light the ground and the walls that face a street with it. Sights of the city and the temple of Prambanan get a floodlight. No lamp was surveyed.
- **Hidden surfaces:** within 400 m the buildings are first drawn into the depth buffer alone, so a wall behind another one costs no shading.

## Level of detail

View has a control with Auto, Low, Balanced and High. The levels change distances only: from where buildings are drawn as records, and how far small parts and leaves reach. The resolution never changes, and High is the full picture. Auto starts at High. It goes down when frames take more than 19 ms for 2 seconds, and up when they are fast for 6 seconds, with at least 5 seconds between two changes. A 60 Hz screen never reports less than 16.7 ms, so "fast" also means no slower than this screen can show. If a higher level does not hold, the next try waits twice as long, up to 5 minutes.

Address options for comparisons: `mutu=rendah`, `sedang`, `tinggi` or `otomatis`; `lod=0` draws the full meshes at every distance.

## Limits

- No interiors. People on the pavement have no homes, jobs or trips.
- Jets fly at the Glagah map only. Adisutjipto lies outside the city map, so there a turboprop passes over but does not land.
- The whole city from above is the heaviest view. Time on the graphics chip at 1440 x 900 on the laptop used here (AMD Vega 8), old build against new in one run on 28 December 2026: from above 42.4 to 26.1 ms, oblique 24.9 to 18.2 ms. Close to the ground the new surfaces cost more than they save: Tugu 13.2 to 14.0 ms, Malioboro 14.9 to 16.3 ms, a kampung 13.7 to 14.5 ms, rain 24.4 to 26.4 ms (measured before the last savings). Numbers of two runs can differ by a third, so only the pairs mean something.
- From above there are more draw calls than before (574 instead of 410), because every tile has records as well as a mesh. The oblique view has fewer (386 instead of 874).
- The damage shader works per building, so walls do not break into pieces.
- Large clouds of dust cost time. On the laptop used here (AMD Vega 8, window 1280 x 800, map 1166 x 616) the picture drops to 45 fps after a large meteor and 35 fps in a nuclear explosion; the lens costs about 4 fps of that. Other views measured, by day and night, hold 55 to 60 fps. Measured on 27 December 2026 without the lens, in frames taken in turn: wall parts cost up to 0.5 ms and recessed windows up to 0.7 ms of a frame that takes 10 to 14 ms close to the ground. The Ramadan market, Sekaten, the archery and the walkers to mosque and church cost 0.3 to 0.7 ms each.
- Merapi and Merbabu are fitted curves at the true place and height, not survey data. On the Merapi map the real terrain is used.
- Trans Jogja lines leave the maps; a bus is drawn only while it is on the loaded map.
- `npm run bake` needs about 1.5 GB of memory for the city.

## Checks

```bash
node --test tests/ringan.test.mjs   # timetable, traffic, file format, words, baked maps
node ringan/uji/halaman.mjs         # clicks every control in Chrome; needs a served build
node ringan/uji/halaman.mjs URL bencana   # one part only: ringkas, angkutan, tempat, bencana, jenis, tampilan, lensa, suara, laga, akhir, tenang, udara, insiden, orang, raya, telepon, ukuran
```

To compare two builds, `TANPA_PUBLIK=1 npx vite build -c ringan/vite.config.js ringan` puts the code alone in `.cache/ukur/baru`, and this measures it against a kept copy of an older build, one after the other in the same run:

```bash
node ringan/uji/ukur.mjs old=.cache/ukur/dasar new=.cache/ukur/baru+ringan/public --sudut=atas,malioboro --foto=/tmp/pictures
```

Only numbers of one run can be compared. The clock of a laptop's graphics chip changes with battery and heat, and the same view took from 30 to 58 ms.

## Publishing

`npm run build` leaves the whole site in `dist-ringan/`, about 236 MB, and any static web server can offer it, in a sub-folder too. A first visit to the city loads about 14 MB before the first picture and about 70 MB in all. The workflow `.github/workflows/pages.yml` puts the site on GitHub Pages. It runs only when somebody starts it by hand, and Pages must be set to "GitHub Actions" in the settings of the repository first.
