'use strict';
// Coordinates are regional references. Bends give a possible path, never a claim of a port call.
const murano = {
  sources:{
    batch:['Corning Museum of Glass · Glass as a Material in Renaissance Venice','Raw materials and the mid-fifteenth-century development of cristallo. Includes fuel, iron, manganese and the origins of the pebbles and ash.','https://renvenetian.cmog.org/chapter/material-making-glass-renaissance-venice'],
    trade:['Marco Verità · Secrets and Innovations of Venetian Glass (2014)','Pages 54–56 on ash imports from Egypt and Syria and pebbles from the Ticino and Adige.','https://www.istitutoveneto.it/pdf/vetro_ATTI_172_600.pdf#page=63'],
    museum:['Museo del Vetro, Murano · What is glass?','Raw materials, grinding the cogoli, purifying ash and washing the batch.','https://www.visitmuve.it/wp-content/uploads/2025/11/DOWNLOADS-APPROFONDIMENTI-WHAT-IS-GLASS-ENG.pdf#page=6'],
    tools:['Museo del Vetro, Murano · Glassmaking glossary','See the entries for frit, crogiolo, colletto and parison. The glossary spans many centuries.','https://museovetro.visitmuve.it/en/in-depth/'],
    furnace:['Corning Museum of Glass · Inside a Renaissance Glasshouse','Furnace layout and a late fifteenth-century account of glass being heated and cooled.','https://renvenetian.cmog.org/chapter/look-inside-renaissance-venetian-glasshouse'],
    craft:['Museo Galileo · The Craft of Lens-making','Section 1.4. A proposed early method using blown spheres, the two signs of lens curvature and a Florentine rivet frame. Different workshops used different methods.','https://brunelleschi.imss.fi.it/telescopiogalileo/etel.asp?c=50007'],
    grind:['Anita McConnell · The practice of lens-making','Chapter 5, pp. 76 onward. Abrasives and curved tools. The author infers a range of tools from Florentine orders. Detailed descriptions of grinding often come from later centuries.','https://www.whipplemuseum.cam.ac.uk/files/mcconnell_glass_monograph.pdf#page=93'],
    frame:['London Museum · Spectacles from Trig Lane','Fifteenth-century bone rims, grooves, wire and an iron rivet. The lenses are lost. This find is a comparison, not a Venetian provenance.','https://www.londonmuseum.org.uk/collections/v/object-407684/spectacles/'],
    order:['Late medieval spectacles · Letter of 21 October 1462','Transcription of a Milanese order to Florence. Bibliothèque nationale de France, Italien 1595, fol. 291. The source does not identify the glass supplier.','https://www.academia.edu/39195378/Occhiali_pince_nez_tardomedievali_Late_medieval_spectacles_pince_nez_']
  },
  objects:[
    {id:'furnace',name:'Furnace',title:'A pot of light',craft:'Melting',at:[8,48],
     lead:'A letter has arrived. You can recognise the hand, but you can’t read a word.',
     text:'There’s a pair of spectacles on the table. To find out what went into them, start here. The glassmakers heat powdered quartz and plant ash into a crumbly mass called frit. They melt it again in a clay pot, sometimes with broken glass.',
     aside:'Choose a number in the room, or take a piece of glass to the spectacle maker’s bench.',
     routes:['ash','quartz'],refs:['tools','furnace','batch']},
    {id:'pebbles',name:'Pebbles',title:'A basket of stones',craft:'Selecting silica',at:[10,82],
     lead:'Why pay to bring stones to an island surrounded by sand?',
     text:'Iron in ordinary sand can turn a glass green. A clear river pebble offers a purer source of silica, the main ingredient of the glass. Workers heat the stones, plunge them into water to crack them and grind the fragments to powder.',
     aside:'The Venetians called these pebbles cogoli. How much of the price of a goblet do you suppose went to the miller?',
     routes:['quartz'],refs:['batch','museum','trade']},
    {id:'ashes',name:'Plant ash',title:'A bowl of burnt plants',craft:'Lowering the melting point',at:[29,83],
     lead:'What could a green plant possibly contribute to a piece of clear glass?',
     text:'Plants growing in salty ground accumulate salts. Burn them and the ash supplies a flux, which allows the silica mixture to melt at a temperature the furnace can reach.',
     aside:'To get a cleaner glass, workers dissolve the useful salts in water, filter out the dirt and evaporate the water. Imagine paying freight on ashes all the way from Egypt.',
     routes:['ash'],refs:['batch','museum','trade']},
    {id:'cullet',name:'Broken glass',title:'A second melting',craft:'Reusing cullet',at:[46,84],
     lead:'The foot breaks off a goblet. What has the glassmaker lost?',
     text:'The work of shaping it, certainly. But the fragments, called cullet, can go back into the melting pot with the frit. The quartz and the ash have already made their long journeys.',
     aside:'Imagine you have just swept up a blue bottle and a clear goblet. Would you put both into the pot meant for colourless glass?',
     routes:['quartz','ash'],refs:['tools','batch']},
    {id:'pipe',name:'Blowpipe',title:'A breath held in glass',craft:'Blowing and cooling',at:[22,34],
     lead:'The glass is soft enough to sag under its own weight.',
     text:'The blower turns an iron pipe to keep a gather of molten glass centred. A breath opens a bubble. Reheating makes the glass workable again. Once shaped, it must cool slowly to relieve stresses that could crack it.',
     aside:'One account of early lens making starts with just such a bubble. How would you make a round lens out of a hollow ball?',
     routes:['ash'],refs:['tools','furnace','craft']},
    {id:'goblet',name:'Goblet',title:'As clear as crystal',craft:'Removing colour',at:[86,32],
     lead:'The most expensive colour in this room might be no colour at all.',
     text:'On Murano, Angelo Barovier is credited with refining the plant ash used in mid-fifteenth-century cristallo. Glassmakers also used manganese to counter the green tint from iron. They called it glassmakers’ soap.',
     aside:'Reading spectacles had already been around for well over a century. A fine goblet and a good lens pose different tests of the glass.',
     trial:['Compare the tint','An illustrative comparison. A colourless sample can still be full of bubbles.','#77ab92','#d6e6e2'],
     routes:['manganese'],refs:['batch','craft']},
    {id:'blank',name:'Glass disc',title:'A disc for the grinder',craft:'Preparing a blank',at:[65,86],
     lead:'Hold it up to the light. Is there a clear patch big enough for an eye?',
     text:'A glass disc awaiting its final shape is a blank. A bubble in the middle is a nuisance. A bubble near the edge might come off when the circle is cut. The spectacle maker must still give the surface the right curve.',
     aside:'Our table brings two trades together. We’ll leave the furnace now and work the glass cold.',
     routes:['quartz'],refs:['craft','grind']},
    {id:'rivet',name:'Spectacles',title:'Two rims and a rivet',craft:'Fitting the lenses',at:[85,78],
     lead:'Try to find the part that goes over your ears.',
     text:'Two short handles pivot on a rivet. The rims can pinch the nose. On a surviving fifteenth-century pair found in London, you can still see where a pair of dividers scored the bone. The lenses are gone.',
     aside:'In 1462 a buyer in Milan asked for three dozen pairs from Florence. Follow the order, or make a pair for the reader in our letter.',
     routes:['spectacles'],refs:['frame','craft','order']}
  ],
  routes:{
    quartz:{name:'Quartz',period:'From the 14th century',regions:[['Po Valley',10.45,45.04]],refs:['batch','trade','museum'],
      note:'The source river is documented. The collecting place and line across northern Italy are approximate.',
      stops:[
        {name:'Murano',at:[12.35,45.458],tag:'A mill by the lagoon',text:'The pebbles arrive heavy and whole. A mill called a pestrin grinds the cracked stone fine enough to mix with ash. Where did the merchant find quartz this clean?'},
        {name:'Ticino',at:[8.84,45.4],inferred:true,via:[[11.5,45.12],[10.05,45.02]],tag:'River district',text:'Look among the gravel for pale quartz pebbles. The Ticino, a tributary of the Po, supplied Venetian glassmakers. The Adige was another source. This pin marks a stretch of river rather than a known quarry.'}]},
    ash:{name:'Plant ash',period:'Late medieval trade',regions:[['Adriatic',16,42.8,true],['Crete',24.9,35.2],['Mediterranean',19,34.4,true]],refs:['trade','batch','museum'],
      note:'Egypt and Syria are recorded suppliers. We imagine a passage from Egypt. No particular ship or intermediate call is known for this bowl.',
      stops:[
        {name:'Murano',at:[12.35,45.458],tag:'At the furnace',text:'The wood under the pot heats it. The ash in the pot does a different job. Its alkali helps the quartz melt. Follow a cargo back down the Adriatic.'},
        {name:'Alexandria',at:[29.89,31.2],inferred:true,via:[[13,44.6],[15.6,43],[18.95,40.15],[19.2,38.5],[20.8,36.2],[22.9,34.6],[26,33.9]],tag:'A name in the records',text:'One old trade name translates as “white alum of Alexandria”. In this glassmaking context it refers to plant ash. If you have visited the Charetty dye works, you can see why a merchant needed more than the word alum on a label.'}]},
    manganese:{name:'Manganese',period:'Renaissance Italy',regions:[['Northern Italy',10.2,45.48]],refs:['batch'],
      note:'The source identifies Piedmont. The pin represents the region. We have no itinerary or identified mine for this glasshouse.',
      stops:[
        {name:'Murano',at:[12.35,45.458],tag:'Colour control',text:'A trace of colour can betray iron in the ingredients. Glassmakers had used manganese to help counter it since at least the late thirteenth century.'},
        {name:'Piedmont',at:[7.95,45.05],tag:'A regional source',inferred:true,via:[[11.1,45.1],[9.94,45.05]],text:'Look west towards the Alps. The Corning Museum of Glass places a source of the glassmakers’ manganese here. A small addition to the pot draws another region into the business of making a clear goblet.'}]},
    spectacles:{name:'Spectacles',period:'21 October 1462',regions:[['Italy',10.16,44.42]],refs:['order','craft','grind'],
      note:'This is a separate trade. The order connects Milan and Florence. The path is illustrative and the letter says nothing about where the glass was made.',
      stops:[
        {name:'Milan',at:[9.19,45.465],tag:'Three dozen pairs',text:'The court in Milan wants spectacles in three different categories. The writer even specifies how to pack them so they won’t break. Which city has the reputation to win the order?'},
        {name:'Florence',at:[11.255,43.77],inferred:true,tag:'The city named in the order',text:'Florence was a centre of spectacle making. The request calls for a dozen pairs in each category. Imagine keeping an assortment of curved grinding tools on the bench, ready for just such an order.'}]}
  }
};
if(typeof module==='object')module.exports=murano;
