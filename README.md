# Extension Configurator – prototype

Open `index.html` in a browser. No build step and no server needed.

## Steps
1. Size: depth and width, with sliders. m² and the shell price update live.
2. Facade: brick, Keralit/PVC or wood, each shown as a photo card.
3. Roof: covering (EPDM, bitumen, gravel, sedum), roof trim and roof windows.
4. Windows: frame material and colour (PVC, aluminium, wood) and the door type.
5. Extras: overhang, LED spots, wall lights, socket, tap and downpipe.
6. Interior: plastering, underfloor heating, radiator and lighting. The preview switches to the inside view.
7. Quote: site questions, a full price breakdown and the contact form.

The preview on the right redraws with the chosen materials every time an option changes.

## Using your own product photos
All material images are in `images/`:

```
images/cladding/  brick-red.jpg, pvc-grey.jpg, wood-cedar.jpg …
images/roof/      epdm.jpg, sedum.jpg …
images/frame/     pvc-anth.jpg, alu-black.jpg …
images/trim/      alu.jpg, zinc.jpg
images/overhang/  pvc.jpg, wood.jpg
```

The current images are generated placeholder textures. To use your own, replace a file with your photo under the same name. Square, close-up material shots of about 512×512 px work best, because each image is used both as the card photo and as the texture in the live preview.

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
