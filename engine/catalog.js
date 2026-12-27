// The last three fields of each object are the stakes, the return, and its icon.
export const venues = [
  {
    id:'hotel', name:'The Saltwind Hotel', locale:'Brindle Bay',
    cover:'hotel', entry:'Reception', staff:['concierge','porter','housekeeper','pianist','night clerk','bellhop'],
    rooms:['Map Room','Palm Court','Writing Room','Linen Store','Dining Hall','Garden Lounge','Porters’ Office'],
    sense:['A gull taps its beak against the rain glass.','The brass service bell is polished to a mirror.','Someone has left a lemon peel curled in a saucer.'],
    treasures:[
      ['The Unsent Invitation','wedding invitation','The hotel’s very first guests are celebrating their golden wedding here. Their children had the original invitation sent over this morning.','At supper, the couple unfold the invitation together. They still disagree about who asked whom to dance.','letter'],
      ['The Winter Garden','garden sketch','A sketch on the back of an old menu is the only record of the winter garden before the sea wall came down. The gardeners need it by dusk.','The gardener grins at the little pencilled circles. Those are lemon trees. By spring, there will be lemons in the courtyard again.','map'],
      ['A First Night at Sea','silver brooch','A young steward starts aboard the mail boat tonight. His grandmother sent her gull-shaped brooch for his lapel.','From the end of the pier you see a little silver flash. The steward tips his cap as the boat pulls away.','pin']
    ]
  },
  {
    id:'rail', name:'Bellweather Station', locale:'The North Line',
    cover:'rail', entry:'Booking Hall', staff:['stationmaster','clerk','porter','inspector','messenger','dispatcher'],
    rooms:['Parcel Office','Tea Room','Waiting Room','Signal Office','Cloakroom','Telegraph Room','Staff Library'],
    sense:['Steam blurs the glass roof above the platforms.','A whistle sounds beyond the carriage sheds.','The floor trembles as a goods train rolls past.'],
    treasures:[
      ['The Last Return','return ticket','The branch line closes at sundown. Its first passenger, now in her eighties, has sent in the original ticket for validation on the last train.','The guard clips a tiny crescent in the ticket. Two neat holes, a lifetime apart. The whole carriage stands to wave.','ticket'],
      ['A Sunday Special','charter permit','A school has booked the observation car for a trip to the coast. The signed permit has to reach the guard before the children arrive.','The permit goes straight to the guard. As the train rounds the headland, thirty noses press against the glass.','letter'],
      ['The Silver Spike','silver badge','The station clockmaker retires tonight. The railway sent a badge made from the first silver watch repaired here.','The clockmaker turns the badge over and laughs. On the back is the tiny scratch left by an apprentice’s first repair.','pin']
    ]
  },
  {
    id:'theatre', name:'The Oriole Theatre', locale:'Copper Lane',
    cover:'theatre', entry:'Box Office', staff:['usher','carpenter','dresser','prompter','pianist','manager'],
    rooms:['Green Room','Prop Store','Wardrobe','Orchestra Room','Scene Dock','Upper Lobby','Rehearsal Hall'],
    sense:['The warm scent of sawdust drifts in from the stage.','A loose chandelier bead turns slowly in the draught.','Somewhere a pianist plays two scales and stops.'],
    treasures:[
      ['The Missing Coda','final page','The composer sent a new ending for tonight’s concert. There is only one handwritten copy and the orchestra is tuning up.','The conductor clips the page to the stand. The new ending is a solo for the shyest player in the orchestra. She earns the longest bow.','letter'],
      ['An Empty Playbill','portrait negative','The company’s founder has never appeared on a playbill. Her family lent the printer a glass negative for tonight’s anniversary.','Under the warm lobby lights the first playbill comes off the press. Every actor on the bill has learned something from the woman in the portrait.','photo'],
      ['The Little Brass Bird','oriole pin','The leading role has passed from parent to child for three generations. A brass bird has always been pinned inside the costume on opening night.','The new lead touches the bird under the collar. From the wings, two generations whisper the opening line.','pin']
    ]
  },
  {
    id:'garden', name:'The Glasshouse', locale:'Briar Hill',
    cover:'garden', entry:'Visitors’ Hall', staff:['botanist','gardener','keeper','artist','curator','guide'],
    rooms:['Seed Library','Fern House','Potting Shed','Study','Palm House','Drying Room','Orchid Gallery'],
    sense:['Drops slide down the sloping panes of glass.','A small robin hops along the paving stones.','The air smells of wet earth and orange blossom.'],
    treasures:[
      ['The Orchard That Was','seed packet','A retired gardener sent the last seeds from the old hill orchard. The school plot is ready for its first planting.','The children plant a row and save a handful for next year. Months later a small pressed leaf arrives in your post.','seed'],
      ['A Flower Without a Name','botanical plate','A white iris is about to bloom for the first time in years. Only one painted plate records the name given by the original grower.','The label is ready when the petals open. The iris bears the name of the grower’s tiny village.','photo'],
      ['The Bees’ Way Home','orchard plan','The village is restoring a line of beehives. The original planting plan shows which path through the garden must stay clear.','The keeper follows the pencilled path and finds an old stone bench beneath the ivy. By tea time it has visitors again.','map']
    ]
  },
  {
    id:'port', name:'Tern Island Landing', locale:'The Narrows',
    cover:'port', entry:'Ferry Hall', staff:['purser','deckhand','clerk','pilot','lamp keeper','porter'],
    rooms:['Chart Room','Left Luggage','Pilot House','Mail Room','Waiting Room','Rope Store','Lookout'],
    sense:['A rope knocks softly against a mast.','The floorboards carry the rhythm of the tide.','Salt crystals dust the sill like a pinch of sugar.'],
    treasures:[
      ['The Lightkeeper’s Letter','sealed letter','A retiring keeper has written down the names of everyone who ever tended the island light. The last mail boat leaves at dusk.','The island school reads the list aloud beneath the lighthouse. The last name is the teacher’s own.','letter'],
      ['A Mile of Blue','coastal chart','An artist has lent a hand-coloured chart for the new ferry saloon. The purser promised to hang it before the first crossing.','The purser hangs the chart beside a porthole. Three children take turns tracing the route on the glass.','map'],
      ['The Little Regatta','regatta pennant','The junior rowing club sent a folded silk pennant to lead the harbour parade. The tide is already turning.','The youngest rower hoists the pennant. Every boat in the harbour answers with a whistle.','flag']
    ]
  },
  {
    id:'press', name:'The Lantern Press', locale:'Market Square',
    cover:'press', entry:'Front Counter', staff:['printer','compositor','binder','engraver','clerk','editor'],
    rooms:['Bindery','Paper Store','Reading Room','Press Hall','Proof Room','Ink Store','Engraving Room'],
    sense:['The windows rattle in time with the cylinder press.','Fine paper dust hangs in a shaft of light.','There is a hint of linseed oil in the air.'],
    treasures:[
      ['A Face in the Crowd','copper plate','The village paper is printing a panorama of the fair. A tiny engraved plate holds the centre of the picture.','The press rolls again. A reader picks out his younger self in the crowd, halfway through a toffee apple.','photo'],
      ['The Midnight Edition','signed proof','The town finally has a library of its own. The mayor sent back the corrected invitation to its opening day.','The printer spots the correction just in time. In the margin the mayor has added “Children especially welcome.”','letter'],
      ['A Pocketful of Streets','street plan','The first pocket guide to town goes to press at dusk. A postman sent in a hand-drawn plan of the lanes that have no signposts.','The new guide carries every lane, down to a little alley the postman has labelled “Best place for blackberries.”','map']
    ]
  }
];
export const names = ['June','Nell','Bert','Hugo','Mara','Lena','Otis','Edwin','Sam','Reed','Tess','Cora','Ivy','Ash','Luca','Pip','Mae','Ida','Kit','Jo','Leon','Ada','Will','Noor','Rosa','Tom','Seth','Bess','Faye','Sol','Grace','Dora','Finn','Elsie','Lin','Ravi','Etta','Leo'];
// Each hazard changes how the item is stored and which observations survive.
export const incidents = [
  {id:'rain', opener:'A sudden squall rattled the windows.', cause:'rain began to blow across the open sorting table', motive:'keep the contents dry', wrap:'a waxed sleeve',
    traces:['Beads of water form a neat line along the counter. A rectangle in the middle is bone dry.','A wet towel hangs from the sash. The table below it has been cleared.','The window catch has snapped. The first gust scattered every loose label.'],
    note:'One dry sleeve left. Used it for the special delivery.', trace:'wax flakes', resolution:'The sleeve has water marks on the outside. Inside, every edge is dry.'},
  {id:'move', opener:'The painters arrived a day early.', cause:'the painters needed the entire counter clear', motive:'protect it from fresh paint', wrap:'a canvas pouch',
    traces:['Fresh cream paint stops abruptly at the outline of the sorting tray.','There is a pencilled warning on a dust sheet. “Clear the counter before we start.”','A brush rests on the blank back of a delivery label. The other side is solid cream.'],
    note:'Paint everywhere. I put the special delivery under canvas.', trace:'threads of canvas', resolution:'A streak of wet paint runs across the pouch. The canvas has done its job.'},
  {id:'parcel', opener:'A second delivery came in with the same wrapping.', cause:'two parcels came in with identical address labels', motive:'keep the two deliveries apart', wrap:'a striped envelope',
    traces:['Two identical strings have been cut and coiled beside a single address label.','Both carbon copies carry the same address. Only one bears a special delivery stamp.','A note to the next shift reads “Please stop using the old labels. We have a double again.”'],
    note:'I gave the special delivery a striped cover. The ordinary one can go on as usual.', trace:'striped paper', resolution:'A fresh label sits under the flap. The two deliveries have different recipients after all.'},
  {id:'repair', opener:'A loose shelf brought sorting to a standstill.', cause:'a bracket came loose above the sorting table', motive:'move it out of harm’s way', wrap:'a padded wallet',
    traces:['A bright patch on the wall marks the spot where a brass bracket used to sit.','A work ticket asks for a quick shelf repair before the next shift.','There are little flakes of plaster all over the sorting table. No parcels remain.'],
    note:'Cleared the table. I put the special delivery in padding until repairs are done.', trace:'tufts of felt', resolution:'The felt has caught a few crumbs of plaster. The contents are spotless.'},
  {id:'rush', opener:'An unexpected crowd arrived just before the change of shift.', cause:'the waiting crowd spilled into the sorting area', motive:'keep a private delivery out of public view', wrap:'a linen folder',
    traces:['An abandoned queue ticket lies on the wrong side of the staff rail.','A last-minute notice directs all visitors away from the sorting table.','The extra chairs have been stacked by the counter. A line of footprints runs between them.'],
    note:'Too many visitors in here. The special delivery is under linen until it quiets down.', trace:'linen fibres', resolution:'A discreet little label inside the folder reads “For the owner’s eyes only.”'}
];
