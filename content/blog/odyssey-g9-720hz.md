---
title: "Samsung’s 720 Hz Odyssey G9 has 720 rows to work with"
date: 2027-01-01
description: "The 49-inch Odyssey OLED G9 can double its refresh rate. Here’s what happens to a braking marker at the far end of a straight when you flip that switch."
tags: [gaming, hardware, monitors, samsung]
type: post
---

Put me in a racing sim and give me 49 inches of screen. Lovely. Now tell me how far down the straight I can read the number on the braking board.

That's the question I'd take to Samsung's CES demo. The new **49-inch Odyssey OLED G9 (49G95SJ)** has two 720s on the spec sheet. To get 720 Hz you also get 720 pixels from the top of the picture to the bottom.

[Samsung India's 31 December announcement](https://news.samsung.com/in/samsung-to-showcase-new-odyssey-gaming-monitor-lineup-at-ces-2027) is a preview for CES 2027. Samsung says launch dates and prices will follow and availability will vary by market. There's no India sale date in that announcement.

## Count the pixels in one frame

Both modes fill the same 32:9 screen. Here are the two signals Samsung lists and the time between refreshes at each ceiling.

| Pixels | Peak | Interval |
| --- | --- | --- |
| 5120 × 1440 | 360 Hz | 2.78 ms |
| 2560 × 720 | 720 Hz | 1.39 ms |

Halve the width and halve the height and you've gone from 7,372,800 pixels per frame to 1,843,200. That's **a quarter as many pixels per frame** for twice the refresh rate.

Say the board is 12 pixels tall in a screenshot at 5120 × 1440. Keep the same car, camera and field of view and it's about six pixels tall in the lower-resolution signal. The board still takes up the same bit of your windscreen. How early can you tell the 150 board from the 100?

## What the stopwatch says

The last column is just 1,000 divided by the refresh rate. A game delivering an even 180 fps produces a new frame every 5.56 ms. At a fixed 360 Hz there are two refresh intervals in that time. At 720 Hz there are four. The game still produced one frame.

Lowering the resolution might also get you more frames. That's the part I'd check on the PC doing the driving. If the simulation is already holding up the next frame, taking work off the GPU can leave the frame rate almost exactly where it was.

You can't read the monitor's input lag off that table. For an idea of what it takes to put a number on that, [RTINGS measures the light change at the centre of the screen](https://www.rtings.com/monitor/tests/inputs/input-lag) with a photodiode. I'd want that measurement in **both** modes, including whatever time the monitor takes to scale the smaller image.

## The replay I'd save

I'd save one lap and replay the same approach to the corner in both modes with the camera locked, dynamic resolution off and the same graphics settings. First pause at the same trackside fence post and try to read the board. Then play it at speed and look at the frame-time graph through the corner. A big fps number in the pit lane answers neither question.

One last wrinkle if you're looking this up. The [57-inch Odyssey Neo G9 in the same announcement](https://news.samsung.com/global/samsung-to-showcase-new-odyssey-gaming-monitor-lineup-at-ces-2027) is the G95NJ. Its faster mode goes up to 360 Hz at 3840 × 1080. Searching for just “G9 360 Hz” can land you on the *fast* mode of the 57 or the *detailed* mode of the 49. Take the model number with you.
