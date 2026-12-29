import test from 'node:test';
import assert from 'node:assert/strict';
import {atlas} from '../engine/second/catalog.js';
import {plate} from '../public/atlas.js';
import {postmark} from '../public/postmarks.js';
import {invitation} from '../public/invitations.js';

test('every address has a distinct elevation and stamp, independent of weather and lights',()=>{
  const sites=new Set(),seals=new Set();
  for(const {family,id} of atlas){
    const cover=plate(family,'front',id);
    assert.equal(cover,plate(family,'front',id));
    assert.doesNotMatch(cover,/undefined|NaN|Infinity|<script|<text|\[object |href="[^#]/);
    const stamp=postmark(id);
    assert.match(stamp,/class="postmark"/);
    assert.doesNotMatch(stamp,/undefined|NaN|Infinity|<script|<text/);
    assert.ok(!seals.has(stamp),id);
    seals.add(stamp);
    // Strip the sky, weather, palette, glowing windows and foreground.
    // Changing which windows are lit must never count as another drawing.
    const elevation=cover.split('<g class="elevation">')[1].split('</g><g color=')[0]
      .replaceAll('-shut','-window').replaceAll(/#[0-9a-f]{6,8}/gi,'#ink');
    assert.ok(elevation.length>350 && !sites.has(elevation), id);
    sites.add(elevation);
  }
  assert.equal(sites.size,100);
  assert.equal(seals.size,100);
  assert.equal(postmark('<script>'),'');
});

test('an invitation is an offer to play the exact link, including its effective length',()=>{
  const cfg={v:'3',level:'gentle',kinds:['keys','logic','order','maps'],length:'short'};
  const card={site:'radio',venue:'Midvale Wireless',title:'A Very Short Shower',date:'11 April 1950',
    hook:'“Rain” <studio> & effects'};
  const out=invitation(cfg,card,atlas,0,true);
  assert.match(out,/Gentle · 4 puzzles/);
  assert.match(out,/A Very Short Shower/);
  assert.match(out,/“Rain” &lt;studio&gt; &amp; effects/);
  assert.match(out,/Remember on this device/);
  assert.doesNotMatch(out,/checked|<studio>|Ciphers|Numbers|waypoint|api\/|solution|look around/i);
  assert.doesNotMatch(invitation(cfg,card,atlas,0,false),/name="remember"/);
  assert.throws(()=>invitation(cfg,{...card,site:'unknown'},atlas,0,true));
});
