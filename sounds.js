/* The sound pictures share one file, in this order */
var soundPics,SOUNDPICS='baldeagle bluebird canadajay chickadee crane dipper flicker grouse junco magpie meadowlark nutcracker osprey raven redtail robin swan tanager whitecrown yrwarbler elk muledeer pronghorn moose bison bighorn blackbear grizzly cougar wolf coyote redfox bobcat pika marmot uintags goldengs chipmunk redsquirrel beaver muskrat porcupine deermouse marten'.split(' ');
/* Real recordings of real animals only. Clips are cut from longer recordings, evened out in volume and stripped of low rumble. */
var YSL='Yellowstone sound library - ',NPSA='National Park Service and MSU Acoustic Atlas, Jennifer Jerrett';
var SOUNDS={
nutcracker:{f:YSL+'Clark’s Nutcracker - 001.mp3',a:NPSA,l:'public domain',w:'Yellowstone, Wyoming',t:'Call',h:'Long, harsh, grating “kraaa”, repeated with a pause between. Like a nail dragged over tin.'},
canadajay:{f:'Perisoreus canadensis - Grey Jay XC254432.mp3',a:'Jonathon Jongsma',l:'CC BY-SA 4.0',w:'Custer State Park, South Dakota',t:'Calls and whisper song',h:'A mixed bag: a dry, buzzy scold, then soft whistles, clucks and mutters. If a quiet voice in the pines keeps changing its mind, think of this jay.'},
raven:{f:YSL+'Common Raven - 001.mp3',a:NPSA,l:'public domain',w:'Black Sand Basin, Yellowstone, Wyoming',t:'Call',h:'Deep, hollow croaks from low in the throat, one at a time. The bubbling behind it is a hot spring.'},
magpie:{f:YSL+'Pica hudsonia - 001.mp3',a:NPSA,l:'public domain',w:'Yellowstone, Wyoming',t:'Calls',h:'Fast, nasal chatter in bursts, pushy and up-and-down. Quicker than a raven and never as deep.'},
chickadee:{f:'Poecile gambeli - Mountain Chickadee XC395088.mp3',a:'Matthias Sirch',l:'CC BY-SA 4.0',w:'Estes Park, Colorado',t:'Call',h:'Says its own name: a thin, high “chick-a” that drops into slow, hoarse “dee, dee”.'},
bluebird:{f:YSL+'Mountain Bluebird - 001.mp3',a:NPSA,l:'public domain',w:'Lower Slough Creek, Yellowstone, Wyoming',t:'Call',h:'Soft, low chirps, one after another. Listen for the lowest voice: other small birds are chattering above it.'},
robin:{f:YSL+'American Robin - 001.mp3',a:NPSA,l:'public domain',w:'Yellowstone, Wyoming',t:'Song',h:'Clear, rolling phrases that go up and down, “cheerily, cheer-up, cheerio”, with short rests. Learn this one first and compare the rest to it.'},
yrwarbler:{f:"https://www.nps.gov/romo/learn/photosmultimedia/sounds-audubonswarbler.htm",a:'National Park Service, J. Job',l:'public domain',w:'Green Mountain Trail, Rocky Mountain National Park, Colorado',t:'Song',h:'A loose, sweet trill of about two seconds that swells in the middle and trails off at the end. This is the western Audubon’s form, the one that nests here.'},
tanager:{f:'Piranga ludoviciana - Western Tanager XC254618.mp3',a:'Jonathon Jongsma',l:'CC BY-SA 4.0',w:'Custer State Park, South Dakota',t:'Song',h:'A robin with a sore throat: short, burry phrases, evenly spaced. Another songbird trills in the background.'},
junco:{f:'https://www.nps.gov/romo/learn/photosmultimedia/sounds-darkeyedjunco.htm',a:'National Park Service, J. Job',l:'public domain',w:'Gem Lake Trail, Rocky Mountain National Park, Colorado',t:'Song',h:'A simple, even, ringing trill on one pitch, about two seconds long, like a tiny phone. This is the grey-headed Rocky Mountain form.'},
whitecrown:{f:'Zonotrichia leucophrys - White-crowned Sparrow XC477752.mp3',a:'Kimberly Arthur',l:'CC BY-SA 4.0',w:'Fairbanks, Alaska',t:'Song',h:'One or two clear whistles, then a tumble of buzzes and trills, each lower than the last. Local birds sing their own version, but keep the whistle-then-buzz order.'},
dipper:{f:YSL+'American Dipper & Canada Geese - 001.mp3',a:NPSA,l:'public domain',w:'Yellowstone, Wyoming',t:'Song',h:'Bright, bubbling phrases, each said two to four times before the next. High enough to carry over rushing water, and sung even in winter.'},
osprey:{f:'Osprey (Pandion haliaetus) (W1CDR0001434 BD8).ogg',a:'British Library',l:'CC BY-SA 4.0',w:'Scottish Highlands (same species)',t:'Call',h:'A run of short, high whistles, “kew-kew-kew”, that speeds up and gets louder.'},
baldeagle:{f:YSL+'Bald Eagle - 002.mp3',a:NPSA,l:'public domain',w:'Yellowstone, Wyoming',t:'Call',h:'Weak, squeaky chirps in a short string, far too small for the bird. Films usually swap in a red-tailed hawk.'},
redtail:{f:'Buteo jamaicensis - Red-tailed Hawk XC71575.mp3',a:'Jonathon Jongsma',l:'CC BY-SA 3.0',w:'Sioux County, Iowa',t:'Call',h:'One long, hoarse scream that slides downward, “keeeer”. The classic hawk cry from films.'},
crane:{f:YSL+'Sandhill Crane - 001.mp3',a:NPSA,l:'public domain',w:'Lamar Valley, Yellowstone, Wyoming',t:'Call',h:'A loud, rolling, wooden rattle. You can hear it a mile or more away, often before you see any bird.'},
swan:{f:'Cygnus buccinator - Trumpeter Swan XC413784.mp3',a:'Jonathon Jongsma',l:'CC BY-SA 4.0',w:'Minnesota Valley National Wildlife Refuge, Minnesota',t:'Call',h:'Short, low, nasal honks, one or two at a time, like a toy horn. Much deeper than a goose.'},
flicker:{f:'Colaptes auratus - Northern Flicker XC104537.mp3',a:'Jonathon Jongsma',l:'CC BY-SA 3.0',w:'Custer State Park, South Dakota',t:'Calls',h:'First a squeaky “flick-a, flick-a”, then a long, loud, even “wik-wik-wik-wik” on one pitch.'},
meadowlark:{f:'Sturnella neglecta - Western Meadowlark XC550994.mp3',a:'Peter Wilton',l:'CC BY-SA 4.0',w:'Santa Clara County, California',t:'Song',h:'Two or three slow, clear flute notes, then a fast, rich gurgle. The voice of open sagebrush in spring.'},
grouse:{f:'https://xeno-canto.org/470937',f2:'https://xeno-canto.org/379330',a:'Bruce Lagerquist (male, Washington) and Kenny Frisch (hen, Utah)',l:'CC BY-NC-SA 4.0',w:'Okanogan County, Washington, and Little Cottonwood Canyon, Utah',t:'Hoots, then hen calls',h:'First the males: about five very low hoots, felt as much as heard. Use headphones, because phone speakers cannot play notes this low. Then a hen clucking to her chicks.'}
};
/* Mammals. Several animals share one sound file (pk), and o says which bytes are this one's. d is its length in seconds.
   p = the calls in it: name, start, end, what to listen for, and for the world the months (m) and how often (w). c = the recordists. */
Object.assign(SOUNDS,{
elk:{pk:"big1",o:[0,383373],d:31.92,h:"The most talkative big animal here. Learn the bugle for autumn and the mew and bark for the rest of the year.",
 p:[{n:"Bugle",s:0.0,e:10.84,h:"September and October. Rises from a groan to a clear, flute-like whistle, then drops into grunts. Carries a mile or more. A bull claiming cows: do not go closer.",m:[9, 10],w:2.2},
  {n:"Cow mew",s:11.19,e:15.81,h:"A short, falling “mee-yew”, like a squeaky hinge. Cows and calves keeping in touch, all year. A herd is close, often unseen in timber.",w:0.35},
  {n:"Alarm bark",s:16.16,e:18.13,h:"One sharp, hoarse bark. You have been seen, or something else has. The herd is about to run."},
  {n:"Calf",s:18.48,e:24.3,h:"High, wavering squeals from a calf. In June, leave: the cow is near and may charge."},
  {n:"Herding glug",s:24.65,e:31.57,h:"Soft, quick knocks from a bull’s throat as he herds cows. Heard only up close."}],
 c:[["https://www.inaturalist.org/observations/313041701", "ntucey", "CC BY-NC 4.0", "Mammoth, Yellowstone"], ["https://www.nps.gov/yell/learn/photosmultimedia/sounds-elk.htm", "NPS, Neal Herbert", "public domain", "Mammoth, Yellowstone"], ["https://www.nps.gov/romo/learn/photosmultimedia/sounds-wildlife-soundscapes.htm", "NPS, J. Job", "public domain", "Rocky Mountain National Park, Colorado"], ["https://www.nps.gov/yell/learn/photosmultimedia/sounds-elk.htm", "National Park Service", "public domain", "Yellowstone"]]},
muledeer:{pk:"big1",o:[383373,494028],d:9.17,h:"Mostly silent. Adults give a sharp snort or stamp when alarmed.",
 p:[{n:"Fawn bleat",s:0.0,e:8.82,h:"A thin, high “maa” that drops at the end, given over and over. A fawn calling for its mother. She is usually near: leave it where it is."}],
 c:[["https://www.inaturalist.org/observations/118399175", "Ben Johnson", "CC BY-NC 4.0", "Ogden, Utah"]]},
pronghorn:{pk:"big1",o:[494028,557035],d:5.21,h:"Quiet apart from its alarm: listen across open sagebrush.",
 p:[{n:"Alarm sneeze",s:0.0,e:4.86,h:"A sudden, buzzing sneeze or wheeze, half a second long, often as the white rump flares. It has seen you from far off.",w:0.25}],
 c:[["https://www.inaturalist.org/observations/168934811", "Konshau Duman", "CC BY 4.0", "Teton County, Wyoming"]]},
moose:{pk:"big1",o:[557035,643553],d:7.18,h:"Quiet for most of the year, loudest in the September and October rut.",
 p:[{n:"Cow call",s:0.0,e:3.29,h:"A short, nasal moan or whine, like a cow with a cold. In the rut it draws bulls.",m:[9, 10],w:0.3},
  {n:"Cow grunt",s:3.64,e:6.83,h:"A deep, breathy grunt. If the hair on the shoulders is up and the ears are back, get behind a tree."}],
 c:[["https://www.inaturalist.org/observations/245978472", "Joanne Siderius", "CC BY-NC 4.0", "Kootenay, British Columbia"], ["https://www.inaturalist.org/observations/228107348", "Linda Lötjönen", "CC BY 4.0", "North Karelia, Finland (same species)"]]},
bison:{pk:"big1",o:[643553,831008],d:15.59,h:"Low and huge. You feel it before you place it.",
 p:[{n:"Bull bellow",s:0.0,e:6.02,h:"A lion-like roar, July and August. Bulls bellow at each other all day in the rut and charge with little warning.",m:[7, 8],w:1.6},
  {n:"Herd rumble",s:6.37,e:15.24,h:"Pig-like grunts and long rumbles as a herd feeds and moves.",w:0.35}],
 c:[["https://www.nps.gov/subjects/sound/sounds-bison.htm", "National Park Service", "public domain", "Yellowstone"], ["https://www.inaturalist.org/observations/392647177", "Cody Stricker", "CC BY 4.0", "Yellowstone, Wyoming"]]},
bighorn:{pk:"big1",o:[831008,908435],d:6.41,h:"Little voice, but the rut is loud.",
 p:[{n:"Rams clash",s:0.0,e:3.12,h:"A crack like a rifle shot that echoes off the cliffs. November and December.",m:[11, 12],w:0.6},
  {n:"Rut rattle",s:3.47,e:6.06,h:"A quick, dry rattle, about ten beats a second, recorded during the November rut."}],
 c:[["https://www.nps.gov/subjects/sound/sounds-bighorn-ram.htm", "National Park Service", "public domain", "Zion, Utah"], ["https://www.inaturalist.org/observations/415320591", "Andrew Godsalve", "CC BY-NC 4.0", "Alberta"]]},
blackbear:{pk:"bears",o:[0,244506],d:20.33,h:"Mostly quiet. Blowing and jaw clacking mean the bear is frightened and wants space.",
 p:[{n:"Huff and moan",s:0.0,e:2.52,h:"A blast of breath, then a low, throbbing moan. This one was warning off another bear."},
  {n:"Huffing",s:2.87,e:8.59,h:"Hard puffs of air. Stop, speak calmly and back away."},
  {n:"Cub bawling",s:8.94,e:19.98,h:"A loud, human-like wail. The mother is close. Leave the way you came, at once."}],
 c:[["https://www.inaturalist.org/observations/223209405", "Joanne Siderius", "CC BY-NC 4.0", "Kootenay, British Columbia"], ["https://www.inaturalist.org/observations/70852578", "Nick Tepper", "CC BY-NC 4.0", "Parsonsfield, Maine"], ["https://www.inaturalist.org/observations/191286448", "Joanne Siderius", "CC BY-NC 4.0", "Kootenay, British Columbia"]]},
grizzly:{pk:"bears",o:[244506,749819],d:42.07,h:"Learn these for safety. A bear that makes noise at you is asking for room.",
 p:[{n:"Warning",s:0.0,e:20.76,h:"Huffs, low growls and the hollow “pop” of snapping jaws, recorded from a bear inside a trap. You are too close. Do not run. Back away and have your bear spray in hand."},
  {n:"Roar",s:21.11,e:35.05,h:"A deep, ragged roar, from two bears arguing over a bison carcass. If you hear this, turn around: never approach a carcass."},
  {n:"Bear with cubs",s:35.4,e:41.72,h:"Bawls and moans of a bear family. Never get between a sow and her cubs."}],
 c:[["https://www.nps.gov/yell/learn/photosmultimedia/grizzlysounds.htm", "NPS, Dan Bergum", "public domain", "Yellowstone"], ["https://www.nps.gov/yell/learn/photosmultimedia/grizzlysounds.htm", "NPS and MSU Acoustic Atlas, Jennifer Jerrett", "public domain", "Yellowstone"], ["https://www.nps.gov/subjects/sound/sounds-bearcubs.htm", "National Park Service", "public domain", "Denali, Alaska"]]},
cougar:{pk:"bears",o:[749819,949499],d:16.59,h:"Seldom heard. Many reported “lion screams” are really red foxes.",
 p:[{n:"Caterwaul",s:0.0,e:14.52,h:"Harsh, falling yowls every second or two, for minutes on end. A female calling for a mate, at any time of year.",w:0.6},
  {n:"Scream",s:14.87,e:16.24,h:"One long, hoarse, falling scream. Compare it with the fox before you decide."}],
 c:[["https://www.inaturalist.org/observations/120741843", "Joanne Siderius", "CC BY-NC 4.0", "Kootenay, British Columbia"], ["https://www.inaturalist.org/observations/49405380", "Logan J.L. Bradley", "CC BY 4.0", "Canada"]]},
wolf:{pk:"dogs",o:[0,441678],d:36.78,h:"Long, low and smooth. A wolf holds its note. A coyote breaks into yips.",
 p:[{n:"Lone howl",s:0.0,e:15.76,h:"One deep voice that rises, holds for several seconds and slides down. It carries for miles. A wolf looking for its pack.",w:0.8},
  {n:"Pack chorus",s:16.11,e:36.43,h:"Several voices on different notes, sliding past each other so a few wolves sound like many. Mostly at dusk, night and dawn."}],
 c:[["https://www.nps.gov/subjects/sound/sounds-wolf.htm", "National Park Service", "public domain", "Denali, Alaska"], ["https://www.inaturalist.org/observations/257959479", "Jeffrey T. Reed", "CC BY-NC 4.0", "Yellowstone"], ["https://www.nps.gov/yell/learn/photosmultimedia/sounds-wolves.htm", "NPS and MSU Acoustic Atlas, Jennifer Jerrett", "public domain", "Soda Butte, Yellowstone"]]},
coyote:{pk:"dogs",o:[441678,878341],d:36.36,h:"The voice you are most likely to hear at night, anywhere in these mountains.",
 p:[{n:"Howl and yips",s:0.0,e:23.12,h:"A short, high howl that cracks into yips, yaps and wavering squeals. Two coyotes can sound like ten.",w:1},
  {n:"Bark",s:23.47,e:36.01,h:"Sharp barks in bursts, often with a howl at the end. An alarm: you, or your dog, may be near its den."}],
 c:[["https://www.nps.gov/yell/learn/photosmultimedia/sounds-coyote.htm", "NPS and MSU Acoustic Atlas, Jennifer Jerrett", "public domain", "Blacktail Pond, Yellowstone"], ["https://www.inaturalist.org/observations/250223190", "ayden", "CC BY-NC 4.0", "Boulder County, Colorado"]]},
redfox:{pk:"dogs",o:[878341,1086485],d:17.3,h:"One of the most startling sounds of a winter night, from a 12 lb animal.",
 p:[{n:"Bark-yowl",s:0.0,e:8.02,h:"A hoarse, single bark, repeated every few seconds, from a different spot each time.",w:0.3},
  {n:"Scream",s:8.37,e:16.95,h:"A raw, rising shriek, like a person in trouble. January and February are the mating season.",m:[1, 2],w:1}],
 c:[["https://www.nps.gov/yell/learn/photosmultimedia/sounds-redfox.htm", "NPS, Shan Burson", "public domain", "Yellowstone"], ["https://www.inaturalist.org/observations/146299966", "belyykit", "CC BY-NC 4.0", "Maryland"], ["https://www.inaturalist.org/observations/54015482", "Andrew George", "CC BY-NC 4.0", "United States"]]},
bobcat:{pk:"dogs",o:[1086485,1341963],d:21.26,h:"Rarely heard outside late winter.",
 p:[{n:"Yowl",s:0.0,e:12.42,h:"Drawn-out, wavering moans and wails, like two house cats fighting but deeper. Mostly February to April.",m:[2, 4],w:0.6},
  {n:"Growl",s:12.77,e:20.91,h:"A low, steady growl with a hiss. Recorded from a trapped cat: a cornered cat sounds like this."}],
 c:[["https://www.inaturalist.org/observations/249174262", "lucky", "CC BY 4.0", "British Columbia"], ["https://www.inaturalist.org/observations/117901855", "Madrone Ruggiero", "CC BY-NC 4.0", "Douglas County, Oregon"]]},
pika:{pk:"small1",o:[0,223817],d:18.6,h:"The voice of the boulder field. Hear it, stand still and scan the rocks.",
 p:[{n:"Alarm call",s:0.0,e:5.78,h:"A short, nasal “eeenk”, like a squeezed toy. It seems to come from everywhere at once.",w:1.2},
  {n:"Long call",s:6.13,e:18.25,h:"The same squeak in a long, even series, about two a second. Males, mostly in spring and early summer."}],
 c:[["https://www.inaturalist.org/observations/53996352", "Phil Stouffer", "CC BY-NC 4.0", "Hinsdale County, Colorado"], ["https://www.inaturalist.org/observations/92143246", "Abby Benson", "CC0", "Boulder County, Colorado"], ["https://www.inaturalist.org/observations/154666128", "Jeff Ward", "CC BY 4.0", "Columbia River, Washington"]]},
marmot:{pk:"small1",o:[223817,395285],d:14.24,h:"Hikers call it the whistle pig.",
 p:[{n:"Whistle",s:0.0,e:13.89,h:"One loud, clear chirp-whistle, with seconds of silence between. Faster calls mean the danger is closer: look up for an eagle.",w:0.9}],
 c:[["https://www.inaturalist.org/observations/300273545", "stinglessbee", "CC BY 4.0", "Hinsdale County, Colorado"], ["https://www.inaturalist.org/observations/189310319", "Spencer Hurt", "CC BY 4.0", "Larimer County, Colorado"]]},
uintags:{pk:"small1",o:[395285,538541],d:11.91,h:"Common in Jackson Hole and Yellowstone from April to August.",
 p:[{n:"Trill",s:0.0,e:9.44,h:"A fast, ringing trill on a high note that thins out as it ends. Something is hunting on the ground: a badger, a coyote or you.",w:0.9},
  {n:"Chirps",s:9.79,e:11.56,h:"Short, clear chirps, one or a few at a time. A milder alarm, often for a hawk."}],
 c:[["https://www.nps.gov/yell/learn/photosmultimedia/sounds-uintagroundsquirrel.htm", "NPS and MSU Acoustic Atlas, Jennifer Jerrett", "public domain", "Yellowstone"], ["https://www.inaturalist.org/observations/88293036", "Jamee Moulton", "CC BY-NC 4.0", "Teton County, Wyoming"]]},
goldengs:{pk:"small1",o:[538541,698410],d:13.29,h:"Quieter than its neighbours. Look for a coppery head on a rock.",
 p:[{n:"Chip",s:0.0,e:7.5,h:"A single hard “tsip”, seconds apart.",w:0.5},
  {n:"Trill",s:7.85,e:10.47,h:"A fast, harsh buzz of notes lasting two or three seconds."},
  {n:"Squeal",s:10.82,e:12.94,h:"Scratchy squeals, given as two chased each other."}],
 c:[["https://www.inaturalist.org/observations/273560825", "Konshau Duman", "CC BY 4.0", "Jefferson County, Oregon"], ["https://www.inaturalist.org/observations/136975069", "Caleb Catto", "CC BY 4.0", "Kananaskis, Alberta"]]},
chipmunk:{pk:"small1",o:[698410,848562],d:12.47,h:"Tiny, high and tireless.",
 p:[{n:"Chipping",s:0.0,e:12.12,h:"A sharp, thin “chip” about twice a second, sometimes for minutes. Easily taken for a bird: look low, on a log.",w:0.9}],
 c:[["https://www.inaturalist.org/observations/176375616", "kericolabroy", "CC BY-NC 4.0", "Rocky Mountain National Park, Colorado"]]},
redsquirrel:{pk:"small1",o:[848562,1090874],d:20.16,h:"The loudest small voice in the forest. It tells every animal that you have arrived.",
 p:[{n:"Rattle",s:0.0,e:9.34,h:"A long, dry rattle like a wound-up toy, holding one pitch for several seconds. It means “this tree is mine”.",w:1.4},
  {n:"Bark",s:9.69,e:19.81,h:"Fast, coughing barks and chucks, aimed at you, a marten or an owl. Stop and wait: it settles in a few minutes."}],
 c:[["https://www.nps.gov/yell/learn/photosmultimedia/sounds-redsquirrel.htm", "NPS, Shan Burson", "public domain", "Yellowstone"], ["https://www.nps.gov/romo/learn/photosmultimedia/sounds-wildlife-soundscapes.htm", "NPS, J. Job", "public domain", "Rocky Mountain National Park, Colorado"]]},
beaver:{pk:"small2",o:[0,99056],d:8.21,h:"Listen at a pond at dusk.",
 p:[{n:"Tail slap",s:0.0,e:1.97,h:"A crack and a splash, like a rock thrown in the water. The alarm for the whole pond.",w:0.8},
  {n:"Kits",s:2.32,e:7.86,h:"Soft, whining mews from the young, mostly from inside the lodge."}],
 c:[["https://www.inaturalist.org/observations/10027070", "Thomas Koffel", "CC BY 4.0", "Kalamazoo County, Michigan"], ["https://www.inaturalist.org/observations/105279006", "lauragraham", "CC BY-NC 4.0", "Union, Ohio"], ["https://www.inaturalist.org/observations/237035106", "Brett Groves", "CC BY-NC 4.0", "Whitney, Ontario"]]},
muskrat:{pk:"small2",o:[99056,214726],d:9.59,h:"Mostly silent.",
 p:[{n:"Squeals",s:0.0,e:9.24,h:"Thin, whining squeaks at the water’s edge, given here by a female chased by a male.",w:0.2}],
 c:[["https://www.inaturalist.org/observations/157401836", "Biscotte", "CC BY-NC 4.0", "Rosemère, Quebec"]]},
porcupine:{pk:"small2",o:[214726,465188],d:20.84,h:"A slow animal with a surprisingly human voice, most often in autumn.",
 p:[{n:"Whines",s:0.0,e:11.52,h:"Nasal, complaining “unh, unh” notes, one after another, from high in a tree at night.",w:0.5},
  {n:"Mother and young",s:11.87,e:20.49,h:"Low grunts that climb into loud whines, between a mother and her young."}],
 c:[["https://www.inaturalist.org/observations/72959634", "Mike V.A. Burrell", "CC BY-NC 4.0", "Peterborough County, Ontario"], ["https://www.inaturalist.org/observations/224723533", "Jean-François Petit", "CC BY-NC 4.0", "Canada"]]},
deermouse:{pk:"small2",o:[465188,579291],d:9.47,h:"You will hear its feet, not its voice, which is mostly too high for people.",
 p:[{n:"Paw drumming",s:0.0,e:9.12,h:"A quick, low buzz: a front paw drummed on the ground in alarm. In a tent or cabin, this is your warning to clean up. Never sweep up droppings dry."}],
 c:[["https://www.inaturalist.org/observations/289700214", "Guerric Haché", "CC0", "Val Marie, Saskatchewan"]]},
marten:{pk:"small2",o:[579291,728189],d:12.37,h:"Quiet. A soft voice, and only close by.",
 p:[{n:"Chuckle",s:0.0,e:12.02,h:"Low, throaty chuckles and huffs, given when it is excited or annoyed. The sharper knocks are background noise.",w:0.2}],
 c:[["https://www.inaturalist.org/observations/405347212", "davidbroadland", "CC0", "Quadra Island, British Columbia"]]}
});
/* No clear, openly licensed recording was found for these */
const inat=t=>'https://www.inaturalist.org/observations?sounds&taxon_name='+encodeURIComponent(t);
var NOSOUND={
mtngoat:{u:inat('Oreamnos americanus'),n:'Check iNaturalist for recordings',h:'Nearly silent. Kids give a soft, lamb-like bleat and nannies answer low. What you are likely to hear is hooves on ledges and falling stones: look up, and move out from under the goats.'},
hare:{u:inat('Lepus americanus'),n:'Check iNaturalist for recordings',h:'Silent, apart from a thump of the hind foot in alarm. Seized by a hunter, it gives a loud, high, baby-like scream that can bring in coyotes, lynx and bears.'},
jackrabbit:{h:'Silent, apart from a loud, high scream when caught.'},
cottontail:{h:'Silent, apart from a foot thump in alarm and a high scream when caught.'},
badger:{u:inat('Taxidea taxus'),n:'Check iNaturalist for recordings',h:'Hisses, growls and snarls when cornered. More often you hear it digging: claws scraping and soil flying from a hole.'}};
/* The address of a clip. A shared file is fetched once and each animal's part of it cut out. */
var sndPacks={};
function clipURL(k){const s=SOUNDS[k];if(!s.pk)return Promise.resolve('sounds/'+k+'.mp3');
 return s.url||=(sndPacks[s.pk]||=fetch('sounds/'+s.pk+'.mp3').then(r=>{if(!r.ok)throw new Error('sound '+r.status);return r.arrayBuffer()}).catch(e=>{delete sndPacks[s.pk];throw e})).then(b=>s.src=URL.createObjectURL(new Blob([b.slice(s.o[0],s.o[1])],{type:'audio/mpeg'})),e=>{s.url=null;throw e})}
/* One clip at a time across the whole page. */
var Snd=(function(){
 const au=new Audio();au.preload='none';let cur=null,raf=0;
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const link=k=>{const s=SOUNDS[k];return /^https/.test(s.f)?s.f:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(s.f.replace(/ /g,'_'))};
 /* a player shows a stretch of the clip, a to z; one named call plays from p.s to p.e */
 const span=p=>[p.a||0,p.z||SOUNDS[p.k].d||au.duration||0];
 const paint=()=>{if(!cur)return;const[a,z]=span(cur);cur.head.style.left=(z?Math.max(0,Math.min(1,(au.currentTime-a)/(z-a)))*100:0)+'%';raf=requestAnimationFrame(paint)};
 au.ontimeupdate=()=>{if(cur&&cur.e&&au.currentTime>=cur.e-.05)stop()};
 const reset=p=>{p.b.textContent=p.t;p.b.setAttribute('aria-pressed',false);p.head.style.left='0%';p.root.classList.remove('on');for(const b of p.root.querySelectorAll('.calls button'))b.setAttribute('aria-pressed',false)};
 function stop(){au.pause();cancelAnimationFrame(raf);if(cur){reset(cur);cur=null}}
 au.onended=stop;
 function play(p,s,e){stop();cur=p;p.s=s??p.a??0;p.e=e??p.z??0;p.err.hidden=true;p.b.textContent='Stop';p.b.setAttribute('aria-pressed',true);p.root.classList.add('on');paint();
  const fail=e=>{if(cur!==p||e.name==='AbortError')return;stop();p.err.hidden=false;p.err.textContent=e.name==='NotAllowedError'?'Press Play to hear it.':'This recording would not play. Reload the page and try again.'};
  const go=u=>{if(cur!==p)return;au.src=u;au.volume=1;const t=p.s;if(t>0)au.addEventListener('loadedmetadata',()=>{if(cur===p)au.currentTime=t},{once:true});const r=au.play();if(r)r.catch(fail)};
  const v=SOUNDS[p.k];v.pk?v.src?go(v.src):clipURL(p.k).then(go,fail):go('sounds/'+p.k+'.mp3')}
 /* secret: a quiz clip, so nothing on screen names the animal. where: 'pair' leaves out the list of calls,
    'list' keeps it but does not fetch the sound until it is wanted */
 function player(k,secret,where){const n=secret?'this call':SPECIES.find(s=>s.k===k).n,root=el('div','snd'),b=el('button','gold','Play'),st=el('button','strip2'),head=el('i'),err=el('p','serr');b.type=st.type='button';b.setAttribute('aria-label','Play or stop '+n);st.setAttribute('aria-label','Sound picture of '+n+'. Select a spot to play from there.');(soundPics||=webpFrames('sounds/pictures.webp')).then(u=>st.style.backgroundImage='url('+u[SOUNDPICS.indexOf(k)]+')',()=>soundPics=null);st.append(head);err.hidden=true;err.setAttribute('role','status');root.append(b,st,err);const v=SOUNDS[k],p={k,b,head,root,err,t:v.p&&!secret&&v.p.length>1?'Play all':'Play'};b.textContent=p.t;b.onclick=()=>cur===p?stop():play(p);
  if(v.p&&secret){const c=root.call=v.p[Math.floor(Math.random()*v.p.length)];p.a=c.s;p.z=c.e;const w=c.e-c.s;st.style.backgroundSize=v.d/w*100+'% 100%';st.style.backgroundPosition=(v.d-w>.01?c.s/(v.d-w)*100:0)+'% 0'}
  else if(v.p&&where!=='pair'){const u=el('ul','calls');for(const c of v.p){const l=el('li'),q=el('button',null,c.n);q.type='button';q.setAttribute('aria-pressed',false);q.setAttribute('aria-label','Play '+n+': '+c.n.toLowerCase());q.onclick=()=>{if(q.getAttribute('aria-pressed')==='true')return stop();play(p,c.s,c.e);q.setAttribute('aria-pressed',true)};l.append(q,el('span',null,c.h));u.append(l)}root.append(u)}
  if(v.pk&&!where)clipURL(k).catch(()=>{});
  st.onclick=e=>{const r=st.getBoundingClientRect(),f=e.detail?(e.clientX-r.left)/r.width:0,[a,z]=span(p),to=z?a+f*(z-a):0;if(cur!==p)return play(p,to||undefined);const go=()=>{if(cur===p&&au.duration){p.e=p.z||0;const[a,z]=span(p);au.currentTime=Math.min(z-.05,a+f*(z-a))}};au.readyState>0?go():au.addEventListener('loadedmetadata',go,{once:true})};root.play=()=>play(p);return root}
 function credit(k){const s=SOUNDS[k],A=(h,t)=>{const a=el('a','cred',t);a.href=h;a.target='_blank';a.rel='noopener';return a};if(!s.c)return A(link(k),s.t+' recorded in '+s.w+'. '+s.a+', '+s.l);const w=el('div','creds','Recorded by: ');s.c.forEach(([u,a,l,p],i)=>w.append(i?'; ':'',A(u,a+', '+p+' ('+l+')')));return w}
 return{player,credit,stop,busy:()=>!!cur}})();
