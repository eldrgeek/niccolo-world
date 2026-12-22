// One hand-edited episode. Story evidence, historical evidence and the
// invented situation deliberately have different scopes.
const dispatch = {
  title: 'The World of Niccolò',
  when: 'September 1459',
  citations: {
    novel: ['Dorothy Dunnett, Niccolò Rising · ch. 1', 'https://penguinrandomhousehighereducation.com/book/?isbn=9780375704772'],
    date: ['National Library of Scotland · Acc.12135, item 282', 'https://nls-mss-public.s3.eu-west-2.amazonaws.com/inventories/acc12135.pdf#page=23'],
    canal: ['Canon of Flanders · The Lost Harbours of the Zwin', 'https://www.canonvanvlaanderen.be/en/events/the-lost-harbours-of-the-zwin/'],
    zwin: ['Ghent University · Lost Ports of the Zwin', 'https://www.timemachine.eu/ltm-projects/lost-ports-of-the-zwin/'],
    tafur: ['Pero Tafur · Travels and Adventures, Bruges', 'https://depts.washington.edu/silkroad/texts/tafur.html#:~:text=When%20the%20water%20has%20reached'],
    beer: ['Zwin toll text · printed p. 23', 'https://www.vliz.be/imisdocs/publications/ocrd/242934.pdf#page=24'],
    gloss: ['Editor’s note under Bier · printed p. 79', 'https://www.vliz.be/imisdocs/publications/ocrd/242934.pdf#page=80'],
    letters: ['Wesleyan Travelers’ Lab · Datini correspondence', 'https://travelerslab.research.wesleyan.edu/2017/11/28/mapping-the-communication-network-of-the-datini-company/'],
    dossier: ['Dorothy Dunnett on writing her Dossiers', 'https://www.dorothydunnett.co.uk/dunnett-qa-niccolo.php#:~:text=Both%20the%20Dossiers']
  },
  // A chapter of 0 means history and our invented thread only.
  notes: [
    {id:'bath', kind:'novel', chapter:1, label:'In the novel', title:'An awkward piece of luggage', text:'In the opening chapter, Claes, Felix and Julius ride in a bath made for the Duke of Burgundy. It crossed from England, changed vessels at Sluys and has reached the lock at Damme. Bruges is its intended destination. We stop here.', refs:['novel','date']},
    {id:'port', kind:'history', chapter:0, label:'Historical evidence', title:'Why change boats?', text:'The Zwin once gave Bruges access to the North Sea through a system of ports. Shallow boats could take goods through the lock at Damme and along the Reie canal to Bruges. The traveller Pero Tafur described how the rising and falling water helped move freight.', refs:['canal','zwin','tafur']},
    {id:'ale', kind:'question', chapter:1, label:'Open question', title:'Did a boat carrying a bath owe beer, too?', text:'In the novel Julius passes beer to the lock-keeper. A medieval toll text does mention beer for the keeper. The editor relates it to boats transporting Bruges beer. Was there a broader custom in 1459? That last step still needs evidence.', refs:['novel','beer','gloss']},
    {id:'news', kind:'history', chapter:0, label:'Historical parallel', title:'When letters outran cargo', text:'Researchers studying an earlier generation of merchants found that the Datini company often sent letters between Bruges and Barcelona overland, separately from its cargoes at sea. That gives us a question to try here. It cannot tell us how long a local rider took.', refs:['letters']},
    {id:'cloth', kind:'invention', chapter:0, label:'Our invention', title:'The wet bale', text:'The cloth, the rider, the waiting crew and their decisions belong to this experiment. The two outcomes are invented. The painting is an AI illustration, the routes are schematic and the bell and water are synthesized. None is an archival reconstruction.',refs:[]}
  ],
  places: [
    {name:'Sluys',history:'At the seaward port, cargo could change hands and vessels. Today you will find the name spelled Sluis.',novel:'The Duke’s bath comes off a seagoing caravel here. Getting it onto a smaller vessel is a job in itself.'},
    {name:'Damme',history:'The lock connects two kinds of waterway. Goods wait while water levels change.',novel:'Claes, Felix and Julius are at the lock. A second vessel is waiting on the far side.'},
    {name:'Bruges',history:'The Reie canal links the city to Damme. A merchant here has to act on news that may already be out of date.',novel:'The bath is bound for Bruges. A destination on an invoice tells you nothing about how the trip will end.'}
  ],
  paths: {
    rider: [
      ['At the lock','The rider sets off.','You pay a rider to tell the Bruges clerk about the wet cloth. The boat is still waiting for the gates.','I have hands here till the bell. No word yet from Damme.',false],
      ['Closing time','Word gets there first.','The rider arrives as the crew puts down its hooks. The clerk knows which bale is wet. The boat is still on the canal.','Hold the men. Bring a trestle under cover and clear space for the cloth.',true],
      ['At the quay','The cloth is unrolled.','The crew opens the wet bale under cover. You have paid for a rider and an evening’s labour. Now the cloth has a chance to dry.','We had the ropes off while there was still light. I have charged you for the extra hands.',true]
    ],
    boat: [
      ['At the lock','The boatman takes your note.','You keep the price of a ride. The boatman slips the folded warning into his coat. He is still waiting for the gates.','I have hands here till the bell. No word yet from Damme.',false],
      ['Closing time','The clerk sends them home.','The warning and the wet bale are together, still on the canal. In Bruges there is no reason to pay a crew to stay.','The bell has gone. I have paid the men and sent them off.',false],
      ['At the quay','The warning arrives with the cloth.','The boatman delivers your note. Now the clerk knows which bale is wet, but the crew has gone. The roll will stay tied till morning.','Your man brought the note himself. I can find no one here to shift the bale tonight.',true]
    ]
  }
};
function readAt(chapter, path, step) {
  const book = chapter === 1;
  const scene = path && Object.hasOwn(dispatch.paths,path) ? dispatch.paths[path][step] : null;
  return {
    notes:dispatch.notes.filter(item => item.chapter === 0 || book),
    places:dispatch.places.map(p=>({name:p.name,history:p.history,novel:book?p.novel:null})),
    scene: scene && {moment:scene[0],title:scene[1],view:scene[2],clerk:scene[3],knows:scene[4]}
  };
}
if(typeof module !== 'undefined') module.exports = {dispatch,readAt};
