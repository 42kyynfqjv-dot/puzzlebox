// The visiting days on the 39-day itinerary, in chronological order.
// Each offset rotates the ten local bookings. The same object has two
// engagements five slots apart. A return to the same building advances
// 100 days (zero modulo ten), or
// 22 places round this itinerary. The offsets separate those appearances
// and also separate repeat titles on consecutive trips around the region.
export const stops=Object.freeze({
   0:['camera',0],  5:['capsule',4], 9:['lantern',2],  12:['office',6],
  17:['medal',8],  19:['curtain',4],20:['miniature',1],22:['photograph',2],
  28:['staff',3],  30:['pressing',7],32:['camera',5], 33:['lantern',0],35:['office',9]
});
for(const pair of Object.values(stops))Object.freeze(pair);
