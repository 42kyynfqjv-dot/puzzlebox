// Prefer furniture that supports each room's everyday use. These are scenery,
// so choosing between two suitable settings consumes no puzzle randomness.
const rooms={
  'Map Room':['study','A pair of dividers rests on an old sea chart.'],
  'Palm Court':['glass','Fan-shaped leaves catch the last of the light.'],
  'Writing Room':['study','Every pen is sharpened and the blotter is clean.'],
  'Linen Store':['stores','Between the folded sheets are little bags of lavender.'],
  'Dining Hall':['hearth','The silver has been laid for the evening service.'],
  'Garden Lounge':['glass','A bowl of lemons perfumes the whole room.'],
  'Porters’ Office':['stores','A luggage trolley has left tracks across the carpet.'],
  'Parcel Office':['stores','A length of brown string hangs from the scales.'],
  'Tea Room':['hearth','There is a warm scent of toast and black tea.'],
  'Waiting Room':['hearth','The worn floor tells you where people stand to look out.'],
  'Signal Office':['workshop','A fine film of oil shines on a set of spare levers.'],
  'Cloakroom':['stores','A woollen scarf trails over the back of a chair.'],
  'Telegraph Room':['workshop','A strip of punched tape curls into the basket.'],
  'Staff Library':['study','A pressed fern marks the page of a railway atlas.'],
  'Green Room':['hearth','A box of sugared almonds is doing the rounds.'],
  'Prop Store':['stores','Someone has labelled a cardboard crown “Real gold”.'],
  'Wardrobe':['workshop','A spool of scarlet thread rolls against the skirting board.'],
  'Orchestra Room':['study','The music stands cast long crooked shadows.'],
  'Scene Dock':['stores','Two painted houses lean against one another.'],
  'Upper Lobby':['glass','A stripe of sunlight falls on the gilt rail.'],
  'Rehearsal Hall':['hearth','Chalk lines on the floor mark an imaginary staircase.'],
  'Seed Library':['study','Little paper packets rustle in the draught.'],
  'Fern House':['glass','A single frond is unfurling against the glass.'],
  'Potting Shed':['workshop','A robin has left delicate prints in the spilled soil.'],
  'Study':['study','A pot of sharpened pencils stands beside the field guides.'],
  'Palm House':['glass','The oldest palm presses its leaves against the roof.'],
  'Drying Room':['stores','Roots and stems hang from lengths of cotton.'],
  'Orchid Gallery':['glass','A spray of tiny yellow orchids hangs overhead.'],
  'Chart Room':['study','A compass needle quivers with each passing boat.'],
  'Left Luggage':['stores','A battered suitcase wears a dozen bright labels.'],
  'Pilot House':['workshop','A folded pair of sea boots stands by the entrance.'],
  'Mail Room':['stores','Empty sacks slump against the pigeonholes.'],
  'Rope Store':['stores','Each coil of rope ends in a neat splice.'],
  'Lookout':['glass','A brass telescope points towards the far headland.'],
  'Bindery':['workshop','The new bindings smell of warm glue and leather.'],
  'Paper Store':['stores','Cream and ivory sheets are kept on separate shelves.'],
  'Reading Room':['hearth','Yesterday’s paper lies folded at the crossword.'],
  'Press Hall':['workshop','A single letter of metal type glints on the floor.'],
  'Proof Room':['study','A long red pencil has been worn down to a stub.'],
  'Ink Store':['stores','The smell of lampblack lingers on the shelves.'],
  'Engraving Room':['workshop','A spiral of copper curls away from a practice plate.']
};
const alternatives={
  study:['workshop','hearth','glass','stores'], workshop:['study','stores','glass','hearth'],
  glass:['study','hearth','workshop','stores'], hearth:['glass','study','stores','workshop'],
  stores:['workshop','study','hearth','glass']
};
export function furnish(room,entryDetail,used) {
  if(!room.id) {
    room.look='reception';
    room.detail=entryDetail;
    return;
  }
  const [look,detail]=rooms[room.name];
  room.look=[look,...alternatives[look]].find(v=>!used.has(v));
  used.add(room.look);
  room.detail=detail;
}

