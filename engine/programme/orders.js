// The commission is for something people at the counter can actually
// release. A label on a parcel, a signed check and the receipt refer to
// the same order. The main attraction may already be fixed to a building.
const orders=new Map();
for(const line of `
painted orchard arch|basket of silk apples
velvet train carriage|bundle of luggage labels
papier-mâché whale|sailor’s cloth cap
gilt dressing mirror|pair of stage lamps
tower with a crooked clock|little weather vane
striped studio aeroplane|pair of flying goggles
wooden street front|set of painted door signs
hand-painted film poster|box of colour proofs
velvet foyer settee|brass reservations plaque
travelling picture van|roll of village posters
maple bassoon|box of spare reeds
painted bass drum|pair of felt beaters
curved brass horn|velvet instrument sling
scalloped music desk|leather score folder
blue concert banner|gilt tassel set
jointed pelican|packet of tiny letters
painted gingerbread shop|tray of wooden buns
velvet camel|pair of stitched panniers
patchwork queen|tiny pearl crown
folding castle|model drawbridge
polished practice rail|pair of practice slippers
blue silk canopy|box of paper lanterns
floor-length practice mirror|gilt mirror crest
feathered dance fan|embroidered fan case
brass dance band lectern|reading light
green satin dragon|set of silk scales
carved gondola|striped model oar
peacock headdress|velvet headband
painted palace gateway|miniature coat of arms
gilded harp|set of harp strings
oak wind machine|roll of canvas
painted station clock|set of enamel numerals
giant speaking trumpet|brass mouthpiece
clockwork nightingale|painted wooden perch
papier-mâché moon|packet of silver stars
striped balancing chair|set of coloured foot pads
silver parade bicycle|silver bicycle bell
red ticket wagon|roll of admission tickets
painted ringmaster’s drum|pair of parade sticks
canvas giraffe|woven flower collar
rosewood music stand|case of music clips
painted cello case|bundle of tour stickers
junior upright piano|small piano stool
brass practice metronome|polished pendulum weight
cherrywood spinet|book of early airs
lace paper palace|sheet of window cutouts
jointed dragonfly|set of gauze wings
cut-paper locomotive|packet of paper smoke
hinged oak silhouette|little paper owl
painted glass lantern|box of coloured slides
green luggage trolley|set of luggage straps
carved buffet clock|painted waiter figure
blue enamel station sign|box of enamel letters
wicker racing hamper|woven basket lining
brass ticket press|bundle of ticket blanks
striped observation car|pair of striped cushions
map of the upper gardens|set of trail pennants
painted summit telescope|leather lens cap
winding wheel cutaway|sample of braided cable
cedar picnic shelter|set of picnic cups
oak centring frame|model arch
panorama of the valley|little survey tent
bricklayer’s sample wall|crate of pattern bricks
iron builder’s barrow|pair of wooden grips
suspended plumb bob|spool of survey cord
scarlet passenger cape|brass cape clasp
oak parcel chest|packet of parcel tags
painted route panel|set of tiny inn signs
leather coach apron|sample of harness leather
folding coach step|non-slip step mat
red observation balloon|model wicker gondola
canvas wind cone|red fabric pennant
silver propeller|polished blade stand
painted relief map|set of model landmarks
wooden cockpit trainer|pair of pilot’s headphones
painted fare board|packet of brass fare discs
brass bell rope guide|length of bell cord
open tram platform|painted step plaque
turned oak handrail|sample of polished oak
cream roof advertisement|box of lettering proofs
blue boundary post|county crest
cast-iron tariff board|bag of replica toll coins
carved inn sign|set of iron brackets
stone road roller|sample of road stone
leather traveller’s trunk|packet of steamer labels
green tandem|pair of bicycle bells
parcel tricycle|canvas parcel cover
wooden cycling horse|small leather saddle
enamel club shield|set of ribbon rosettes
pedal-powered printing press|packet of blank leaflets
red double-decker|painted route board
old bus stop shelter|folding timetable
painted ticket cabinet|box of coloured tickets
cream excursion coach|roll of destination signs
wooden parcel rack|leather luggage net
linen mail sack|bundle of souvenir letters
painted weather vane|brass compass card
silk parachute canopy|sample of silk cord
wireless message board|packet of telegram forms
bamboo reel stand|box of spare kite line
island mail cart|bundle of island postcards
brass cabin porthole|round photo mount
painted deck chair|striped canvas sling
wicker passenger basket|woollen basket liner
oak ferry wheel|brass hub plate
brass fog trumpet|maker’s mouthpiece
glass prism drum|packet of coloured filters
striped signal mast|pair of signal flags
keeper’s travelling desk|brass inkstand
painted relief of the reef|set of miniature buoys
club launch|triangular bow pennant
striped winner’s blazer|embroidered club badge
wooden training seat|leather seat pad
blue enamel course map|set of course markers
silver challenge bowl|engraved name plate
painted cabin door|painted door latch
red towpath handcart|bundle of towpath guides
elm lock gate section|brass hinge sample
canal mile board|set of mileage plates
copper galley range|small copper kettle
blue bathing carriage|box of novelty hats
tiled pool map|set of sample tiles
woollen bathing costume|pair of knitted cuffs
glass-fronted locker|numbered enamel plate
painted depth gauge|painted height marker
oak ship’s rib|sample of seasoned oak
copper diving helmet|pair of diving boots
workshop half-hull|strip of polished mirror
painted name board|box of gold leaf
blue sailmaker’s bench|ball of sail twine
wooden salt barrow|pair of barrow grips
carved salt cellar|silver salt spoon
glass evaporation tray|display of salt crystals
white loading scoop|set of brass weights
woven drying screen|square of woven reed
red canvas storm sail|packet of red cloth patches
sunburst awning|set of yellow fringes
stitched compass rose|card of coloured thread
timber sail stretcher|bundle of lacing cord
blue training dinghy|model tiller
brass float gauge|brass pointer
painted rock pool|box of painted pebbles
rolling wave tank|set of little paper boats
oak tide staff|strip of brass markers
harbour contour map|tray of sandbank models
ropework rocking chair|plaited cushion
coiled rope mat|coil of finished rope
bottle-green rope ladder|sample of ladder braid
woven canvas hammock|pair of hanging loops
model rigging frame|spool of model rigging
glazed travelling plant case|tray of travelling ferns
spiral fern stand|pot of maidenhair fern
blue glass watering globe|glass display cradle
wax model of a pitcher plant|little wax fly
painted palm house plan|set of miniature palms
straw observation hive|painted model bee
wooden comb press|block of beeswax
painted forage map|bundle of flower cards
giant pollen basket model|skein of yellow wool
copper honey tap|set of sample jars
willow picking cradle|pair of willow handles
painted apple ladder|basket of painted fruit
wooden fruit grader|tray of grading samples
wax pear display|set of wax leaves
iron orchard gate|small iron wren
painted tea caddy|packet of tea samples
woven sorting tray|bundle of tea stalks
copper tasting kettle|set of tasting bowls
porcelain hillside teapot|matching porcelain cup
cedar leaf roller|case of cedar samples
wrought-iron rose arch|bunch of iron roses
embroidered rose screen|stitched flower panel
framed rose chart|set of scent cards
glass perfume still|box of scent bottles
sculpted stone rose|carved leaf base
bentwood reading seat|pair of curved bookends
pressed leaf cabinet|packet of pressed leaves
woodland sound board|set of wooden beaters
plaster root cast|labelled twig collection
carved cedar gatepost|carved owl finial
four-wheeled seed cart|box of seed packets
tin garden scarecrow|polished spoon
hand-painted plot plan|set of numbered flags
potting bench|tray of terracotta pots
enamel harvest scale|set of enamel weights
bronze lily fountain|small bronze bird
glass-bottomed punt|pair of viewing glasses
framed lily pad print|box of ink samples
woven planting basket|bundle of water lilies
paper pond pavilion|set of paper lamps
oak sorting chest|set of seed envelopes
painted sunflower head|tray of sunflower seeds
sailcloth seed catcher|box of winged seeds
brass seed drill|box of graded seed
glass germination cabinet|packet of sprouting beans
ribbon seller’s wheel|reel of satin ribbon
blue delivery barrow|bundle of wrapped stems
metal flower clock|brass ladybird
painted stall canopy|set of painted swatches
wicker wedding arch|box of white bows
eagle-topped hand press|ream of proof paper
oak type cabinet|tray of brass type
giant wooden ampersand|sample of carved lettering
spinning newspaper rack|bundle of first editions
copper printing cylinder|sheet of copper proofs
green harvest jug|pair of harvest mugs
potter’s kick wheel|set of clay bowls
dappled clay pony|small clay feed bucket
tiled kitchen panel|pair of wooden spoons
glazed chimney pot|box of clay swallows
indigo sailcloth banner|sample of undyed cloth
pedal loom|pair of weaving pedals
framed wool sampler|bundle of raw wool
maple shuttle rack|set of maple shuttles
chequered wedding coverlet|pair of linen pillows
amber lamp shade|set of table shades
twisted glass cane|velvet cane rest
coloured bottle tree|sample of green glass
blue glass ship|strip of mirror glass
cut crystal fruit bowl|set of crystal fruit
swan automaton|little silver fish
longcase regulator|brass pendulum case
brass orrery|model of the moon
painted station clock face|pair of clock hands
musical mantel clock|set of miniature bells
marbled endpaper screen|book of marbled papers
brass paper beater|packet of linen samples
handmade paper lantern|set of translucent panels
oak deckle frame|roll of paper mesh
paper flower cart|basket of paper blooms
carved cello scroll|carved tuning peg
maple double bass|leather bow case
maker’s bending form|bundle of maple strips
painted violin case|painted village panel
wheel fiddle|polished crank handle
walking tin duck|small mirror pond
tinplate carousel|tiny green bicycle
painted delivery lorry|box of toy deliveries
mechanical orchestra|little tin conductor
clockwork laundry|packet of miniature shirts
lace ship’s wheel|pair of lace knots
walnut bobbin stand|box of turned bobbins
white lace parasol|set of lace leaves
lace-edged cradle|embroidered pillow
blue pricking board|packet of pattern cards
carved stone bench|pair of stone samples
slate weather dial|polished slate stand
marble drinking fountain|polished drinking cup
limestone shop front|set of carved letters
sandstone lion|sketch of the mason’s cat
revolving postcard stand|box of hotel postcards
polished tea trolley|set of matching teaspoons
blue beach tent|bundle of striped bunting
brass luggage lift model|miniature suitcase
ballroom chandelier|string of crystal drops
carved marble basin|pair of drinking bowls
glazed tile bench|panel of matching tiles
etched glass door|etched glass sample
copper water carrier|pair of small tin cups
mosaic spring map|packet of gold tiles
gingerbread town hall|box of biscuit figures
painted flour bin|little wooden windmill
wooden stamping block|tray of stamped loaves
blue handcart oven|basket of warm rolls
braided dough crown|woven presentation mat
red touring sledge|pair of woollen mittens
carved slope relief|set of model huts
painted ski locker|pair of junior skis
alpine weather station|brass weather dial
ash snowshoe frame|roll of webbing
willow sun shelter|set of woven plates
folding tea table|boxed tea service
painted lemonade urn|tray of lemonade glasses
striped rowing cushion|pair of striped covers
giant croquet hoop|set of painted mallets
chocolate clock tower|packet of sugar numerals
painted cocoa drum|box of cocoa beans
sugar lighthouse|little sugar boat
carved bonbon cabinet|box of fruit sweets
copper coating pan|tray of sugared almonds
tall brass coffee mill|bag of roasted beans
tile-topped writers’ table|box of writers’ ink
painted café awning|sketch of a nightjar
revolving cake cabinet|set of china plates
copper espresso urn|pair of coffee cups
butter sculptor’s cottage|set of butter flowers
cream separator|pair of cream jugs
copper milk churn|set of copper measures
carved cheese board|basket of cheeses
blue dairy cart|crate of blue bottles
settle with a high back|embroidered seat cushion
cooper’s sample barrel|set of barrel hoops
carved orchard gate|carved wooden pear
brass boot scraper|pair of walking boots
coaching inn signboard|painted coach panel
red counter stool|chrome foot ring
chrome milkshake mixer|set of tall glasses
illuminated menu wheel|packet of menu cards
painted road map|set of enamel road signs
enamel coffee pot|stack of breakfast cups
ladder on brass wheels|pair of brass rollers
oak catalogue desk|box of index cards
painted book wagon|bundle of new books
giant pop-up volume|little paper bookshop
red leather reading chair|reading cushion
purple fluorite tower|set of colour swatches
slate specimen cabinet|box of slate samples
polished agate slab|stand of polished stone
brass survey compass|leather compass case
glass crystal garden|packet of crystal seeds
rocking zebra|pair of wooden runners
dolls’ department store|box of dolls’ hats
clockwork seal|small striped ball
wooden pavement theatre|set of wooden actors
painted skittle set|pair of wooden balls
folding portrait camera|roll of black cloth
blue glass portrait|silver portrait mount
hand-tinted street scene|sample of street colours
three-legged field stand|folding camera shelf
painted studio backdrop|woven holiday suitcase
umber river study|box of earth pigments
marble portrait bust|velvet plinth cover
painted folding fan|folding fan rest
silverpoint drawing|silver drawing tool
carved picture surround|carved corner ornament
cabinet gramophone|packet of needles
brass speaking horn|brass horn bracket
wooden effects trolley|pair of stage shoes
red listening booth|box of dance records
silver disc press|set of test pressings
papier-mâché globe|wooden globe cradle
folding harbour chart|bundle of pilot notes
painted canal survey|set of tiny canal boats
raised railway map|packet of miniature rails
linen travelling atlas|roll of backing linen
silver-buttoned tailcoat|case of spare buttons
ribbon-trimmed mannequin|box of ribbon collars
embroidered riding skirt|pair of riding gloves
oak tailor’s dummy|case of tailor’s chalk
silk evening cape|sheet of silver stars
stone fern slab|set of fern prints
plaster footprint trail|pair of footprint casts
quarry sample trolley|velvet specimen box
giant shell study|tray of spiral shells
layered cliff model|box of rock samples
red pillar box|bundle of letter forms
giant postage stamp|set of proof stamps
painted mail ship|little canvas mailbag
leather sorting case|packet of route cards
brass letter scale|box of letter weights
brass transit telescope|set of lens covers
painted moon globe|plaster crater sample
folding star tent|box of constellation cards
clockwork eclipse model|model Earth
wide-field sky camera|packet of sky prints
spinning cup anemometer|set of wind cups
white instrument shelter|pair of thermometers
brass barograph|roll of ruled paper
striped sunshine recorder|box of recording cards
painted weather balloon|spool of balloon cord
reed nesting platform|set of model eggs
carved wooden bittern|bundle of marsh reeds
canvas field hide|pair of field glasses
painted migration map|set of migration threads
pressed reed panel|sheaf of golden reeds
blue glacier model|little wooden chalet
striped snow pole|set of snow markers
insulated field chest|sample of wool lining
crystal lattice sculpture|model snowflake
long wooden survey ski|pair of ski bindings
brass theodolite|folding sighting target
linen town plan|set of street labels
painted boundary stone|pair of county badges
oak drawing table|roll of tracing paper
red survey wheel|leather measuring tape
rotating colour disc|box of colour discs
pair of giant spectacles|set of large type cards
silvered mirror cabinet|sample of silvered glass
green glass lens|packet of meadow seeds
painted spinning lantern|set of painted glass strips
wooden whale tail|drawing of the full whale
copper listening bell|coil of listening tube
painted depth chart|box of sounding weights
striped marker buoy|sample of striped canvas
brass recording machine|set of wax blanks
wire dish model|sample of fine wire mesh
roll of sky traces|spare chart roll
wooden receiver cabinet|set of radio valves
brass direction finder|small portable transmitter
painted star field|pair of sky charts
silk butterfly kite|pair of silk streamers
glass caterpillar house|tray of fresh leaves
oversized flower model|model of a honeybee
folding butterfly screen|sheet of wing patterns
embroidered moth banner|case of embroidery silk
red time ball|set of signal flags
pendulum on a marble base|brass pendulum bob
painted world clock|ring of city names
ship’s chronometer|polished wooden case
oak signal desk|pair of headphones
oak rostrum|auctioneer’s mallet
hand-painted rocking horse|leather toy bridle
marquetry writing desk|box of inlay samples
floral carpet bag|pair of brass clasps
auction house weathercock|engraved compass plate
painted fish counter|basket of painted fish
silver fish slice|lined cutlery case
wooden ice barrow|tin ice mould
tall market clock|polished clock bell
painted fishing smack|set of model sails
oak revolving bookcase|set of travel books
painted shop sign|painted wooden bird
folding map volume|set of folded charts
green reading lamp|shade of green glass
illustrator’s wooden horse|set of miniature reins
copper spice mill|box of cardamom pods
painted ginger jar|small street painting
wooden spice boat|packet of cinnamon sticks
brass market balance|case of brass weights
embroidered pepper banner|bundle of silk peppers
willow hat trunk|single silk rose
velvet opera hat|hat stand
polished wooden hat block|book of felt samples
pink ribbon bonnet|pair of pink ribbons
black coachman’s hat|plumed hat band
painted silk parasol|painted pond mirror
brass umbrella stand|set of carved handles
striped market umbrella|strip of striped fringe
folding traveller’s umbrella|stitched travel sleeve
gilt shop weather vane|gilt umbrella figure
oak barrel organ|pair of paper songbirds
silver slide trombone|velvet slide case
carved drum cabinet|set of toy beaters
painted brass sousaphone|painted bell cover
green piano accordion|embroidered shoulder strap
three-tier tasting table|set of porcelain cups
tea clipper figurehead|painted dolphin carving
brass sample scoop|bundle of paper packets
framed auction catalogue|gilt catalogue frame
carved shipping chest|set of cedar samples
blue festival coat|pair of white cuffs
wooden resist block|roll of cotton prints
indigo sail|set of blue pennants
painted dye tub|set of cotton swatches
pleated cloth screen|strip of pleated silk
walnut writing slope|box of nibs
brass pen nib sign|wooden pen holder
blue glass ink reservoir|set of ink sample cards
painted paper cabinet|box of cream envelopes
giant blotting roller|roll of blotting paper
embroidered town map|bag of brass buttons
oak council chair|new seat cushion
painted market charter|little painted goose
carved balcony rail|carved oak leaf
blue civic banner|pair of blue streamers
giant boxwood knight|boxwood pawn
double chess clock|pair of clock dials
marble tournament board|set of marble pawns
folding chess table|pair of travel stools
painted garden rook|miniature garden gate
red leather skate|pair of red laces
silver ice cup|engraved cup stand
painted rink panorama|set of figure sketches
velvet rink jacket|box of mirror beads
carved rink sign|carved wooden skater
oak scoreboard|packet of score cards
cream pavilion clock|boxed minute hand
willow practice stump|small spirit level
striped team cap|embroidered team crest
wicker kit basket|pair of batting gloves
green sorting frame|tray of sample letters
painted parcel van|pair of painted van panels
leather bicycle satchel|brass bicycle bell
long brass counter|set of parcel scales
wooden stamp trolley|box of stamp pads
blue wedding carriage|spray of silver leaves
high-backed driver’s seat|leather knee rug
brass hub display|pair of hub caps
painted pony trap|set of carriage ribbons
leather picnic case|small honey jar
blue lane drum|coil of lane rope
painted changing cabin|striped bathing hat
brass start bell|set of stopwatches
glass mosaic wave|box of silver tiles
striped sun lounger|pair of sun hats
dragon lantern|pair of gold tassels
cut-paper lighthouse|model paper ship
silk fish lantern|set of silk fins
bamboo globe|bundle of bamboo strips
revolving star shade|packet of silver cutouts
painted saddle horse|pair of leather reins
blue show rug|embroidered stable badge
galvanised pony trough|silver water dipper
red exercise cart|pair of red wheel ribbons
leather prize saddle|set of brass stirrups
patchwork village quilt|box of printed squares
painted cake carousel|tray of iced cakes
timber fairground organ|packet of music rolls
willow produce tower|basket of prize apples
striped prize tent|bundle of award ribbons
`.trim().split('\n')){
  const [piece,order,...more]=line.split('|');
  if(!piece||!order||more.length||orders.has(piece))throw Error('Invalid collection for '+piece);
  orders.set(piece,order);
}
export function orderFor(piece){
  if(!orders.has(piece))throw Error('Missing collection for '+piece);
  return orders.get(piece);
}
