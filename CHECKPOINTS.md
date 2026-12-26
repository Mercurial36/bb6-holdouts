# Reproduction log

Run `node verify.mjs` before using the accelerator. The blank-tape simulation
finds rounds 0 through 10 at steps 6, 20, 72, 162, 316, 522, 724, 1088,
1700, 2528 and 3480. The literal recursion matches through round 14.
The independent binary implementation matches every packed word through round
1000. On the additional test set all 21,845 binary rounds completed, with
16,461 matching accelerated evaluations and 5,384 explicit guard failures.

Run `node orbit.mjs 100000` to print JSON checkpoints. SHA-256 covers only
the ASCII bits of w_n from the scanned cell outward to the last 1, with no
newline. The third column is the bit length of the largest pending exponent
observed at a loop boundary during the round producing w_n. It is neither a
step count nor the maximum over all earlier rounds.

| Round | Word bits | Exponent bits | SHA-256 |
|---:|---:|---:|:---|
| 1000 | 11716 | 1946 | 0bd588dd05e7c322f9ba648e8799e21a27bd6001f219fb0fa65b5830c168e1ea |
| 10000 | 117784 | 19925 | 66ae02eb1416f9ab1d497ca37b6dcafb545e0d9c68d9d382c74a749378b5042e |
| 20000 | 235641 | 39921 | c64248ec62c66399321292bf4ae893b340056f7d921055d2b09835c39800212d |
| 30000 | 353498 | 59900 | 64a794f1bb5eb0da9f05cd8ae212af0fe085604b23518f85fc8da423dcf0a1f6 |
| 40000 | 471352 | 79909 | bdf96f3f646805bc3f2bf299b33ce52ef2afb4d1e9e7bf41c9f909e1a4b9218e |
| 50000 | 589209 | 99906 | 85ca27b6a681278c4570e9375366e099f63e3675ad471ebc2d39c5718842921a |
| 60000 | 707063 | 119886 | 94425262f616649bf258b678e1d5564dbe1f0be1c957036a84b1c9f4df11d7e9 |
| 70000 | 824920 | 139916 | c9af70f4f623e4607f3ecd13a5c7e45f84971199eaf0c3290475676c063ad15f |
| 80000 | 942777 | 159907 | c7a794ad2a1f2d4247e15e464a6a26a95ef2a913e26ab0423ec64fc75d89c2ad |
| 90000 | 1060631 | 179884 | bb0421929811ac4f20a909d30310ac65d79f39f405c3feb841bc58c2be2c0877 |
| 100000 | 1178488 | 199891 | 51d88c9721974e9d577a736bdd29874c26aa103d92cd73c42390769a0f9b2a33 |

The run through round 100,000 completed without a failed guard. The last
row gives a finite survival bound of **at least 2^199890 machine steps**
by the [decrement accounting argument](README.md#translating-an-exponent-into-a-time-lower-bound).
Only the first ten rounds were replayed directly on the raw transition table.
The large run is a computational result using the accelerator, without a
proof-assistant check of the implementation.
