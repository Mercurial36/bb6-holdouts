import assert from 'node:assert/strict'
import {advance,bits,start,report} from './orbit.mjs'

// Work on ultimately-zero binary words. No tokenization assumptions.
function round(word) {
  let n=1n, out='10'
  while(n>0n) {
    if(word.length<5) word=word.padEnd(5,'0')
    if(word.startsWith('0')) {word='1'+word.slice(1); n--}
    else if(word.startsWith('11')) {word='10'+word.slice(2); n--}
    else if(word.startsWith('100')) {
      out+=['100','010','110'][Number(n%3n)]
      n=(n+2n)/3n
      word=word.slice(3)
    } else if(word.startsWith('1010')) {
      out+='1010'; n*=2n; word=word.slice(4)
    } else if(word.startsWith('10110')) {word='10101'+word.slice(5); n--}
    else throw Error('blocked at 10111')
  }
  return (out+word).replace(/0+$/,'')
}

// Literal rightmost # rewrite, including both recursive calls.
function roundOfHashes(x) {
  x=x.padEnd(5,'0')
  if(x.startsWith('0')) return '1'+x.slice(1)
  if(x.startsWith('11')) return '10'+x.slice(2)
  if(x.startsWith('100')) return '010'+roundOfHashes(x.slice(3))
  if(x.startsWith('1010')) return '1010'+roundOfHashes(roundOfHashes(x.slice(4)))
  if(x.startsWith('10110')) return '10101'+x.slice(5)
  throw Error('blocked')
}

const rules='1RB0LD_0RC---_1LD0RF_0LE0RA_0RA1LF_0LA1LB'.split('_')
const ones=new Set()
let h=0,state=0,time=0
function checkpoint(word) {
  // Head reads the first word bit. The right side is 0101 then zeros.
  const wanted=new Set([2,4])
  for(let j=0;j<word.length;j++) if(word[j]==='1') wanted.add(-j)
  for(;time<10000000;) {
    if(state===0 && ones.size===wanted.size && [...wanted].every(k=>ones.has(h+k))) return time
    const b=ones.has(h)?3:0
    const [write,dir,next]=rules[state].slice(b,b+3)
    assert.notEqual(write,'-')
    if(write==='1') ones.add(h); else ones.delete(h)
    h+=dir==='R'?1:-1
    state=next.charCodeAt(0)-65
    time++
  }
  throw Error('checkpoint timeout '+word)
}

assert.equal(round('101101101'),'10101011101')
assert.throws(()=>round('10101011101'),/blocked/)
assert.throws(()=>roundOfHashes('10101011101'),/blocked/)

const P='10'+'1010'.repeat(2)+'010'+'1010'+'010'+'1010'.repeat(3)+'010'
assert.equal(bits(start()),P+'1001')
let w='',packed=start()
for(let j=0;j<=1000;j++) {
  if(j<=10) assert.equal(checkpoint(w),[6,20,72,162,316,522,724,1088,1700,2528,3480][j])
  if(j>=8) {
    assert.equal(bits(packed),w)
    assert(w.startsWith(P+'1010'.repeat(Math.floor((j-8)/2))))
  }
  if(j===1000) break
  if(j>=8) packed=advance(packed)
  const next=round(w)
  if(j<14) assert.equal(('10'+roundOfHashes(w)).replace(/0+$/,''),next)
  w=next
}
assert.equal(report(1000,packed).sha256,'0bd588dd05e7c322f9ba648e8799e21a27bd6001f219fb0fa65b5830c168e1ea')


// Exhaust all short suffixes after the fixed prefix. Skip only explicit
// guard failures and compare every accepted word to the binary evaluator.
let checked=0, skipped=0
function checkSuffix(tokens,depth) {
  const runs=[2,-1,1,-1,3,-1,...tokens]
  let tail=0n
  while(runs.at(-1)<0) tail=3n*tail-BigInt(runs.pop())
  const input={runs,tail}
  const expected=round(bits(input))
  let result
  try {result=advance(input)}
  catch(e) {
    if(e.code!=='ERR_ASSERTION') throw e
    skipped++
  }
  if(result) {
    assert.equal(bits(result),expected)
    checked++
  }
  if(depth) for(const t of [1,-1,-2,-3]) checkSuffix([...tokens,t],depth-1)
}
checkSuffix([],7)
assert.equal(checked,16461)
assert.equal(skipped,5384)
console.log({checked,skipped})
console.log('Passed raw TM, literal rewrites, binary orbit and suffix checks.')
