# A growing prefix and a ternary accelerator for BMO 11

**Partial result. Halting remains open.** This project studies the blank-tape orbit of

    1RB0LD_0RC---_1LD0RF_0LE0RA_0RA1LF_0LA1LB

The [upstream Lean development](https://github.com/google-deepmind/cryptids/blob/b4d84c3c5a9561a5b5eaac611262014a367e8446/BusyBeaver/BB6/Accelerations/OdometerReduction/M_1RB0LD_0RCHHH_1LD0RF_0LE0RA_0RA1LF_0LA1LB.lean)
identifies this as a reflected macro-equivalent of the machine in
[Beaver Mathematical Olympiad problem 11](https://wiki.bbchallenge.org/wiki/Beaver_Math_Olympiad).
The arguments here use that odometer reduction. They concern this exact table and
the rightmost rewrite order. No classification as a non-cryptid, formal verification
of the new arguments, or priority claim is intended.

## What the calculation establishes

* After round 8, every two further completed rounds add at least one guaranteed
  copy of 1010 to a particular prefix. This is an infinite family of implications.
* A four-block language guarantees safe completion of one round. A two-block
  example shows why induction on that language alone fails.
* A guarded transducer checks a finite orbit using binary shifts and one
  bijective ternary integer. See [checkpoints](CHECKPOINTS.md) for results.

Run with Node.js 24, no packages required.

    node verify.mjs
    node orbit.mjs 10000
    node orbit.mjs 100000

The last command can take several minutes. The tests simulate the raw TM through
round 10, literally expand the recursion through round 14, and compare a separate
binary evaluator with the packed orbit at every round from 8 through 1000.
They also enumerate all 21,845 suffixes of up to seven blocks after the prefix
below. Every accepted answer is compared bit for bit. An assertion failure in
the accelerator means the shortcut did not certify that input.

## From the tape to one round

Read the scanned bit and then the bits to its left in outward order, with
implicit trailing zeros. At a checkpoint the state is A and the cells strictly
to the right are 0101 followed by zeros. The first such checkpoint used here
is step 6, with word w_0 = 000... . Let f be the partial operation of evaluating
one # in the BMO rules, always processing the rightmost # first.

    f(0u)     = 1u
    f(11u)    = 10u
    f(100u)   = 010 f(u)
    f(1010u)  = 1010 f?(u)
    f(10110u) = 10101u
    f(10111u) = blocked

A round maps w to 10 f(w). For clarity, the exponent denotes iteration.
To see the connection to the machine, track q = 1 + cap of the odometer in
the linked proof, starting at 1. The three nonrecursive successful cases
change the word as shown and spend one unit. Spending the last unit drains
the odometer. Reading 1010 pushes L0 and doubles q. Reading 100 pushes L2,
replacing q by ceil(q/3). At drain time the output starts with 10, followed
in push order by 1010 for L0 and a digit D(q) for L2 using its pre-push q.

    D(3j+1) = 010 = b
    D(3j+2) = 110 = c
    D(3j+3) = 100 = d

This follows from the upstream drain_dec invariant and mod3Bits on cap = q-1.
Equivalently, f cycles 100 -> 010 -> 110 -> 100, applying f to the suffix
on the first transition only. Thus for q positive,

    f^q(100u)  = D(q) f^ceil(q/3)(u)
    f^q(1010u) = 1010 f^(2q)(u).

These identities also preserve failure. They give the binary evaluator in
verify.mjs. The repository does not assume an equivalence for arbitrary
rewrite schedules.

## Prefix theorem

Write X = 1010 and P = 10 X X b X b X X X b. At step 1700 the verifier
finds w_8 = P d 1, with implicit zeros. For every completed round n >= 8,

    w_n starts with P X^floor((n-8)/2).

Proof. Evaluating f on P u leaves an extra 10 immediately before each block
being processed, since 10 X = X 10 and 10 b = 100 10. The successive
exponents after the eight blocks are 2, 4, 2, 4, 2, 4, 8, 16, followed by
6 after the final b (nine blocks in total). Each division emits b. Therefore

    10 f(P X^k u) = P X^k f^(6*2^k)(10 u).

If u starts with 10, another X is emitted. If it starts with 11, the next
bit either blocks the evaluation or gives 10110, which becomes 10101 and
therefore retains X under all remaining iterations. If u starts with 0,
the exponent is divisible by three and the output begins with d. In the
next round 10 d begins with X. Every completed round thus preserves k and
every two completed rounds increase the guaranteed k by at least one.
Induction proves the claim. The formula also localizes the remaining
difficulty. An arbitrarily long such prefix followed by 111 still blocks.

## A one-round safety lemma

Let a coded word be 10 followed by a finite string of X,b,c,d and then a
single 1 with implicit zeros. Every coded word completes one round.

Proof. Maintain a pending prefix p in {10, 1, empty} ahead of unread blocks.
The following table accounts for f^q on p plus one block, leaving the
indicated prefix on the next unread input. Write H(r) for emitting D(r)
and passing on ceil(r/3). Rows are applied only while q is positive.

    p       block   output        new p   new q
    10      X       X             10      2q
    10      b       D(q)          10      H(q)
    10      c       X             1       2(q-1)
    10      d       X             1       2q-1
    1       X       D(q-1)        10      H(q-1)
    1       b       X             empty   2q
    1       c       X             empty   2(q-1)
    1       d       D(q-1)        1       H(q-1)-1
    empty   X       X             empty   2q
    empty   b,c,d   D(r)          empty   H(r)   r=q-2,q-1,q respectively

For example, 1 X = 11010 becomes 10010 in one operation. Likewise 1 d
becomes 1000, where after processing 100 one further operation changes
the remaining 0 to 1. For 10 c the first operation makes 10101.
The rows follow by substitution in the equations above.

If q runs out, the unprocessed bits are simply copied. In particular, when
q=1 in the 1 X or 1 d row the first operation already finishes the round.
In the final row with r<=0 the operations only advance b to c or d, or c
to d. None of these cases blocks. At the terminal 1, pending 10 gives
X followed by zeros, pending 1 gives 11 followed by zeros, and the empty
prefix gives 100 followed by zeros. The first two reduce to the third
after emitting X and spending one of 2q operations, or spending one of q
operations, respectively. The third case terminates by the addition rule
below. This exhausts all inputs and proves the lemma.

Closure fails. The coded word 10 c c 1 gives 10101011101. In the next
round an initial X exposes 10111 and blocks. This example is a test input,
not a claimed point on the blank orbit.

## Packing the suffix

After the last X, encode b,c,d as 1,2,3 in base three, least significant
digit first. The terminal 1 represents the empty digit list, value zero.
One f increments this integer. Indeed b becomes c, c becomes d, and d
becomes b with a carry. At the terminal 1 the carry creates b followed by
another terminal 1. Thus an aligned suffix takes q operations by adding q
once. Runs of X multiply q by powers of two.

The implementation deliberately stops when its table would need an
unsupported partial output. Successful runs prove closure only along the
checked finite segment. A sufficient remaining goal is to prove the guards
hold forever from round 8. Failure of a guard would require examining the
residual bits, and would not by itself decide the machine.

## Translating an exponent into a time lower bound

Consider a loop boundary with positive exponent q on a successful trace.
The unprocessed binary word is the phase followed by the remaining blocks
and terminal 1. Emitted digits describe the eventual drain, so they are
not part of this unprocessed word. Every such boundary before the final
ternary addition corresponds to the binary evaluator with the same q.
For example a run of k copies of X represents k pushes, and the resulting
q is exactly the old q times 2^k. No exponent internal to the final
ternary addition is needed for this bound.

At that point mark the whole current odometer S. Its capacity is q-1.
Later pushes put tokens in front of S. Before the round ends the machine
must drain through S. In the expansion of the upstream runHL_dec_aux
and run_drain_aux proofs, the following accounting holds.

* Decrementing an extra binary token makes zero or one recursive decrement
  on its tail. Decrementing an extra ternary token makes three.
* Draining an extra binary token at zero capacity drains its tail at zero.
  Draining an extra ternary token first spends the tail's residual capacity
  (0, 1 or 2) by recursive decrements, then drains it at zero.
* Hence, until the drain reaches the marked depth, the marked suffix changes
  only by decrement calls at that depth. Each drops its capacity by exactly
  one by cap_dec. Length is unchanged. At the final drain its capacity is zero.

Thus q-1 completed decrements at that depth occur in disjoint positive-length
TM intervals. The drain itself takes at least one more step. This proves a
lower bound of q steps for the round. In particular an observed exponent
of bit length B certifies at least 2^(B-1) steps, conditional on the
calculation and the cited reduction. This is a finite survival bound for
this table. It cannot establish a BB(6) lower bound without eventual halting.
