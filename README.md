# Jogjarama

![Tugu Pal Putih in Jogjarama, with traffic circling the monument](docs/screenshots/yogya/tugu.jpg)

Jogjarama is a living model of Yogyakarta that runs in the browser. The name joins Jogja with panorama and diorama, and the page works like both: look over the whole city, or lean in until it seems to be a miniature on a table.

The city map runs from UGM to the southern wall of the Kraton and Kotagede, at full scale, with traffic, buses, trains, people on foot and on bicycles, weather, day and night. Twelve smaller maps cover the rest of the province, from Gunung Merapi to the south coast. There are also kaiju, and two robots to stop them.

## Start

You need [Node.js](https://nodejs.org) 22 and Chrome or Chromium.

```bash
git clone --depth 1 https://github.com/zakusworo/Jogjarama.git
cd Jogjarama
npm install
npm run play
```

The first start builds the 13 maps, which takes about a minute and needs about 1.5 GB of free memory. After that the window opens directly. To start somewhere else:

```bash
npm run play -- --kotagede   # also --stasiun, --ugm and --zoo
npm run play -- --merapi     # any name from the table of maps below
```

## What you can do

![The city around Tugu with the Now page and the day chart](docs/screenshots/ringan/dashboard.jpg)

### Watch the city move

The Transport page lists every Trans Jogja bus on the map with its next stop, speed and delay. It also shows the next arrivals at a stop or station, and a camera over each junction with traffic lights. Follow a bus from above, or ride along behind it. The chart under the map is the whole day; drag along it to change the hour.

| | |
|---|---|
| ![Following a Trans Jogja bus with its next stops](docs/screenshots/ringan/follow-bus.jpg)<br>Following a bus | ![A camera view over the junction at Titik Nol](docs/screenshots/ringan/junction-camera.jpg)<br>Junction camera |

### Look closer at the street

Four kinds of motorcycle carry one, two or three people, and some are online motorcycle taxis. People walk along the pavement, alone or in pairs, stop to talk, and wait for a gap before they cross. Runners and cyclists are out early in the morning and before sunset. Now and then someone does not pay attention and there is a collision: an ambulance comes from the nearest hospital on the map, and traffic makes way. You can switch that off on the Transport page. Click anyone in the inspector to see who it is and how fast they go.

| | |
|---|---|
| ![Horse cart, becak, motorcycles and walkers on Malioboro](docs/screenshots/ringan/street-life.jpg)<br>Malioboro at nine in the morning | ![Motorcycles with one to three people wait beside a white sedan](docs/screenshots/ringan/motorcycles.jpg)<br>Waiting at the lights near Tugu |

### Lean in on the buildings and cars

Houses have eaves, ridge caps, window hoods and sometimes a porch. Shops and offices have balconies, sun shades and pilasters that throw real shadows, and their windows sit inside the wall. Six types of car drive and park in the city: MPV, SUV, hatchback, large van, sedan and pickup, with spoked wheels, lamps and glass that reflects the sky. They are not models of a make.

The outlines of the buildings are real, but these details are not: each building gets its style from its number, not from a survey.

| | |
|---|---|
| ![Shop fronts with a balcony, awnings and a red sedan on Malioboro](docs/screenshots/ringan/shopfronts.jpg)<br>Shop fronts on Malioboro | ![Tiled roofs with ridge caps and edge boards, and round water tanks](docs/screenshots/ringan/roofs.jpg)<br>Roofs in a kampung |
| ![A dark van and a white SUV near Tugu](docs/screenshots/ringan/cars.jpg)<br>A van and an SUV near Tugu | ![A red pickup passes a house with a porch](docs/screenshots/ringan/pickup.jpg)<br>A pickup and a house with a porch |

### Watch the aircraft

On the Glagah map, aircraft land at Yogyakarta International Airport, taxi to a stand, are pushed back and take off again. The Flights list shows each one with its phase, speed and height, and the next landings and take-offs. Follow one and the camera goes along, also beyond the edge of the map. The flights are simulated and are not the timetable of the airport.

| | |
|---|---|
| ![Jets at the jet bridges of the terminal](docs/screenshots/ringan/apron.jpg)<br>On the apron | ![A jet climbs from the runway with the sea behind it](docs/screenshots/ringan/take-off.jpg)<br>Take-off |

### Visit 76 places

The Places page lists them from north to south, along the line that joins Merapi, Tugu, the Kraton and the sea. Each has its own sound: waves along the coast, gamelan in the Kraton before noon, silversmiths in Kotagede. Quiet places are quiet.

Mosques, churches, a Hindu temple and Chinese temples, the shop fronts of Malioboro, cafes and museums are modelled after photographs. The [dossier](docs/research/yogya-landmarks.md) names the pictures and says what is still a guess.

| | |
|---|---|
| ![Dark and red roofs around the sand courts of the Kraton](docs/screenshots/yogya/kraton.jpg)<br>The Kraton | ![Pools, tower and walls of Taman Sari](docs/screenshots/ringan/taman-sari.jpg)<br>Taman Sari |
| ![Chinese temple with a curved roof and dragons](docs/screenshots/yogya/klenteng-poncowinatan.jpg)<br>Klenteng Poncowinatan | ![Church with a wide shingled pyramid roof](docs/screenshots/yogya/gereja-pugeran.jpg)<br>Church of Pugeran |
| ![Mosque with turquoise trims and a pale dome](docs/screenshots/yogya/masjid-jogokariyan.jpg)<br>Masjid Jogokariyan | ![Old gabled shop fronts and a bus on Malioboro](docs/screenshots/yogya/malioboro-shops.jpg)<br>Old shop fronts on Malioboro |
| ![The main temples of Prambanan](docs/screenshots/yogya/prambanan.jpg)<br>Candi Prambanan | ![Surf and dark sand at Parangtritis](docs/screenshots/yogya/parangtritis.jpg)<br>Pantai Parangtritis |

More pictures are in the [gallery](docs/gallery.md).

### Change the day

Choose the hour, rain or a thunderstorm, and one of eight kinds of day, such as Ramadan, Lebaran or car-free Malioboro. The miniature look comes from a lens that blurs what is near and far; K turns it off.

Pick a date on the Day page and the city celebrates it. On 25 December Santa and his reindeer circle the church nearest to you. There are fireworks on New Year's Eve, a dragon on Malioboro, ogoh-ogoh at Prambanan, the food mountains of the Garebeg with palace guards and elephants, the silent walk of 1 Sura, kites over Parangkusumo, the Ramadan market of Jogokariyan, the gamelans of Sekaten, archers at the palace and more. On Fridays and Sundays people walk to mosque and church. The scenes are simulated, and some are plain fun; the [dossier](docs/research/yogya-celebrations.md) says which.

![Santa and nine reindeer fly over the church of Kotabaru at night](docs/screenshots/yogya/raya-santa.jpg)

| | |
|---|---|
| ![Palace guards in red walk ahead of cones of food](docs/screenshots/yogya/raya-garebeg.jpg)<br>Garebeg of the palace | ![Lit floats with leaf-shaped figures and an elephant god on Malioboro](docs/screenshots/yogya/raya-wayang.jpg)<br>Wayang Jogja Night Carnival |
| ![Rows of stalls with coloured awnings along a street at dusk](docs/screenshots/yogya/raya-ramadan.jpg)<br>Ramadan market of Jogokariyan | ![Players at bronze instruments in an open pavilion, with listeners on the grass](docs/screenshots/yogya/raya-sekaten.jpg)<br>Gamelan of Sekaten |

### Break it, then send the robot

There are nineteen disasters: four earthquakes, among them the one of 27 May 2006, an eruption of Merapi, two storms, three meteors, two nuclear explosions and seven invented attacks. One button repairs the city.

Two giant robots in the manner of tokusatsu series, Jagabaya with a keris and Rimbaraya with a trident, fight the kaiju, a three-headed dragon, a steel kaiju, a giant river crab, the tripods, the saucers or the mothership. A kaiju rises from the sea, falls from the sky or breaks out of the ground. Five machines join in the sky in time with the music, and there are 17 endings. Choose who wins, or leave it open.

![The robot fires a beam at the kaiju over the roofs around Tugu](docs/screenshots/ringan/robot-beam.jpg)

| | |
|---|---|
| ![The kaiju rises from the waves south of the city](docs/screenshots/ringan/kaiju-sea.jpg)<br>From the sea | ![Head, arms and legs fly towards the body of the robot](docs/screenshots/ringan/robot-joining.jpg)<br>Five machines join |

### Keys

| Key | Does |
|---|---|
| W A S D, Q E, R F, T G | Move, turn, zoom, tilt |
| Space, L | Pause; back to live time |
| 1 to 7 | Open the pages |
| / | Search |
| M, P, I | Transport, places, inspector |
| K, O, C | Miniature lens, projection, drawing style |
| N, U, H | Sound, hide the interface, help |

## Maps

| Map | Name | Places |
|---|---|---|
| City and Kotagede | `kota` | Tugu, Malioboro, Kraton, Taman Sari, UGM, Kotagede, the zoo and others |
| Monjali | `monjali` | Monumen Jogja Kembali |
| Sambisari, Kalasan | `kalasan` | Three temples |
| Prambanan | `prambanan` | Prambanan, Sewu, Plaosan, Sojiwan, Ratu Boko, Tebing Breksi, Ijo |
| Merapi | `merapi` | Merapi, Bunker Kaliadem, Kaliurang, Tlogo Putri, two museums |
| Parangtritis | `parangtritis` | Parangtritis, Parangkusumo, Depok, Gumuk Pasir, the paragliding hill |
| Imogiri | `imogiri` | Royal tombs, Mangunan, Puncak Becici |
| Baron to Indrayanti | `baron` | Thirteen beaches and the Baron lighthouse |
| Timang to Wediombo | `wediombo` | Timang, Jogan, Siung, Wediombo |
| Ngobaran | `ngobaran` | Ngobaran, Ngrenehan, Nguyahan |
| Nglanggeran | `nglanggeran` | The old volcano and its reservoir |
| Glagah | `glagah` | The beach and Yogyakarta International Airport |
| Waduk Sermo | `sermo` | The reservoir and Kalibiru |

The city map is 5.75 x 7.8 km, with 157,908 buildings and 13,755 stretches of street. An address can open a map and more: `?map=merapi`, `?bencana=robot&lawan=kaiju&datang=laut`.

## What is real

| | |
|---|---|
| From OpenStreetMap | Streets and their directions, outlines of buildings, coasts, bus and train routes, stops, traffic lights |
| From photographs | The look of the landmarks. Sources and guesses are in the [city](docs/research/yogya-landmarks.md) and [province](docs/research/diy-landmarks.md) dossiers |
| Computed | Where each bus should be now, from its route and interval. This is not GPS |
| Estimated | Most heights, and everything about ordinary buildings except their outline |
| Simulated or invented | Street traffic, accidents and ambulances, delays, train times, light timing, flights, weather, people, animals, street lamps, celebrations, disasters and their damage |

People on the street have no homes or jobs, buildings have no interiors, and the city map is flat. Hills are drawn only on the maps outside it.

## How it works

Node builds every mesh once and writes compressed tiles. The page loads the tiles near the view, hands them to the graphics card and draws them with about ten small shaders, so most of the work is done before you open it. Parts on walls and roofs, such as eaves and balconies, are stored as boxes of 24 bytes and fetched only around the camera. Drawing uses three.js 0.188. [docs/ringan.md](docs/ringan.md) explains the engine.

Measured on a laptop with AMD Vega 8 graphics, in Chrome at 1280 x 800 from a local server, with Now open beside the map (26 December 2026):

| | City | Prambanan | Baron | Glagah and airport |
|---|---|---|---|---|
| First view | 1.9 s | 0.9 s | 1.0 s | 0.8 s |
| Everything loaded | 3.7 s | 1.6 s | 1.4 s | 1.1 s |
| Frame rate at the opening view | 60 fps | 54 fps | 60 fps | 60 fps |

The first 40 seconds of a robot battle averaged 44 fps at 1366 x 768 on the same laptop; one frame in twenty took 33 ms or longer. When the laptop is hot from other work, Prambanan falls to about 40 fps.

These figures are from before the buildings and cars got more detail on 27 December 2026. Since then ten fixed views of the city, without the miniature lens, take 8.5 to 10.8 ms of graphics time per frame, against 8.7 to 10.1 ms before. Close to the ground it is 10 to 14 ms, and up to 17 ms in the heaviest view on a warm laptop; 60 fps allows 16.7 ms. A later change draws hidden walls and trees more cheaply: at 1440 x 900 the time between frames on Malioboro fell from 20.8 to 17.5 ms, still short of 60 fps. The whole city seen from above did not gain and takes about 24 ms.

## Work on it

```bash
npm run dev         # development server at http://127.0.0.1:8099/
npm run build       # bakes changed maps and writes a static site to dist-ringan/
npm test            # Node tests
npm run test:page   # clicks through the page in Chrome; needs npm run preview
```

| Folder | Content |
|---|---|
| `ringan/` | The engine: page, bake scripts, Blender scripts. The name is Indonesian for "light" |
| `src/world/landmarks/yogya/` | The landmarks |
| `scripts/yogya/` | From OpenStreetMap to map data |
| `docs/` | How it works, sources, gallery |

[AGENTS.md](AGENTS.md) has the rules for changes. To read the map again from OpenStreetMap:

```bash
python3 scripts/yogya/fetch-osm.py          # download through Overpass
python3 scripts/yogya/compile-osm.py        # the city map
python3 scripts/yogya/compile-heritage.py   # walls and pools
python3 scripts/yogya/compile-kotagede.py   # Kotagede courts, gates and graves
node scripts/yogya/compile-kampus.mjs       # list of campus buildings
python3 scripts/yogya/peta.py               # the twelve other maps, with their hills
```

## Credits and licence

The code is under the [MIT licence](LICENSE).

- Jogjarama is a separate project with its own engine. It grew out of [JakSim](https://github.com/alexandephilia/JakSim) by 0xNihilist (MIT), and 26 code files and 17 sound recordings still come from there. [docs/jaksim.md](docs/jaksim.md) lists the code, the sound credits list the recordings.
- The idea of baking the city beforehand came from [Dijawa](https://dijawa.github.io/). None of its code is used.
- Map data © OpenStreetMap contributors, [ODbL](https://opendatacommons.org/licenses/odbl/). Hills from Terrain Tiles on AWS (Mapzen).
- The robot, the attackers and the music are original work for Jogjarama. The instruments come from the FluidR3 sound font by Frank Wen.
- Sound recordings keep their own licences: [ringan/public/audio/CREDITS.md](ringan/public/audio/CREDITS.md).
- The photographs used as references are listed in `docs/research/`; none is included.
