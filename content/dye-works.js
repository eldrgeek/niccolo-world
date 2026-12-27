'use strict';
// Separate from the novel chronology. Coordinates are approximate [longitude, latitude].
// A route reads backwards from the room. Bends describe schematic travel, never port calls.
const dyeWorks = {
  sources: {
    trade: ['Jo Kirby · Burgundian Black, “Material Realities of Dyeing Black”', 'Dyes and regions, the black trade, and the Bordeaux bill of lading in note 17.', 'https://burgundianblack.tome.press/chapter/3-material-realities-of-dyeing-black-trade-in-colorants-in-europe-c-1400-1700/'],
    care: ['Jenny Boulboullé & Sven Dupré · How Site Matters to Reworking with Makers', 'Burgundian Black, the Noir de Flandres workshop. A modern trial using later, sixteenth-century instructions for a fermentation vat.', 'https://burgundianblack.tome.press/chapter/how-site-matters-to-reworking-with-makers/'],
    vat: ['Cambridge University Botanic Garden · Woad', 'Dyes trail, Isatis tinctoria. Exposure to air and overdyeing with yellow.', 'https://www.botanic.cam.ac.uk/learning/trails/dyestrail/isatistinctoria/'],
    accounts: ['I. Houssaye Michienzi & D. Cardon · Artefact 16 (2022)', 'The Salviati dye company, pp. 149–151 and 154–161. Vat chemistry, alum purchases and the 1463 Florentine tariff.', 'https://journals.openedition.org/artefact/12120'],
    finds: ['Institute of Natural Sciences · Medieval dye plants', 'Brussels and Mechelen, finds in the riverbeds. Sediments span the 10th to 15th centuries.', 'https://www.naturalsciences.be/en/science/news/unique-medieval-dye-plants-discovered-in-brussels-and-mechelen'],
    yellow: ['Cambridge University Botanic Garden · Weld', 'Dyes trail, Reseda luteola. An English comparison for making green.', 'https://www.botanic.cam.ac.uk/learning/trails/dyestrail/resedaluteola/'],
    wool: ['George Holmes · Cely family (2004, revised 2008)', 'Oxford Dictionary of National Biography, opening extract. The family’s trade from the Cotswolds to Calais.', 'https://doi.org/10.1093/ref:odnb/52163'],
    grade: ['Alison Hanham · The Celys and their World (1985)', 'Chapter 5, opening summary. Judging fleece and a Bruges dispute in 1449.', 'https://doi.org/10.1017/CBO9780511522420.006'],
    ship: ['Tobias Daniels & Arnold Esch · The maritime transports of the Sermattei', 'Renaissance Studies 35 (2021), passage on the Burgundian galleys, October 1469 to early 1470.', 'https://epub.ub.uni-muenchen.de/91348/1/91348.pdf#page=12'],
    mine: ['Andrea Günster & Stephen Martin · A Holy Alliance (2015)', 'Review of Industrial Organization 47, p. 5. The Tolfa deposits and the port of Civitavecchia.', 'https://doi.org/10.1007/s11151-015-9465-0'],
    metal: ['Medieval Copper, Bronze and Brass (2018)', 'Proceedings of the Dinant and Namur symposium, introduction, pp. 21–22. Metalwork in the Meuse valley.', 'https://www.inrap.fr/sites/inrap.fr/files/atoms/files/medieval-copper-bronze-and-brass_2018.pdf#page=23']
  },
  objects: [
    {id:'vat', name:'Woad vat', title:'The woad vat', at:[15,55], craft:'Fermentation',
      lead:'When the dyer lifts the wool, the air finishes the job.',
      text:'In the warm, alkaline vat, fermentation changes the indigo in woad into a soluble form. It can now enter the wool. Watch what happens as oxygen reaches the wet fibres.',
      trial:['Lift the wool into the air','The blue returns. Indigo is once again insoluble, caught in and on the fibres. No alum was needed.','#c9c988','#214b98'],
      routes:['woad'], refs:['vat','accounts','care']},
    {id:'wool', name:'Fleece', title:'The English fleece', at:[44,74], craft:'Judging wool',
      lead:'Would you buy a sack of wool without opening it?',
      text:'An English wool merchant learned to tell fleeces from different districts apart. A name on a sack was a promise about quality. In 1449 a sale of six bales described as Yorkshire wool came before a court in Bruges.',
      aside:'This basket takes us further back, before spinning or weaving. A dyer could colour loose wool, yarn or a whole piece of cloth.',
      routes:['wool'], refs:['grade','wool','trade']},
    {id:'roots', name:'Madder roots', title:'Madder roots', at:[66,71], craft:'Plant dyes',
      lead:'The red in the cloth above your head grew underground.',
      text:'Madder stores its colour in the roots. A dyer prepares the wool with alum so that the red will hold. Now look at the black length beside the red. The same root can help make both.',
      trial:['Try madder over deep blue','The two colours together give a rich near-black. A little red or blue may still show in the folds.','#193674','#221b28'],
      routes:['madder','alum'], refs:['trade','finds','accounts']},
    {id:'crystals', name:'Alum', title:'The sack of alum', at:[86,61], craft:'Fixing colour',
      lead:'These pale crystals could decide whether a red was worth buying.',
      text:'Alum is a mordant. Its aluminium helps the colour bind to wool. The amount depended on the shade and dyestuff. A 1463 Florentine tariff allowed 25 local pounds for one kind of scarlet and only 10 for its madder imitation.',
      aside:'What would an interruption at one Italian port cost a dyer in Flanders?',
      routes:['alum'], refs:['accounts','mine','ship']},
    {id:'kettle', name:'Cauldron', title:'The cauldron', at:[92,37], craft:'Heat & metalwork',
      lead:'Could the dyer keep the vat warm while the cauldron boiled?',
      text:'The blue vat needs steady warmth to keep it working. In Florence, specialists in reds and yellows used great boiling baths. Imagine tending both through a winter day.',
      aside:'Who made a vessel big enough for the job? Follow the cauldron to two towns beside the Meuse.',
      routes:['metal'], refs:['accounts','metal','care']},
    {id:'yellow', name:'Yellow cloth', title:'The yellow cloth', at:[63,23], craft:'Overdyeing',
      lead:'Where would you look for a medieval dyer’s garden? Try the bottom of a river.',
      text:'In Brussels, archaeologists found weld seeds in old river deposits alongside fragments of madder root. Both may be dyers’ waste. Weld gives yellow. A dyer with access to the blue vat can go a step further.',
      trial:['Lay weld yellow over blue','Green. Two separate baths can produce a colour that neither plant gives on its own. Trace the blue ingredient below.','#244583','#326546'],
      routes:['woad'], refs:['finds','yellow','vat']},
    {id:'black', name:'Black cloth', title:'Burgundian black', at:[43,20], craft:'A luxury finish',
      lead:'How many people does it take to dye a piece of wool black?',
      text:'For one prized Flemish black, a blue dyer first builds the deepest blue the wool will take. Another specialist treats it with alum and dyes it red with madder. Look into the folds. Which colour still shows through?',
      aside:'Three materials meet in a single length of cloth. Choose any one to find its source.',
      routes:['woad','alum','madder'], refs:['trade']},
    {id:'ledger', name:'Ledger', title:'The merchant’s ledger', at:[86,86], craft:'Stock & credit',
      lead:'Can you tell what colours a workshop made just by reading its accounts?',
      text:'In Florence, Francesco Salviati’s company bought over ten tonnes of alum in 1492 alone, after deducting resales. Its surviving books show reds and yellows. Missing from the purchases are woad and indigo.',
      aside:'That silence is a clue. Historians infer that the company left blue to other specialists. Compare the cargoes below.',
      routes:['alum','woad'], refs:['accounts','trade']}
  ],
  routes: {
    woad: {name:'Woad', regions:[['France',2.4,47.1],['Bay of Biscay',-5.5,45.7,true]], period:'6 April 1497', refs:['trade','vat'],
      note:'A bill of lading records a plan for delivery. It does not tell us which fields supplied those bales.',
      stops:[
        {name:'Bruges', at:[3.224,51.208], tag:'Named recipient’s city', text:'Follow the blue cloth back to a merchant. A document drawn up in Bordeaux names Jehan Devillaren of Bruges as the man to receive the woad. The bales were to come by way of Zeeland.'},
        {name:'Zierikzee', at:[3.92,51.65], tag:'Planned transfer', text:'Two ships share the order. Le Hubert and La Julienne are each to bring 112 bales here. Each cargo is reckoned at eight bales to a tonneau. That gives each master fourteen tonneaux to account for.'},
        {name:'Bordeaux', at:[-.58,44.84], tag:'Port of shipment', via:[[3.45,51.76],[2.32,51.37],[1.5,50.98],[-2,49.89],[-5.3,48.66],[-5.32,47.94],[-2.35,46.2],[-1.23,45.62],[-.68,45.06]], text:'Here the paperwork begins on 6 April 1497. It specifies what happens if the goods suffer damage. In the French records the blue dyestuff is called pastel.'},
        {name:'Languedoc', at:[1.73,43.5], tag:'Possible growing region', inferred:true, via:[[.6,44.19],[1.44,43.6]], text:'In the country around Toulouse, yellow flowers give little away. The blue comes from the leaves. Languedoc was an important source of woad, as was Picardy farther north. Our last pin stands for a region.'}
      ]},
    wool: {name:'Wool', regions:[['England',-.86,52.22],['North Sea',2.2,51.95,true]], period:'Late 15th century', refs:['wool','grade'],
      note:'The Cely family’s trade explains the route to Calais. We imagine a buyer bringing fleece on to Bruges.',
      stops:[
        {name:'Bruges', at:[3.224,51.208], tag:'Imagined purchase', text:'Suppose a Bruges buyer has just taken delivery. To find the English seller, follow the bale west along the coast to the market where wool changed hands.'},
        {name:'Calais', at:[1.85,50.95], tag:'Staple market', inferred:true, text:'The staple was a regulated market for English wool. Merchants from the Low Countries came to buy. The Cely family preferred cash, but a buyer could often arrange to pay later.'},
        {name:'London', at:[-.08,51.51], tag:'Export by ship', via:[[1.53,51.4],[1.2,51.55],[.54,51.5]], text:'The wool had come down the Thames and across the sea. In London the Celys ran the business while members of the family in Calais received and sold the wool.'},
        {name:'Cotswolds', at:[-1.84,51.85], tag:'Fleece country', text:'Packhorses and wagons carried the wool east from these hills. Most of the Celys’ exports came from this region, as shorn fleeces or skins with the wool still on.'}
      ]},
    madder: {name:'Madder', regions:[['North Sea',3.25,51.5,true],['Flanders',3.78,51.22]], period:'15th century', refs:['trade','finds'],
      note:'Zeeland is a documented growing region. The crossing and the choice of port are illustrative.',
      stops:[
        {name:'Bruges', at:[3.224,51.208], tag:'Imagined delivery', text:'The roots need travel only a fraction of the distance covered by the alum that helps their red hold fast. Follow them towards the Zwin, the waterway linking Bruges to the sea.'},
        {name:'Sluis', at:[3.386,51.31], tag:'Possible transfer', inferred:true, text:'At the outer port, imagine the madder being transferred for the journey inland by way of Damme. A merchant would need to know where tolls fell due.'},
        {name:'Zeeland', at:[3.88,51.52], tag:'Growing region', inferred:true, via:[[3.38,51.39],[3.66,51.41]], text:'The islands of Zeeland were an important source of madder. The pin represents the region. The roots could travel much farther afield, too. In 1458 one Antwerp captain carried 36 bales of different grades to England.'}
      ]},
    alum: {name:'Alum', regions:[['France',2.1,46.5],['Iberia',-4.5,40.3],['Atlantic Ocean',-13,44,true],['Mediterranean',5,38.6,true]], period:'1469–1470', refs:['ship','mine','trade'],
      note:'The galleys are recorded from Civitavecchia via Port-de-Bouc to Sluis. The mine and workshop connections are inferred.',
      stops:[
        {name:'Bruges', at:[3.224,51.208], tag:'Imagined delivery', text:'Start with a sack on the floor. If it came from the papal mines, who carried it this far north? Begin at the seaward end of the waterway, beyond Damme.'},
        {name:'Sluis', at:[3.386,51.31], tag:'Early 1470', inferred:true, text:'Two Burgundian galleys reached Sluis, also called Sluys, at the beginning of 1470. They had loaded alum in Italy the previous October. Their next destination was Southampton.'},
        {name:'Port-de-Bouc', at:[4.98,43.4], tag:'Recorded call', via:[[3.36,51.42],[2.32,51.37],[1.5,50.98],[-2,49.89],[-5.3,48.66],[-5.32,47.94],[-9.8,43.46],[-10,39],[-9.27,36.77],[-6.08,35.94],[-5.45,35.99],[-2,36.25],[.46,38.47],[.78,40.62],[3.6,41.8]], text:'The ships passed this Provençal port on their way west. Trace the turn around Iberia. The narrow entrance to the Mediterranean at Gibraltar lies between the sea leg and the long Atlantic passage.'},
        {name:'Civitavecchia', at:[11.79,42.09], tag:'17 October 1469', via:[[6.5,42.82],[9.61,43.26],[10.65,42.35]], text:'The galleys took on their cargo for Flanders here. The ships are documented. To go one step further, leave the harbour and look inland to a likely source of the mineral.'},
        {name:'Tolfa', at:[11.94,42.15], tag:'Likely mining district', inferred:true, text:'In the 1460s the hills near Tolfa became a major source of papal alum. Workers roasted the mineral rock, let it weather and extracted the soluble salt. Imagine all that labour in one pale crystal.'}
      ]},
    metal: {name:'Cauldron', regions:[['Flanders',3.23,50.87],['Brabant',4.58,50.87]], period:'Mid-15th century', refs:['metal'],
      note:'The towns and their craft are documented. This is a possible journey to a maker, with no known order for our vessel.',
      stops:[
        {name:'Bruges', at:[3.224,51.208], tag:'Imagined commission', text:'A worn vessel has sprung a leak. Who could supply a new one? Look southeast to a river valley whose metalworkers supplied customers across Europe.'},
        {name:'Dinant', at:[4.91,50.26], tag:'Meuse valley workshops', inferred:true, text:'Dinant and neighbouring Bouvignes were centres of copper, bronze and brass work. Their makers turned out basins, candlesticks and cauldrons. After the destruction of Dinant in 1466, many craftspeople settled in Namur.'}
      ]}
  }
};
if (typeof module !== 'undefined') module.exports = dyeWorks;
