// The visiting days on the 39-day itinerary, in chronological order.
// The second number rotates each occasion through the five locally
// available shows. A return to the same address advances 100 days, or
// 22 places round this itinerary. The offsets separate those appearances
// and also separate repeat titles on consecutive trips around the region.
export const stops=Object.freeze({
   0:['camera',0],  5:['capsule',4], 9:['lantern',2],  12:['office',1],
  17:['medal',3],  19:['curtain',4],20:['miniature',1],22:['photograph',2],
  28:['staff',3],  30:['pressing',2],32:['camera',0], 33:['lantern',0],35:['office',4]
});
for(const pair of Object.values(stops))Object.freeze(pair);
