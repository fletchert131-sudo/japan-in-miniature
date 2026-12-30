# Japan in Miniature

**[Explore Japan in your browser](https://demo-japan-in-miniature.vercel.app/)**

I built four little worlds you can turn in your hands. Drag a model through a full day, then choose a place to fly down to street level, skim across a lake or dive below the surface.

[![Tokyo in miniature with Shibuya Crossing marked on the model](images/tokyo.jpg)](https://demo-japan-in-miniature.vercel.app/#tokyo)

## Try the shot from the video

Open [Tokyo](https://demo-japan-in-miniature.vercel.app/#tokyo) and choose **Enter Shibuya**. Watch the trains as the camera drops towards the crossing. At street level, look for the red umbrella.

The camera path is in [descent.js](source/descent.js). The first column of each row in `track` marks progress through the flight. The other values move the camera, its target and the lens. The walkers have their own [routes](source/commute.js) and [step cycle](source/gait.js).

## Three more journeys

| [Mount Fuji](https://demo-japan-in-miniature.vercel.app/#fuji) | [Niseko](https://demo-japan-in-miniature.vercel.app/#niseko) | [Okinawa](https://demo-japan-in-miniature.vercel.app/#okinawa) |
| --- | --- | --- |
| [![Mount Fuji above Lake Kawaguchi](images/fuji.jpg)](https://demo-japan-in-miniature.vercel.app/#fuji) | [![Ski runs through the trees at Niseko](images/niseko.jpg)](https://demo-japan-in-miniature.vercel.app/#niseko) | [![Below the surface off Zamami Island](images/okinawa-inside.jpg)](https://demo-japan-in-miniature.vercel.app/#okinawa) |
| Follow a [rowing boat](source/boats.js) across the lake. | Trace the [skiers](source/ski.js) through the firs. | Swim over the [coral reef](source/reef.js). |

## Run it locally

With Node.js and npm installed, run these commands from the project folder.

```sh
npm ci
npm run build
npm run check
```

Open `site/index.html` in a modern browser. The build packs the scenes, images and type into one file. Once built, it works offline. The travel guide links need an internet connection.

[main.js](source/main.js) handles the map and controls. [world.js](source/world.js) selects the scene and camera. [pack.mjs](pack.mjs) makes the standalone page.

I built this independent travel concept with AI. I compressed the geography to fit each scene. The website opens in the clouds. The film has its own opening and soundtrack.

Built with [Three.js](THREE-LICENSE.txt) and [Manrope](art/Manrope-OFL.txt).
