# quilt-jepa pong-surprise findings

Wave-49 P3 used a 3× mean-surprise bar and failed at 1.098 on a 2×2 intruder.

This experiment flipped the ball velocity after 24 ticks, then separately teleported the ball.

Velocity-flip, 5 seeds: mean ratio 0.90–1.22, max ratio 0.87–1.30. Neither crossed 3×.

Teleport follow-up (`teleport.mjs`): 5 seeds, all 195 other interior targets each. Mean ratio 0.72–1.49, max ratio 0.70–1.36. Nothing crossed 3×. An earlier draft quoted mean 0.56–0.80 and max 1.07–1.30 from a run whose code was not kept; those figures could not be reproduced and are withdrawn. The conclusion is the same.

The wave-field already moves every tick, so a ball event does not clear the registered 3× bar. Max-cell surprise did no better than the mean here: neither statistic detects the event.
