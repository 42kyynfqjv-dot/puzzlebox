import test from 'node:test';
import assert from 'node:assert/strict';
import {venues} from '../engine/second/catalog.js';
import {albumFor,score} from '../public/score.js';

// The signature ignores title, seed, dynamics, key, exact tempo and jitter.
// A renamed or simply transposed track cannot create a novel signature.
function signature(track,part){
  return JSON.stringify(part.events.map(x=>[Math.round(x.when*track.tempo/30),
    x.midi-track.tonic,Math.round(x.duration*track.tempo/30)]));
}
test('all venues have seed-dependent, varied, bounded and deterministic albums',()=>{
  const covers=new Set(),sizes=new Set(),profiles=new Set(),shapes=new Set(),voices=new Set(),meters=new Set();
  let composed=0;
  for(const venue of venues){
    const albums=['MARGIN-75','LANDING-48'].map(seed=>albumFor(venue.id,venue.family,seed));
    assert.deepEqual(albums[0],albumFor(venue.id,venue.family,'MARGIN-75'));
    assert.deepEqual(albums[0].tracks[0].profile,albums[1].tracks[0].profile);
    covers.add(albums[0].title);
    const t=albums[0].tracks[0];
    profiles.add([venue.family,t.tonic,t.mode,...t.profile].join(' '));
    for(const album of albums){
      const {tracks}=album;
      assert(tracks.length>=5&&tracks.length<=10);
      sizes.add(tracks.length);
      assert.equal(new Set(tracks.map(t=>t.name)).size,tracks.length);
      const inside=new Set();
      for(const track of tracks){
        meters.add(track.meter);
        const part=score(track),list=part.events,code=signature(track,part);
        inside.add(code);shapes.add(code);
        if(!track.number)assert.deepEqual(score(track),part);
        composed++;
        assert(part.length>=38&&part.length<220);
        assert(list.length>70&&list.length<425);
        let previous=-1;
        for(const x of list){
          assert(x.when>=previous && x.when<=part.length);
          assert(x.velocity>0&&x.velocity<=1&&Math.abs(x.pan)<=1);
          assert(x.duration>0&&x.duration<9);
          assert(x.midi>=33&&x.midi<=89);
          previous=x.when;voices.add(x.voice);
        }
      }
      assert.equal(inside.size,tracks.length);
    }
    assert.notEqual(signature(t,score(t)),signature(albums[1].tracks[0],score(albums[1].tracks[0])));
  }
  assert.equal(sizes.size,6);
  assert.equal(voices.size,10);
  assert.equal(meters.size,4);
  assert.equal(covers.size,100);
  assert.equal(profiles.size,100);
  assert(shapes.size>=composed*.99);
  console.log({composed,relativeScores:shapes.size,familyProfiles:profiles.size});
});
