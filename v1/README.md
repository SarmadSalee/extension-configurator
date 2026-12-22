# Extension Configurator – prototype

**Live:** https://sarmadsalee.github.io/extension-configurator/

A step-by-step configurator with a live **3D, 360° preview**: drag to orbit around the extension, scroll or pinch to zoom, use the camera presets (Garden, Front, Side, Top, Back) or the 360° auto-rotate. The preview also has a day / evening toggle, and **Share design** copies a link that reopens the exact configuration.

### Running it locally
The 3D view has to be served over http, because browsers block WebGL textures on `file://`. From this folder, run:

```
python -m http.server 8000
```

Then open http://localhost:8000. If you open `index.html` straight from disk, it still works but shows the 2D preview instead of 3D.

No build step is needed. three.js r147 (MIT licence) is included in `vendor/`, so the page has no CDN dependency apart from Google Fonts.

## Steps
1. Size: depth and width, with sliders. m² and the shell price update live.
2. Facade: brick, Keralit/PVC or wood, each shown as a photo card.
3. Roof: covering (EPDM, bitumen, gravel, sedum), roof trim and roof windows.
4. Windows: frame material and colour (PVC, aluminium, wood) and the door type.
5. Extras: overhang, LED spots, wall lights, socket, tap and downpipe.
6. Interior: plastering, underfloor heating, radiator and lighting. The preview switches to the inside view.
7. Quote: site questions, a full price breakdown and the contact form.

The 3D model (`scene3d.js`) is rebuilt from the chosen materials every time an option changes. When the camera swings behind the house, the house fades out so the 360° orbit is never blocked. Option cards and the interior view use lightweight SVG illustrations.

## Using your own product photos
All material images are in `images/`:

```
images/cladding/  brick-red.jpg, pvc-grey.jpg, wood-cedar.jpg …
images/roof/      epdm.jpg, sedum.jpg …
images/frame/     pvc-anth.jpg, alu-black.jpg …
images/trim/      alu.jpg, zinc.jpg
images/overhang/  pvc.jpg, wood.jpg
```

The current images are generated placeholder textures. To use your own, replace a file with your photo under the same name. Use square, seamless (tileable) close-up material shots of about 512×512 px. Each image is used both as the card photo and as the texture wrapped onto the 3D model, where one image covers about 1 m of wall.

## Adding or changing products and prices
Everything is set in the `GROUPS` object near the top of the `<script>` in `index.html`:

```js
{ id:"brick-red", tab:"Brick", label:"Classic red brick", img:"cladding/brick-red.jpg", price:0 }
```

- `price` is a fixed amount in €. `perM2` is an amount in € per m² of the extension.
- `BASE_PER_M2` sets the price of the shell.
- To add a new tab (for example "Natural stone"), add it to `tabs` and give its options that `tab`.

All prices are placeholders.

## Quote form
For now, **Request quote** only logs the full configuration and the customer's details to the browser console (search for `console.log("Quote request"`). Replace that line with a `fetch()` to your backend, or to an email or CRM service.
