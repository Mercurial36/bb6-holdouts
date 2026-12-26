import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'

// P = 10, X = 1010. Positive run lengths encode X, -1,-2,-3
// encode 010,110,100. Tail is bijective ternary (nearest digit first).
export const start = () => ({runs:[2,-1,1,-1,3], tail:10n}) // after round 8
export function advance({runs,tail}) {
  let i=0, phase='10', q=1n, peak=q
  const out=[]
  function xs(n) {
    if(out.at(-1)>0) out[out.length-1]+=n
    else out.push(n)
  }
  function divide() {
    assert(q>0n)
    out.push(-1-Number((q-1n)%3n))
    q=(q+2n)/3n
  }
  for (;;) {
    if(q>peak) peak=q
    if(i===runs.length && phase==='') {tail+=q; break}
    // A failed guard means unsupported input, never a claim of halting.
    assert(q>0n,'unfinished carry')
    let t
    if(i<runs.length) t=runs[i++]
    else if(tail) {
      t=-1-Number((tail-1n)%3n)
      tail=(tail+BigInt(t))/3n
    } else {
      if(phase==='10') {xs(1);tail=2n*q-1n}
      else tail=q-1n
      break
    }
    if(t>0) {
      if(phase==='1') {
        q--; divide(); phase='10'; t--
      }
      if(t) {xs(t); q<<=BigInt(t)}
    } else if(phase==='10') {
      if(t===-1) divide()
      else {xs(1); q=2n*q+(t===-2?-2n:-1n); phase='1'}
    } else if(phase==='1') {
      if(t===-3) {q--; divide(); q--}
      else {xs(1); q=2n*(q-(t===-2?1n:0n)); phase=''}
    } else {
      q-=BigInt(3+t)
      divide()
    }
  }
  while(out.at(-1)<0) tail=3n*tail-BigInt(out.pop())
  return {runs:out,tail,peak}
}
export function bits({runs,tail}) {
  const digits=['','010','110','100']
  let s='10'+runs.map(t=>t>0?'1010'.repeat(t):digits[-t]).join('')
  while(tail) {
    const d=1n+(tail-1n)%3n
    s+=digits[Number(d)]
    tail=(tail-d)/3n
  }
  return s+'1'
}
export function report(n,state) {
  const word=bits(state)
  return {round:n,bits:word.length,peakBits:state.peak.toString(2).length,
    sha256:createHash('sha256').update(word).digest('hex')}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const n=Number(process.argv[2]??10000)
  assert(Number.isSafeInteger(n)&&n>=9)
  let state=start()
  for(let j=9;j<=n;j++) {
    state=advance(state)
    if(j===n||j%10000===0) console.log(JSON.stringify(report(j,state)))
  }
}
