# Gamimato button for games

The same button in every game, on the menu screen, linking to https://gamimato.com/

| | |
|---|---|
| Size | 209 x 48 CSS px (Godot: 209 x 48 units at the base scale). Always keep the proportions. |
| Minimum height | 44 px on screen, after the game's own scaling |
| Position | Bottom-right corner, 16 px from both edges, plus the phone's safe area |
| Clear space | 8 px to any other control |
| Normal | gamimato-button.svg or gamimato-button@3x.png (627 x 144, transparent corners) |
| Hover | Normal picture, scaled to 1.03 (optional) |
| Pressed | gamimato-button-pressed.svg or gamimato-button-pressed@3x.png |
| Keyboard focus | 3 px outline #FFFFFF, with a 2 px outline #1D1D1D outside it |
| Accessible name | "Gamimato, more games and apps" |
| Where it shows | Menu screen only, not during play |

Web: position fixed, `right: calc(16px + env(safe-area-inset-right))`, `bottom: calc(16px + env(safe-area-inset-bottom))`. Use a real link (`<a href>`).

Godot: a TextureButton with texture_normal and texture_pressed, ignore_texture_size on, stretch mode Keep Aspect Centered, linear filter with mipmaps, anchored bottom right.

Do not recolour it, add a shadow or type the name in another font. The name is already drawn as shapes, so no font is needed.
