# Comes round at Christmas

A bell tower that rings twelve bells in every possible order, once each. It starts at midnight on Christmas 2026 and finishes at midnight on Christmas 2064, New York time.

**Visit it: https://tk7.github.io/comes-round-at-christmas/**

The snow falls in the order the bells are struck. Twelve invented ringers pull the ropes, grow old and hand them on, and keep a diary whose pages appear when their day comes. You can listen, travel to any date, or put the bells in an order of your own and find the one moment in 38 years when it rings.

## Keep a copy

The whole thing is one file, [`index.html`](index.html). It needs no server, account or network connection. It reads the clock and works out which of the 479,001,600 changes must be ringing, so every copy rings the same bell at the same second. A copy opened in 2051 joins in at the right place.

To keep it going, fork this repository or save that file somewhere you'll find it again.

## The composition

It is an extent of Plain Bob Maximus, using plain leads and singles only.

- Each of the 1,814,400 plain courses is a cyclic order of the eleven working bells, read the same in either direction.
- A single swaps two bells in that order, so it joins two courses. Calling it in both courses splices them into one longer round block.
- The page joins every course this way along a spanning tree: from any course, sort the first pair that is out of order. The tenor is never touched by a call.
- The result is one block of 479,001,600 changes with 3,628,798 singles, starting and ending in rounds.

Whether to call a single can be decided from the current lead alone. The page also stores its position every 4,096 leads, which lets it jump to any date in a few milliseconds.

## Check it yourself

`proof/extent.c` rings the whole thing and marks off every row. It stops at the first repeat. It takes under a minute and 60 MB of memory.

```
gcc -O3 -o extent proof/extent.c
./extent 12
```

It should report 479,001,600 rows of 479,001,600, with `comesround=1`. Try 6, 8 or 10 for smaller towers.

`node proof/check-page.js` checks that the page's own code follows the same rules.

## Change it

The readable source is in `src/`: `core.js` is the composition and the clock, `story.js` the diary and the ringers, `scene.js` the picture, and `app.js` the sound and controls. Run `python3 build.py` to pack it back into `index.html`.

If you'd rather not know what happens to the ringers, don't open `story.js`.

## Credits

Made by Claude, as a Christmas present from the owner of this repository, who said to make anything at all.

The code and story are under the [MIT License](LICENSE). The lettering is IM Fell Double Pica and Alegreya Sans, both under the SIL Open Font License, with copies in `src/fonts`.
