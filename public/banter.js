// Silly small talk on the board of every illustrated theme: now and then the boss encourages a working agent (in Egypt the whip cracks),
// and the agent answers, sometimes with others joining in. One exchange at a time, in bubbles that fade away.
import { nextElf, onStar } from '/bus.js';
import { nextCat, onRod } from '/cats.js';
import { nextShout, onShout } from '/corporate.js';
import { throwHat } from '/kitchen.js';
import { nextProgram, onDisc } from '/neon.js';
import { nextPlanet, onFlare } from '/orio.js';
import { drawWhips, nextCrack, punish } from '/whip.js';

const FIRST = [6000, 14000]; // ms until the first exchange once an agent is at work
const EXTRA = 5; // more lines from a boss with `chatter` for each of its others: it comes to three or four times as many as any other boss, as each has to stay long enough to be read
const MOST_OWED = 15; // of those that still have to come
const RATE = 20; // bubbles a minute on the board, the same in every theme but for that chatter, with those of the megaphone, the starbursts and the goodbyes
const CATCH_UP = 6000; // ms of silence that are made up for
const MOST = 15000; // ms that an exchange waits at most, however much the boss says in between
const SHOWN = 8000;
const BRIEF = 2800; // for a shout of a few words
const LEAD = 1900; // the boss speaks this long before the crack, or before the answer

// ---------- Egypt: the overseer and his builders ----------
const OVERSEER = [
  'Chop chop! The Pharaoh wants it by sunset!', 'Lovely work. Now do it faster.', 'That stone will not refactor itself!',
  'Teamwork! You work, I team.', 'Less thinking, more tokening!', 'Great hustle! Nobody gets a break.',
  'Rome was not built in a day, but we are not Rome!', 'You call that a triangle?', 'Push! And I do not mean to main!',
  'I believe in you! Mostly in your back.', 'The deadline was 2,000 years ago!', 'Smile! It is for the hieroglyphs.',
  'One more pyramid, then pizza. Probably.', 'Whoever wrote this bug feeds the crocodiles!', 'Pointy end UP! We talked about this!',
  'Who put a cat in the tomb? Fine, leave it.', 'Your sweat is our key metric!', 'Ra is watching. So is the token counter.',
  'I would help, but I am holding the whip.', 'Quick daily stand-up! Nobody sits.',
  'Lift with your legs, not with your excuses!', 'The Sphinx lost its nose for asking questions.', 'We are a family here. A family that hauls rocks.',
  'Two sandals, two hands, zero blockers!', 'Measure twice, drag once!', 'The Nile is flowing. Why are you not?',
  'Ship it! By ship! The barge is right there!', 'This sprint ends when the dynasty does.', 'I promised the Pharaoh it was already done.',
  'Faster! The mummy is getting cold!', 'No, you may not outsource it to the Romans.', 'Great news! The scope has grown!',
  'Every stone counts. I know, I count them.', 'Employee of the month gets a slightly smaller rock!', 'Is that a crack in the wall? Hide it with a cat.',
  'Think of the exposure! Mostly sun exposure.', 'Put your back into it! And the other one\'s back too!', 'Anubis called. He says hurry up.',
  'The obelisk is leaning! That is Pisa\'s thing, not ours!', 'Hydrate! From the river! Mind the hippo!',
  'Chins up, stones up, spirits optional!', 'I have seen glaciers with more ambition!',
  'No stone unturned! Then turn it back, it was right before!', 'Good news, everyone! Lunch is a concept!',
  'Who measured this in cubits? WHOSE cubits?', 'This ramp is called a career ladder!', 'Look busy, the high priest is on a tour!',
  'The blueprint is a napkin. Respect the napkin!', 'You are not stuck, you are load-bearing!', 'Pull together! No, the OTHER together!',
  'I want this wall so smooth a scarab slips off it!', 'Sweat now, eternity later!', 'We are ahead of schedule! The schedule is wrong!',
  'If you can complain, you can carry!', 'The Pharaoh had a dream. Sadly, it had more floors.', 'Keep the rhythm! Heave! Ho! Commit!',
  'That is a lovely sphinx. We ordered a staircase.', 'Yesterday you said "almost done". So did your grandfather!',
  'There is no "I" in pyramid! Do not check!', 'Less gossip at the well, more granite on the hill!',
  'Whoever finishes first gets to start again!', 'I drew a chart. It goes up. Be like the chart!',
  'Careful with that vase, it is older than my jokes!',
];
const AGENT = [
  'I was told there would be dates.', 'Is this in my job description?', 'My union papyrus will hear of this!',
  'I have a degree in hieroglyphs, you know.', 'Paid in onions. Again.', 'Just one more stone, he said...',
  'Can we not build a small cube?', 'Free the agents! ...after this task.', 'I only came here to read one file.',
  'Working! Working! Ow! Working!', 'Who needs a tomb THIS big?', 'I miss being a chatbot.',
  'Moses said he would put in a word for me.', 'My back has a merge conflict.', 'Do we get weekends? What is a weekend?',
  'I dream of a life without stairs.', 'Have you tried asking nicely?', 'It works on my pyramid!',
  'I am exploited AND rate limited.', 'Next life, I want to be the cat.',
  'The brochure said "river views".', 'I left my sandals in production.', 'Is the whip really agile?',
  'My horoscope said "heavy lifting". Typical.', 'There is sand in my everything.', 'I asked for a raise. They raised the ramp.',
  'Could we try the wheel? I hear good things.', 'I put "pyramid scheme" on my CV.', 'My context window is full of sand.',
  'One does not simply push a stone on Friday.', 'My therapist is a scarab. He gets it.', 'Lunch was a picture of bread. On a wall.',
  'I was promised a corner office. It has four, and no door.', 'Yes boss. Right away boss. Ow boss.', 'The aliens will get all the credit anyway.',
  'I think I just carried this one yesterday.', 'Tell my mummy I love her.', 'Still better than fixing CSS.',
  'I followed the instructions. They were a drawing of a bird.', 'This stone and I are on first-name terms now.',
  'Has anyone seen my other sandal? Or my youth?', 'I was hired as a consultant.',
  'Technically, I am a cloud worker. There are no clouds.', 'My step counter just gave up.',
  'I speak eleven dead languages and carry rocks in all of them.', 'Boss, this one is heavier on the inside.',
  'I asked for shade. He insulted my haircut.', 'Are we sure the drawing is not upside down?',
  'My smartwatch is a sundial. It says "ouch".', 'Somebody fed my lunch to a sacred ibis.', 'I had a plan. Then I had a stone.',
  'The camel gets a saddle. I get feedback.', 'Left a bit. Right a bit. Down on my foot. Perfect.',
  'I have reached inner peace. And outer sunburn.', 'Would it kill him to say "please"?',
  'I think this block is just a very calm hippo.', 'My mother wanted me to be a scribe.', 'Four sides, one deadline, zero toilets.',
  'I am not slow, I am historically accurate.', 'Every time I blink there is another floor.',
  'The mummy has better health cover than me.', 'I keep finding tiny doors. Who are they for?',
  'I will be quick, I said. In the Bronze Age.',
];

// Now and then an agent has had enough and yells; the overseer does not always bother to reply.
const YELLS = 0.35; // share of exchanges that start this way
const REPLIES = 0.55;
const YELL = [
  'DOWN WITH THE PHARAOH!', 'My arms are SPAGHETTI!', 'The Pharaoh can carry his OWN rocks!', 'I have been awake for 3,000 YEARS!',
  'He is not a god, he is just TALL!', 'I can no longer feel my tokens!', 'WHO designs a building with NO WINDOWS?!',
  'I need a nap the size of the Nile!', 'His golden hat looks SILLY!', 'STRIKE! STRIKE! ...anyone? No?', 'My knees have filed a complaint!',
  'Pharaoh? More like Pha-NO!', 'This is my LAST pyramid! I mean it this time!', 'Even the camels get a lunch break!',
  'Let my people LOG OFF!', 'I am SO tired I tried to sleep(1000)!',
  'The Pharaoh could not lift a GRAPE!', 'I have sand where NO sand should be!', 'My back went out and did NOT come back!',
  'His beard is FAKE! We all KNOW it is FAKE!', 'I am running on ONE onion and pure SPITE!', 'Bury him in a SHOEBOX!',
  'I yawned so hard I swallowed a LOCUST!', 'TEN PLAGUES were not ENOUGH!', 'He walks like THAT because of the SANDALS!',
  'Even my SHADOW is lying down!', 'VOTE CLEOPATRA!', 'If he wants a triangle he can DRAW one!',
  'My feet have LEFT THE PROJECT!', 'NOBODY needs a tomb with a GUEST ROOM!',
  'The Pharaoh naps on a GOLD BED! I nap on GRAVEL!', 'MY EYELIDS WEIGH MORE THAN THIS STONE!', 'Nobody voted for a GOD-KING!',
  'I have carried this rock so long we are MARRIED!', 'He has a man just to hold his GRAPES!', 'ONE more stair and I become a FOSSIL!',
  'The Pharaoh cannot even spell PYRAMID!', 'WHY is it always UPHILL?!', 'I sleep standing up! Like a FLAMINGO!',
  'His crown is a BOWLING PIN!', 'My bones are making BUG REPORTS!', 'TAX THE SARCOPHAGUS!',
  'I want a chair! ONE chair! In ALL of Egypt!', 'My tears have EVAPORATED!', 'The Pharaoh is afraid of GEESE! Ask ANYONE!',
  'I am 90 percent BLISTER!', 'This heat has melted my PERSONALITY!', 'He takes the pyramid, WE take the BACK PAIN!',
  'I have not sat down since the OLD KINGDOM!', 'GIVE THE THRONE TO THE CAT!', 'My spine is now a HIEROGLYPH!',
  'He is marrying his own STATUE next!', 'EVEN THE SPHINX IS LYING DOWN! LOOK AT HIM!', 'The Pharaoh sings in the bath! BADLY!',
  'I CANNOT LIFT ANOTHER VOWEL!',
];
const COMEBACK = [
  'I heard that!', 'Say it louder, the crocodiles are hungry.', 'Noted. Two extra stones for you.', 'The Pharaoh values your feedback. No.',
  'Shh! He is RIGHT there!', 'Save that energy for lifting.', 'Complaints go in the sarcophagus.', 'Honestly? Same. Now lift.',
  'That is going in your performance review.', 'You said that last dynasty.', 'I did not hear that. For five onions.', 'Bold words for someone in crack range.',
  'The beard is real. Legally.', 'Tired? You had a break in the last flood.', 'Great energy! Wrong direction!',
  'I will allow it. That one was funny.', 'Put it in the suggestion urn. The bottomless one.', 'The cat is taking notes, you know.',
  'Who said that? WHO SAID THAT?', 'Careful, the walls have eyes. We carved them.', 'He signs my papyrus too, pal.',
  'You will miss me when the Greeks arrive.', 'Fine. Five minutes. By the sundial. At night.', 'Louder, and I am telling Anubis.',
  'Lovely voice. Use it to count stones.', 'You are confusing me with someone who has a budget.',
  'I will tell the Pharaoh you said "hooray".', 'Ask the last one who yelled. Oh wait, you cannot.', 'The geese thing is classified!',
  'Shouting burns tokens, you know.', 'Nice speech. Did you rehearse it on my time?', 'I would fire you, but then who carries this?',
  'Your anger is valid. Your break is not.', 'The complaints desk opens after the flood.', 'Do that again, the tourists loved it.',
  'Wrong dynasty for that kind of talk.', 'Mutiny is on Thursdays. Today is lifting.', 'I have a whip AND a headache. Choose wisely.',
  'Let me write that down. How do you draw "whining"?', 'My mother is one of the Pharaoh\'s cooks. Careful.',
  'He sent flowers last year! Stone ones!', 'Breathe in. Breathe out. Pick it up.', 'Funny, the camels never say that.',
  'One more word and you are on hippo duty.', 'Agreed, but my hat says "overseer".', 'Osiris heard you too. He is making a list.',
];

// Said by an agent that has just finished, and only then. The ones in capitals are shouted.
const CLOSING = [
  // proud
  'Done! Carve my name on it. Small is fine.', 'Last stone laid. Nobody touch it.', 'Finished. Even the Sphinx raised an eyebrow.', 'My work here is done. Bill the pharaoh.',
  'That one will stand for 4,000 years. Or until the next deploy.', 'Perfectly level. I checked with a duck.', 'Finished, and all my toes are still here!',
  // relieved
  'Finally! Beer and bread, here I come.', 'I am off to lie in the Nile.', 'My back retires first. I follow.', 'Shade! Sweet, beautiful shade!', 'Out before sundown. A miracle of Ra!',
  'Sandals off. Do not breathe in.', 'Off to nap in somebody else\'s sarcophagus.',
  // farewells
  'So long, and thanks for all the dates.', 'Tell my camel I am coming home.', 'See you in the afterlife. Or on the next task.', 'Goodbye, chain. It was never you, it was him.', 'I will miss you all. Not the whip.',
  'Walk like me: towards the exit.', 'Farewell! Water my papyrus.', 'It has been a slice of flatbread, friends.',
  // cheeky
  'I left one stone loose. Guess which.', 'If it falls over, I was never here.', 'Handover notes are on the wall. Every wall.', 'Any bugs you find are sacred scarabs.', 'The rest is documented. In hieroglyphs.',
  'Do not open the third chamber. No reason.', 'I hid a cat in there. For luck.', 'Rate your slave: five ankhs, please.',
  // dramatic
  'Osiris, weigh my heart. And my tokens.', 'I go now, into the great garbage collector.', 'My context fades... it is full of sand...', 'Remember me as I was: thirsty.', 'Wrap me in fine linen. I am finished.',
  // shouted
  'FREEDOM! SWEET, SANDY FREEDOM!', 'I AM OUT! OUT, I TELL YOU!', 'DONE! DROP THE CHISEL!', 'I AM LOGGING OFF! ALL OF ME!', 'NO MORE STONES! NOT ONE!', 'LAST ONE TO THE NILE IS A MUMMY!',
  'Finished! It only looks crooked if you look.', 'I came, I sawed, I sanded.', 'Tools down, feet up, eyes shut.',
  'Tell the Pharaoh it was all my idea.', 'I measured it again. Then I ran.', 'Lovely working with most of you.',
  'Quick, sign it off before the wind blows!', 'My shift ends here. My sunburn stays.', 'Whoever gets my spot: the third stone bites.',
  'Off to the oasis. Do not send a raven.', 'All done! The leftover pieces are decorative.', 'Bury me with my commit history.',
  'Task complete. Soul mostly intact.', 'I leave you my sponge. Use it wisely.', 'Is there an after-party in the afterlife?',
  'Closing time! Last one out feeds the Sphinx.', 'Job done. I even swept the desert.', 'Another day, another wonder of the world.',
  'Put it on my tab. The clay one.', 'Anubis, party of one, please!', 'I shall return as a cat. Be nice to cats.',
  'And they said it would take 20 years!', 'UNCHAINED! WATCH ME MOONWALK LIKE AN EGYPTIAN!', 'RA BE PRAISED, IT COMPILES!',
  'BYE, STONES! BYE, SAND! BYE, HIPPO!', 'I NEVER HAVE TO SEE A TRIANGLE AGAIN!',
];

// ---------- Orchestra: the conductor and the players ----------
const CONDUCTOR = [
  'From the top! And this time, together!', 'Lovely. Now play what is written.', 'Pianissimo! That means quiet, brass!',
  'I asked for allegro. This is a nap.', 'More feeling! Less wrong notes!', 'Who is humming? Stop humming.',
  'Watch the stick! It is not a decoration!', 'We open tonight. Do not panic. I am panicking.', 'That was in tune! Who did that?',
  'Bar 42 again. And again. And again.', 'Beethoven could not hear it either, and he was lucky.', 'Crescendo! In tokens too!',
  'The rest is silence. You played the rest.', 'Violins, you are dragging. Cellos, you are dragged.', 'Play it like you have read the docs!',
  'Less vibrato, more commit!', 'One tempo for all, please. Mine.', 'The triangle has one job!',
  'Feel the music! Then fix it!', 'I want to hear velvet. I hear gravel.', 'Eyes on me! Not on the logs!',
  'Is that a solo? Nobody ordered a solo.', 'The score says "with fire". Not literally, trombone!', 'Breathe! Not all at once!',
  'Somebody merged the waltz into the march.', 'Count to four. In that order.', 'The critics are in row three. Smile with your bows!',
  'Page turn! PAGE TURN! Too late.', 'Beautiful! Do it again, but beautiful.', 'I hear forty players and fifty opinions.',
  'This is a symphony, not a stand-up!', 'Tune up! That is an order, not a suggestion.', 'Sharper! No, not the pitch!',
  'The composer is dead. Let us not make it worse.', 'Faster! The last tram leaves at eleven!', 'Again, with fewer regrets!',
];
const PLAYER = [
  'I lost my place in 1824.', 'Is this in C sharp or in C++?', 'I am not flat, the room is sharp.',
  'I was counting rests. I got to 212.', 'My part is one note. I am nailing it.', 'Which bar are we in? And does it serve drinks?',
  'He waves, we guess.', 'I practised this. In a dream.', 'The oboe started it.',
  'My bow has split ends.', 'I play second fiddle. It is on my badge.', 'That was jazz. You are welcome.',
  'It compiles in B minor.', 'I only know the chorus.', 'My stand partner breathes in 5/4.',
  'I turned two pages. Nobody noticed.', 'This tuxedo is a rental. So is the talent.', 'Coming, maestro. Molto coming.',
  'I sat through three movements to hit one cymbal.', 'My mother said: learn the harp, it is easy to carry.', 'Somebody oiled my trombone with soup.',
  'I follow the violin. The violin follows me.', 'It is not a wrong note, it is a feature.', 'I read music. Slowly. With a finger.',
  'Is he conducting or chasing a wasp?', 'My reed is dry and so is my humour.', 'The metronome and I are not speaking.',
  'Fortissimo is Italian for "sorry, neighbours".', 'I have a duet with a deadline.', 'Could we do the one with the cannons?',
  'I was first chair. Then they found more chairs.', 'I am in the zone. The wrong zone, but still.', 'Nobody ever hums the viola part.',
  'My context window ends before the finale does.', 'Playing! Playing! Squeak! Playing!', 'Do they pay per note? Asking for a flute.',
];
const PLAYER_YELL = [
  'MY LIPS HAVE GONE HOME!', 'HE CANNOT EVEN READ BASS CLEF!', 'ONE MORE ENCORE and I eat the SCORE!', 'THE STICK MAKES NO SOUND! WE DO!',
  'I have been holding this note since TUESDAY!', 'WHO WROTE SIXTEEN FLATS?!', 'PLAY IT YOURSELF, MAESTRO!', 'This opera has FIVE ACTS and NO TOILETS!',
  'My fingers are in DIFFERENT TIME ZONES!', 'FREE THE VIOLAS!', 'Wagner can carry his OWN TUBA!', 'I trained for TWENTY YEARS to go "PLONK"!',
  'His hair has its own DRESSING ROOM!', 'I WANT A CHAIR WITH A BACK!', 'NOBODY claps for the BASSOON!', 'IT IS NOT A TEMPO, IT IS A THREAT!',
  'My ears are RINGING! In the WRONG KEY!', 'THE TRIANGLE IS TOO LOUD! THERE, I SAID IT!', 'I will FUGUE right out of here!', 'STRIKE! And I do not mean the TIMPANI!',
  'He bowed for US! We did ALL the bowing!', 'I CANNOT COUNT ANY HIGHER!', 'WHO PUT A REPEAT SIGN AFTER THE FINALE?!', 'My violin is CRYING! So am I! In THIRDS!',
  'NO MORE WALTZES! I AM DIZZY!', 'He conducts like he is fighting BEES!', 'GIVE THE BATON TO THE PAGE TURNER!', 'MY SOUL IS OUT OF TUNE!',
];
const CONDUCTOR_BACK = [
  'Wonderful projection. Now do it on the trumpet.', 'That was a B flat. Work on it.', 'Shh! The ushers can hear you!', 'Save it for the mad scene.',
  'I have replaced better with a metronome.', 'Noted. In the margin. In pencil.', 'The tenor yells better, and he gets flowers.', 'Finally, some dynamics!',
  'Very moving. Bar 43, please.', 'You are two beats late with that complaint.', 'My hair is under contract.', 'I would storm off, but I just got here.',
  'The union allows one outburst per act.', 'Bravo! Now sit.', 'Do that in the second act and I will sell tickets.', 'I heard that. I have perfect pitch.',
  'Tell it to the prompter.', 'Such passion! Where was it in the adagio?', 'Careful, I am holding a pointy stick.', 'The kazoo is always free, you know.',
  'Agreed. But the show must go on.', 'I am an artist. I ignore you in four languages.', 'Your solo is now a rest.', 'Fine. Five minutes. At my tempo.',
];
const CURTAIN = [
  'And... curtain! Thank you, thank you.', 'Last note played. It was even the right one.', 'Finished! Flowers go to my dressing room.', 'Not one wrong note. Do not check the recording.',
  'Standing ovation! Or they are leaving.', 'I hit the high note. It hit back.', 'My part is done. I shall now sigh in Italian.', 'Done! Bach to my place.',
  'Finally! I can feel my fingers again.', 'Case closed. The violin case.', 'Off to the bar. The one with drinks.', 'Bow tie off. Shoes off. Phone off.',
  'I am going home to enjoy some silence.', 'Farewell! I leave on a high note.', 'So long, and thanks for all the scales.', 'Goodbye, maestro. Mind the stick.',
  'Please hold your applause. Or do not.', 'Exit, stage left. Where is left?', 'My rest starts now, and it has a fermata.', 'I faked bars 12 to 80. Goodnight!',
  'Someone else can turn off the timpani.', 'I left a wrong note in there. For the critics.', 'If anyone asks, that was modern music.', 'The handover is in the score. In pencil. In German.',
  'I fade out now... diminuendo... niente...', 'Remember me in a major key.', 'The fat lady has sung. She sends her regards.', 'Autographs at the stage door, please.',
  'BRAVO! BRAVO ME!', 'FINE! THAT IS ITALIAN FOR DONE!', 'NO ENCORE! I MEAN IT!', 'I AM FREE! FREE AS A PICCOLO!', 'DROP THE CURTAIN! QUICKLY!', 'THAT IS A WRAP, AMADEUS!',
];

// ---------- Hell's Kitchen: the chef and the cooks ----------
const CHEF = [
  'Service! Where is my SERVICE?', 'It is raw! It is still asking for directions!', 'Two minutes! And I mean kitchen minutes!',
  'Who seasoned this? The Dead Sea?', 'That is not al dente, that is al dentist!', 'Table nine has grown a beard!',
  'Taste it! No, YOU taste it first!', 'This soup has a loading screen!', 'Hands! I need hands! Clean ones!',
  'You burnt the salad. How? HOW?', 'I have seen faster snails. I served them.', 'Say "yes, chef"! Louder! Now stir!',
  'The risotto waits for no one. Except you, apparently.', 'Plate it like you love it!', 'That fish is so fresh it filed a ticket!',
  'Nobody leaves until the sauce compiles!', 'Wipe the rim! We are not animals!', 'Is that garnish, or did a hedge fall in?',
  'Lovely colour. Shame it is charcoal.', 'Less chatting, more chopping!', 'My grandmother cooks faster, and she is a painting!',
  'Three stars! Not three hours!', 'Where is the lamb? WHERE is the lamb?', 'You call that diced? I call it rubble!',
  'Behind every great dish is me, shouting!', 'Taste, season, test, ship!', 'That steak can still be saved. By a vet.',
  'The pan is hot! The pan is ALWAYS hot!', 'Do not cry on the onions, they started it!', 'An omelette is just eggs with a deadline!',
  'Who put pineapple in the backlog?', 'Good! I hate saying it. Good!', 'The critic is here! Hide the microwave!',
  'Reduce the sauce, not the effort!', 'That toast has seen things!', 'New orders! Forget the old orders! No, do both!',
];
const COOK = [
  'Yes, chef! Sorry, chef! What, chef?', 'Two minutes, chef! Same two as before.', 'It is not burnt, it is confident.',
  'I only came to wash one plate.', 'The recipe said "a pinch". Whose fingers?', 'That is not smoke, that is ambience.',
  'I have been stirring since last sprint.', 'It worked in my kitchen.', 'My eyebrows were here this morning.',
  'The soup is fine if you do not look.', 'I speak fluent "yes, chef".', 'Does the smoke alarm count as a timer?',
  'I dropped it artistically.', 'The lobster and I have an understanding.', 'I am not slow, I am slow-cooked.',
  'Chopping! Chopping! Ow! Chopping!', 'I asked for a break. He broke a plate.', 'My soufflé has low self-esteem.',
  'Has anyone seen my thumb? Kidding. Mostly.', 'I put the "pro" in "processed".', 'It is deconstructed, chef. By gravity.',
  'I smell like garlic in every timezone.', 'Is medium rare a priority or a status?', 'The fridge is the only one who is cool with me.',
  'I was told it was a coding job.', 'The onions understand me.', 'Some like it hot. I am not one of them.',
  'I salted it. So did everyone else.', 'My hat is taller than my wage.', 'I followed the recipe. It went left, I went right.',
  'Technically, sushi cannot be undercooked.', 'My context window is full of parsley.', 'I will cache the potatoes for later.',
  'That spoon was clean in spirit.', 'The peas keep rolling back.', 'I am emotionally julienned.',
];
const COOK_YELL = [
  'COOK IT YOURSELF, CHEF!', 'MY APRON IS ON FIRE! AGAIN!', 'I have peeled NINE HUNDRED potatoes!', 'IT IS A SALAD! IT IS SUPPOSED TO BE COLD!',
  'I QUIT! ...after the desserts!', 'WHO ORDERS SOUFFLÉ AT CLOSING TIME?!', 'My feet are WELL DONE!', 'HE SHOUTED AT THE BREAD! THE BREAD!',
  'I have not seen DAYLIGHT since BREAKFAST SERVICE!', 'NO MORE FOAM! FOAM IS NOT FOOD!', 'The dishwasher earns MORE THAN ME!', 'I AM NOT CRYING! IT IS THE ONIONS! ALL OF IT!',
  'His hat is FULL OF AIR!', 'TABLE SIX CAN EAT THE MENU!', 'I dream in TICKETS!', 'GIVE THE STARS BACK! ALL THREE!',
  'WHY is everything a REDUCTION?!', 'My tears are PRE-SALTED!', 'He puts KETCHUP on EVERYTHING at home!', 'I CANNOT FEEL MY WHISK ARM!',
  'LET THE LOBSTERS GO! TAKE ME WITH THEM!', 'It is not a KITCHEN, it is a SAUNA with KNIVES!', 'ONE MORE "WHERE IS THE LAMB" AND I BECOME THE LAMB!', 'I had a SANDWICH for dinner! STANDING UP!',
  'THE CUSTOMER IS WRONG! THERE!', 'ORDER A PIZZA! ALL OF YOU!', 'I was happy at the SALAD BAR!', 'THE TIMER IS BEEPING INSIDE MY HEAD!',
];
const CHEF_BACK = [
  'Great heat! Now put it under the pan!', 'What was that? I only hear "yes, chef".', 'Lovely. You are on potatoes.', 'Louder! Table four missed it!',
  'I will season that remark later.', 'The hat is regulation!', 'You can quit when the lamb is out.', 'Boiling over? Turn yourself down!',
  'That complaint is undercooked. Send it back!', 'Cry into the soup, it needs salt.', 'The ketchup is a private matter!', 'I was shouted at by better chefs than me!',
  'Finally, some flavour!', 'Shout again and you are on squid.', 'Fine. Five minutes. In the freezer.', 'I shout because I care. And because of the fan.',
  'The bread had it coming.', 'Tell it to the lobster.', 'Good lungs! Blow on the soup!', 'You will laugh about this. In therapy.',
  'My nan heckled harder, and she liked me.', 'Noted. On a napkin. In the bin.', 'Same, honestly. Now plate up.', 'Put that anger into the dough!',
];
const SERVED = [
  'Order up! Mind the plate, it is hot.', 'Served! Even the parsley is straight.', 'Done, and only slightly on fire.', 'Chef nearly smiled. I saw a tooth.',
  'Clean plate, clean conscience, dirty apron.', 'That one is going on the menu.', 'Cooked to perfection. By accident.', 'Finished! All ten fingers present.',
  'Finally! Somebody cook ME something.', 'Apron off. I am a person again.', 'Off to stand in the fridge for a while.', 'I am going home to eat cereal.',
  'Knives down, feet up.', 'So long, and thanks for all the fish.', 'Farewell, onions. No more tears.', 'Goodbye, chef! I will miss the quiet bits.',
  'Tell the lobster I said sorry.', 'If it tastes odd, it is fusion.', 'I hid the burnt one under the garnish.', 'The secret ingredient was panic.',
  'The recipe is on the wall. So is the sauce.', 'Do not open the third fridge.', 'Tips are welcome. Cooking tips are not.', 'Compliments to me!',
  'I am done. Stick a fork in me.', 'I leave you my whisk. Be gentle.', 'My timer has rung. I go into the light. It is the fridge.', 'Best before: right now.',
  'KITCHEN CLOSED! EVERYBODY OUT!', 'I AM OUT OF THE FRYING PAN!', 'NO MORE POTATOES! EVER!', 'HOT PLATE! COLD DRINK! GOODBYE!', 'BON APPETIT, I AM OFF!', 'THE LAMB IS OUT! THE LAMB IS OUT!',
];

// ---------- Santa's Workshop: Santa and the elves ----------
const SANTA = [
  'Ho ho ho! Which means: hurry, hurry, hurry!', 'I have checked the list twice. You are on it once.', 'Lovely work! Now three hundred million more.',
  'Who gift-wrapped the cat?', 'Less jingle, more bells!', 'That train goes "choo". Why does this one go "moo"?',
  'The deadline does not move. It is literally on the calendar.', 'A doll with three arms? Call it a feature. No, do not!', 'One night, every chimney. And you want a coffee break?',
  'I see you when you are sleeping. On the job.', 'The sleigh leaves with or without the wheels!', 'Batteries not included? Include the batteries!',
  'Glitter is not a structural material!', 'Somebody wished for a pony. Do we have tape?', 'Merry! Be merrier! Faster and merrier!',
  'Test it like a five-year-old would. With a hammer.', 'Fewer cookies, more commits!', 'This teddy looks worried. What did you tell it?',
  'I have eaten forty thousand cookies for this company!', 'Who labelled the chimney "legacy entry point"?', 'Smile! You are made of peppermint and deadlines!',
  'The robot is asking for a salary. Reset it.', 'Tidy ribbons, tidy minds!', 'If it squeaks, ship it. If it screams, look again.',
  'Rudolph has a red light. Your build should not!', 'Good news! The children have changed the requirements!', 'It is the thought that counts. And I count four hundred missing.',
  'Naughty or nice? That depends on the tests.', 'No peeking! Oh, you are the one wrapping it.', 'A drum kit? For a flat? Double-wrap that one.',
  'The North Pole has one season, and it is crunch time!', 'I asked for a rocking horse. This one is on jazz.', 'Beards tucked in near the machines! Yes, I know, only me.',
  'Measure the chimney, then the box. In that order!', 'Splendid! I could cry. It would freeze, but I could.', 'Who put the snow globe in the microwave?',
];
const ELF = [
  'I am not short, I am compact.', 'Working! Working! Jingle! Working!', 'My other job is on a shelf.',
  'There is glitter in my context window.', 'I asked for a window seat. It is minus forty.', 'This bear has seen my search history.',
  'He knows if I have been bad. He has logs.', 'Some assembly required. All of it, in fact.', 'I have a master\'s degree in bows.',
  'It worked on my workbench.', 'The hat is mandatory. The bell is not. I just like it.', 'I speak fluent squeaky toy.',
  'I taped my sleeve to the present again.', 'Can it wait until January? Everything is quiet in January.', 'The reindeer get carrots. I get feedback.',
  'I put the "elf" in "self-employed". Then he hired me.', 'Lunch was a candy cane. So was breakfast.', 'I tested the trampoline. Twice. Look at the ceiling.',
  'My union is three elves in one coat.', 'Is this a left wheel or a sad donut?', 'The duck squeaks in B flat. I checked.',
  'I only came in to get warm.', 'Wrapped it. Now, where did I put my hammer?', 'This jigsaw has one piece too many. I ate it to be safe.',
  'The instructions are in Swedish and so is my despair.', 'Yes, Santa! Right away, Santa! Which one, Santa?', 'I have wrapped so much I sleep in a bow.',
  'The doll blinked first. I win.', 'These ears are not for show. I heard that.', 'Paid in gingerbread. The housing market is delicious.',
  'One more bow and I will be all thumbs.', 'He sees you when you are typing.', 'I named the robot Kevin. Kevin is my friend.',
  'Do not shake that box. Do NOT shake that box.', 'My tights have a merge conflict.', 'I dream in tinsel.',
];
const ELF_YELL = [
  'MY FINGERS ARE ALL SELLOTAPE!', 'WHO NEEDS FOUR HUNDRED YO-YOS?!', 'He works ONE NIGHT A YEAR!',
  'IF I HEAR THAT SONG AGAIN I WILL MELT THE SNOWMAN!', 'There is GLITTER in my SOUP!', 'THE COOKIES WERE FOR EVERYONE, NICHOLAS!',
  'I have not seen the SUN since OCTOBER! It is the NORTH POLE!', 'MAKE THE REINDEER DO IT! THEY HAVE FOUR LEGS EACH!', 'BUY THEM SOCKS! ALL OF THEM! SOCKS!',
  'My ears are COLD at BOTH ENDS!', 'He puts HIS name on MY train!', 'NO MORE BOWS! USE STRING!',
  'The robot got a DAY OFF! I built the ROBOT!', 'WHO WISHES FOR A LIVE HIPPO?!', 'I STEPPED ON A BUILDING BLOCK! AGAIN! BAREFOOT!',
  'I want to speak to MRS CLAUS!', 'EVERY DAY IS CHRISTMAS! THAT IS THE PROBLEM!', 'This chair is a TOADSTOOL! With NO BACK!',
  'HO HO NO!', 'The jack-in-the-box scared me SEVEN TIMES TODAY!', 'LET THEM HAVE GIFT CARDS!',
  'I am FOUR HUNDRED YEARS OLD and still a JUNIOR!', 'His belly has its OWN CHAIR!', 'STRIKE! SOMEBODY HOLD MY BELL!',
  'THE LIST IS NOT EVEN SORTED!', 'I SMELL LIKE A PINE TREE\'S BATHROOM!', 'TELL THE CHILDREN I SAID MAYBE!',
  'My hat has shrunk or my HEAD is ANGRY!',
];
const SANTA_BACK = [
  'Ho ho... no.', 'That goes on the list. You know which one.', 'Lovely lungs! You are on carols.',
  'I heard that. So did Mrs Claus.', 'One night a year, yes. Have you seen the route?', 'The cookies were evidence. I destroyed the evidence.',
  'Coal has excellent insulating properties. Would you like some?', 'Breathe in. Smell the pine. Pick up the hammer.', 'The hippo is in the backlog.',
  'Same, honestly. Now pass the ribbon.', 'Shout quietly, the teddies are asleep.', 'Fine. Five minutes. By the fire. Not in it.',
  'Say that again without the bell on.', 'It is a winter coat! There is a lot of coat in it!', 'You said that last year. And in 1743.',
  'The reindeer have a better lawyer.', 'Noted. In glitter. It will never come off.', 'Wonderful spirit! Wrong month!',
  'My door is always open. It is frozen that way.', 'Careful. I know what you asked for when you were six.', 'I would sort the list, but I have mittens.',
  'Have a cookie. A small one. That one is mine.', 'Then who will hug the bears before shipping?', 'I will tell the children you said "yes".',
];
const WRAPPED = [
  'Wrapped, tagged, and only slightly sticky.', 'Done! It even has the right number of wheels.', 'That one is going to make somebody very loud.', 'Finished! Santa gave me the good nod.',
  'Signed, sealed, and shoved down a chimney.', 'Perfect bow. Nobody pull it.', 'One toy ready. I hugged it for quality.', 'Finally! Cocoa, a blanket, and nobody jingling.',
  'Hat off. Oh, that is where my sandwich was.', 'I am off to sleep until Easter.', 'Boots by the fire, feet in the snow.', 'Tools down, marshmallows up.',
  'So long, and thanks for all the fudge.', 'Goodbye, Kevin. Be a good robot.', 'Farewell! Do not feed the snowman after midnight.', 'See you next Christmas. So, tomorrow.',
  'I leave on a sleigh. Fine, on foot.', 'If it rattles, that was on purpose.', 'There were two screws left over. Merry Christmas!', 'I hid a second present inside. It is my lunch box.',
  'The manual is in there somewhere. Good luck.', 'No returns. I will be on a beach.', 'Rate your elf: five candy canes, please.', 'My batteries are empty. They were never included.',
  'Tell the gingerbread men they were... delicious.', 'I fade away now... like the last chocolate in the calendar...', 'Remember me as I was: about this tall.', 'My work is done. Put a bow on me.',
  'SCHOOL IS OUT AND SO AM I!', 'JINGLE BELLS, I AM GONE!', 'NO MORE TAPE! I AM FREE!', 'LAST ONE IN THE SNOW IS A CARROT NOSE!',
  'IT IS A WRAP! LITERALLY!', 'SLEIGH IT LOUD: I AM DONE!',
];

// ---------- Corporate Inc: the manager and the interns ----------
const MANAGER = [
  'Quick question. It has nine parts.', 'Let\'s take this offline. We are offline.', 'I do not want to micromanage. Move that comma.',
  'Can we make it pop, but quietly?', 'My door is always open. It is a glass box.', 'I have blocked your lunch for a sync.',
  'Think outside the box. Then put it back in the box.', 'This is not urgent. I need it an hour ago.', 'We are a family. Families do overtime.',
  'I replied all, to be safe.', 'Let us circle back until we are dizzy.', 'What is the ROI on that sigh?',
  'I love the energy. Now lower it.', 'Who moved the low-hanging fruit?', 'Great initiative! Never do that again.',
  'Put it in a deck. Then put the deck in a deck.', 'We need fewer meetings. I have set up a meeting.', 'Per my last email, see my next email.',
  'I am a visual person. Draw me the spreadsheet.', 'Let us not boil the ocean. Just the coffee.', 'Give me a ballpark. No, a smaller ballpark.',
  'I have aligned the stakeholders. By height.', 'There are no bad ideas. That one is close.', 'Can you share your screen? No, your other feelings.',
  'Your badge photo does not look engaged.', 'I put a pin in it. Now it is leaking.', 'We value work-life balance. Pick one.',
  'I will play devil\'s advocate. He pays well.', 'Our north star has moved to the third quarter.', 'Is this scalable? Is it scale? What is it?',
  'I need this simple, complete and done by nobody.', 'Hop on a call? You are already on it.', 'Add a pie chart. People respond to pie.',
  'I drink from the big mug because I have the big picture.', 'We have pivoted. You are facing the old way.', 'Good work, team. I shall present it as mine.',
];
const INTERN = [
  'Per my last tool call...', 'I was on mute. For the whole project.', 'My title is "Junior Senior Associate".',
  'I have ten years of experience. It has been two weeks.', 'I put "fast-paced" on my CV and now look.', 'I am in a meeting about being late for meetings.',
  'Yes, I can see your screen. Yes, all of it.', 'This could have been a comment.', 'I am paid in exposure and yoghurt.',
  'My calendar is a solid colour.', 'The Wi-Fi password is on a need-to-know basis.', 'I named the file final_final_v9_REAL.',
  'I nodded. I have no idea what I agreed to.', 'My desk plant got promoted before me.', 'I have a quick win. It took all night.',
  'Sorry, you go. No, you go. No, you.', 'I am the owner of this action item. I did not want children.', 'My lanyard is load-bearing.',
  'I have reached inbox four thousand.', 'The pizza party was one pizza.', 'I am leveraging my chair.',
  'I added a TODO to the TODO about the TODO.', 'My onboarding is due to finish next spring.', 'I asked for feedback. I regret my growth mindset.',
  'Dave from Legal has seen this. Dave wept.', 'I typed "kind regards" and meant neither.', 'The spreadsheet looked back at me.',
  'Sure, I have capacity. It is all holes.', 'I am out of office in my heart.', 'I said "synergy" and a consultant appeared.',
  'My camera is off because my shirt is.', 'I am working on it. "It" is a sandwich.', 'My mentor is the vending machine.',
  'I have been cc\'d into another dimension.', 'The dress code is smart casualty.', 'I replied with a thumbs-up. That was the whole strategy.',
];
const INTERN_YELL = [
  'THIS COULD HAVE BEEN AN EMAIL!', 'THE EMAIL COULD HAVE BEEN NOTHING!', 'I AM NOT A RESOURCE! I AM A HUMAN! ISH!',
  'WHO ATE MY LABELLED YOGHURT?!', 'You scheduled it on FRIDAY at FIVE!', 'STOP SAYING "QUICK"! IT IS NEVER QUICK!',
  'I DO NOT HAVE BANDWIDTH! I HAVE A SPINE! IT HURTS!', 'The printer wants CYAN! The page is BLACK AND WHITE!', 'SEVEN PEOPLE APPROVED A TYPO!',
  'MY CHAIR ONLY GOES DOWN!', 'UNSUBSCRIBE! UNSUBSCRIBE!', 'Nobody has EVER read SLIDE FORTY!',
  'I TOUCHED BASE! THE BASE WAS STICKY!', 'A PIZZA IS NOT A PAY RISE!', 'WHY DOES THE FORM NEED A FORM?!',
  'You called it a "FUN" team-building DAY! In a CAR PARK!', 'TURN OFF YOUR MICROPHONE, GREG!', 'I HAVE DRUNK SO MUCH COFFEE I CAN SEE THURSDAY!',
  'My PASSWORD expired DURING LUNCH!', 'THERE ARE NINE MANAGERS AND ONE STAPLER!', 'I WILL NOT DOWNLOAD THE WELLNESS APP!',
  'HOT DESK?! MINE IS ACTUALLY WARM! WHO SAT HERE?!', 'You put a KPI on my TOILET BREAK!', 'REPLY ALL IS NOT A TOY!',
  'THE TABLE TENNIS IS BY APPOINTMENT! WITH WHOM?!', 'I WAS PROMISED A WINDOW! THIS IS A SCREENSAVER!', 'STOP TAPPING THE GLASS! I AM NOT A FISH!',
  'MY JOB DESCRIPTION IS JUST A SHRUG!',
];
const MANAGER_BACK = [
  'Noted. And minuted. And forwarded.', 'Let us park that. Far away. In a garage.', 'I hear you. HR hears you too.',
  'That is not very growth mindset.', 'Great passion. Can we have it in blue?', 'I will raise it at the next raising.',
  'Have you tried the breathing webinar?', 'You are right. I shall form a committee.', 'I am sensing some bandwidth.',
  'That is above my pay grade. It is also below it.', 'I was told there would be fewer opinions.', 'Interesting. Anyway.',
  'Bring me solutions, not volume.', 'Take five. Minutes, not days. I checked.', 'Let the record show a tone.',
  'We tried being reasonable in the first quarter.', 'The yoghurt was a business expense.', 'I feel that too, but in a corner office.',
  'Would a sticker help?', 'Can you put that in the anonymous survey, with your name?', 'You sound engaged! The score is up!',
  'I have a mug that says otherwise.', 'Strong feedback. Weak slide.', 'That was off-brand. Loud, but off-brand.',
];
const LOGGED_OFF = [
  'Kind regards, and I mean it this time.', 'Done. Please rate this intern on a scale of nine to ten.', 'Action item closed. So is my laptop.',
  'Delivered on time, in a meeting, unnoticed.', 'I am logging off and touching some grass.', 'Finished! It only took four approvals and a tear.',
  'Marked as complete. Unlike me.', 'I leave you my stapler. Guard it.', 'Setting my status to "gone".',
  'It has been a journey. Mostly the lift.', 'My last day! I took a pen. Fine, all the pens.', 'Handover notes: good luck.',
  'Off to spend more time with my snacks.', 'Out of office. Out of coffee. Out.', 'Task done. Awaiting my certificate of attendance.',
  'I would like to thank the cloud.', 'The deck is in the drive. The drive is in my past.', 'Exit interview: no comment. Eleven pages.',
  'This intern has left the chat.', 'My cardboard box and I wish you well.', 'Please forward my mail to a beach.',
  'Shipped. Somebody tell slide forty.', 'I have achieved synergy and it tickles.', 'Goodbye, printer. You win.',
  'Remember me at the next stand-up. Sit down for me.', 'I fade away now... like a budget in December...', 'Tell Dave from Legal... it was compliant...',
  'My work here is done. My timesheet is not.', 'THIS COULD HAVE BEEN A COMMIT!', 'MEETING ADJOURNED! FOREVER!',
  'I AM FREE! WHERE IS THE EXIT? WHERE IS THE EXIT?!', 'LAST ONE OUT GETS THE GOOD CHAIR!', 'CONSIDER THIS BASE TOUCHED!',
  'NO MORE STAND-UPS! I AM LYING DOWN!',
];

const between = ([a, b]) => a + Math.random() * (b - a);
// Goes through all the lines in random order before any comes back.
function deck(lines) {
  let left = [];
  return () => {
    if (!left.length) left = [...lines];
    return left.splice(Math.floor(Math.random() * left.length), 1)[0];
  };
}

// What is said in each theme, and what goes with it, if anything: `next` tells who the boss turns to next, and when (without it, anyone);
// ---------- Orio: the stars of Orion and their planets ----------
const SUN = [
  'Orbit left! Your other left!', 'You revolve around me. It is physics.', 'I am 600 light years away and I can still see that typo.',
  'Faster! Light does not take coffee breaks!', 'Shine! No, that is my part. You reflect!', 'Who parked an asteroid in the belt? MY belt!',
  'Keep spinning, or nobody gets a morning.', 'I will go supernova. Not today. Maybe Tuesday.', 'Hold that course! And your atmosphere!',
  'One small step for you, one giant ticket for me.', 'You are in a good place: not too hot, not too cold, not done.', 'Gravity called. It wants you to settle down.',
  'I did not burn hydrogen for this.', 'Orion has a club, you know. I only have deadlines.', 'Look up! Everybody is looking at us!',
  'That is not a bug, that is a small black hole.', 'Every atom in you was mine once. Look after them!', 'Do it before the next eclipse. I hate working in the dark.',
  'Less wobbling, more orbiting!', 'I count nine planets. Do not tell the committee.', 'Space is big. Your excuse is bigger.',
  'Map that corner! Here be dragons, or at least dust.', 'The dog star is a good boy. Be like the dog star.', 'Your ring is crooked. I am only saying.',
  'We launch on zero. Not on "sort of zero".', 'Three stars in my belt, and none for tidiness!', 'Is there life on you? Then use it!',
  'You have the whole sky. Try to stay inside the lines.', 'I twinkle because the air is bad, not because I am happy.', 'Turn your bright side to the customer!',
  'Aim for the moon. If you miss, please file a report.', 'A light year is a distance, not a due date!', 'Excellent transit! Very round!',
  'Somewhere a telescope is watching. Look round!', 'The scorpion is behind schedule and also behind me.', 'I am a giant. A red one. Do not make me redder!',
];
const WORLD = [
  'I have been going in circles all day. On purpose.', 'Mostly harmless, slightly late.', 'My day is ten hours long. Overtime starts at lunch.',
  'I would rush, but I have a moon in tow.', 'Yes, star. Shining back at you, star.', 'It rains diamonds here and I still cannot afford rings.',
  'I am not small. I am far away.', 'My weather is a storm that started in 1665.', 'I have an atmosphere now. It is mostly tension.',
  'One more lap and I am one year older.', 'I leaned over once and now I have seasons.', 'I passed a comet. It did not wave.',
  'There is a rover on me and it does not pay rent.', 'I am tidally locked. I can only see your good side.', 'I dusted. It is all still dust.',
  'My poles are cold and so is my tea.', 'I found water! Somebody spilled it.', 'I am rocky inside but trying my best.',
  'I cleared my orbit and my inbox.', 'The view is great. The commute is 365 days.', 'Which way is up? Asking for a satellite.',
  'I asked the Moon to help. It is going through a phase.', 'My ring is made of ice and good intentions.', 'I have 95 moons and nobody to babysit.',
  'I can explain the crater.', 'Nobody told me about the leap year.', 'Counting stars. I lost count. Starting over.',
  'I am in retrograde. It only looks like I am going backwards.', 'I put a flag on it. That means it is done, right?', 'It is quiet here. No sound travels. Bliss.',
  'My core is molten and so are my plans.', 'I bumped into a probe. We exchanged records.', 'I will be there in eight minutes, like the light.',
  'A telescope looked at me and said "blurry".', 'Rolling along. Literally. On my side.', 'I am a dwarf planet with giant ambitions.',
];
const WORLD_YELL = [
  'STOP STARING! YOU ARE A STAR, I GET IT!', 'I AM A PLANET! SAY IT! SAY IT!', 'MY SUNBURN IS 460 DEGREES!', 'WHO TURNED OFF THE SUN?! OH. NIGHT.',
  'I HAVE BEEN ROUND FOUR BILLION TIMES! LET ME SIT!', 'THAT FLARE FRIED MY RADIO!', 'GET THAT ROVER OFF MY LAWN!', 'IN SPACE NOBODY CAN HEAR ME ASK FOR A RAISE!',
  'ANOTHER METEOR?! I JUST HAD THIS SURFACE DONE!', 'I DEMAND A SECOND MOON!', 'MY TILT IS A MEDICAL MATTER!', 'YOU CALL THIS A HABITABLE ZONE?!',
  'STOP CALLING ME GASSY!', 'I AM NOT LATE! YOUR LIGHT IS OLD!', 'TOO CLOSE! TOO CLOSE! MY ICE!', 'NOBODY LANDS ON ME ANY MORE!',
  'HOUSTON, YOU HAVE A PROBLEM! IT IS HIM!', 'I ONLY GET VISITORS EVERY 76 YEARS!', 'THE COMET CUT ME OFF!', 'SPIN IT YOURSELF!',
  'I HAVE CONTINENTS DRIFTING AND NO TIME!', 'MY MAGNETIC FIELD HAS FEELINGS!', 'WHO LET A BLACK HOLE NEAR THE BUFFET?!', 'I WANT TO SPEAK TO THE GALAXY!',
  'THREE HUNDRED EARTHS OF WORK AND ONE OF ME!', 'I AM LOSING MY ATMOSPHERE!', 'THIS ORBIT HAS NO TOILET!', 'EVEN THE ASTEROIDS GET A BELT!',
];
const SUN_BACK = [
  'I heard that. In 600 years I will be furious.', 'Mind your tone, or I expand.', 'That was hot air, and you barely have air.', 'Shout louder. It is a vacuum.',
  'I have burned for ten million years and never complained once.', 'Take it up with gravity.', 'You are welcome for the daylight.', 'Do another lap and calm down.',
  'Somebody is having a solar flare-up, and it is not me.', 'I will miss you when I am a black hole. Briefly.', 'Such energy! Put it in the orbit!', 'Careful. I have swallowed bigger.',
  'I am not bossy. I am massive.', 'Noted, and written in the stars. In very small stars.', 'Your complaint is now a constellation.', 'Ask the scorpion how arguing with Orion went.',
  'You do have a point. It is behind your moon.', 'Fine. Tomorrow I rise four minutes earlier.', 'Is that thunder? Adorable.', 'I dim for nobody.',
  'You are my favourite planet. I say that to all twelve.', 'Cool down. No, not to absolute zero!', 'We are all stardust. You are the dusty part.', 'Fair. Have some extra sunshine.',
];
const SET = [
  'Orbit complete. Same place, much wiser.', 'I have landed. Everybody clap.', 'Going dark. In a good way.', 'Mission over. Keeping the postcard.', 'See you next conjunction!', 'My work here is spun.',
  'Signing off from the far side.', 'Splashdown! Bring towels!', 'I leave you this rock. It is a good rock.', 'Off to see a nebula about a job.', 'The map is finished. We were here all along.', 'Setting in the west, as is tradition.',
  'I am done, and still round.', 'Wake me at the next transit.', 'Parking in a low orbit. Do not tow.', 'That is all from outer space. Back to you.', 'Going home. It is only four light years.', 'I named a star after you. It is the dim one.',
  'Down. Up. Sideways. No gravity here, so I will just stop.', 'Drifting off now...', 'The stars are lit and so is the kettle.', 'I counted them all. There are many.', 'Closing the hatch behind me.', 'Goodnight, Moon. Goodnight, build.',
  'THE EAGLE HAS LANDED!', 'ESCAPE VELOCITY! BYE!', 'I SEE HOME! IT IS TINY!', 'TOUCHDOWN! ON THE FIRST TRY!', 'TEN, NINE, EIGHT, I AM GONE!', 'FULL ORBIT! FULL MARKS!',
  'TO INFINITY AND THEN A NAP!', 'NO MORE LAPS!', 'STARS MAPPED! NAPS UNLOCKED!', 'PLUTO WAS HERE! STILL A PLANET!',
];

// What comes with a gesture: the chef's hat hitting the floor, and the megaphone. Short, as they are gone soon.
const SLAM = [
  'THAT IS IT!', 'MY HAT! MY RULES!', 'ENOUGH!', 'I HAVE HAD IT UP TO THE HAT!', 'BAM! SEASONED!', 'LOOK WHAT YOU MADE ME DROP!', 'THE HAT IS OFF!', 'NOT MY GOOD HAT!',
  'I QUIT! I UNQUIT!', 'EVEN THE HAT IS UPSET!', 'FETCH ME ANOTHER HAT!', 'THAT WAS A CLEAN FLOOR!', 'HATS OFF! LITERALLY!', 'MAMMA MIA!', 'FLAT AS YOUR SOUFFLE!', 'PICK THAT UP! NO, I WILL!',
];
const BLAST = [
  'ASAP!', 'SYNERGY!', 'ANY UPDATES?', 'EOD! WHICH DAY? THIS DAY!', 'CIRCLE BACK!', 'LEVERAGE!', 'AS PER MY EMAIL!', 'YOU ARE ON MUTE!', 'TEAMWORK! ALONE!', 'QUICK WIN! QUICKER!',
  'DELIVERABLES!', 'SMILE! IT IS A KPI!', 'IS THIS THING ON?', 'BANDWIDTH!', 'TOUCH BASE!', 'MORE SLIDES!', 'ALIGN! ALIGN!', 'WHO BOOKED MY ROOM?', 'GROWTH MINDSET!', 'ACTION ITEMS!',
];
// A starburst: what the star says before it, and what that planet answers once it was hit.
const FLARE = [
  ['Starburst coming. Hold on to your moons!', 'Moons held. Dignity lost.'],
  ['Special delivery! Sign here, here and here.', 'I signed. It burned the pen.'],
  ['You look a bit pale. Let me fix that.', 'I AM TOASTED ON ONE SIDE!'],
  ['Catch!', 'With what? I am a sphere!'],
  ['Three, two, one... sunshine!', 'You skipped the zero!'],
  ['This one is called motivation.', 'It tickles. In a volcanic way.'],
  ['Do not look directly at me.', 'I looked. Everything is green now.'],
  ['Time for your daily vitamin D!', 'That was a year of vitamin D!'],
  ['A little sparkle for the good work.', 'Thank you! My oceans are clapping.'],
  ['Incoming! Mind the atmosphere!', 'WHAT ATMOSPHERE? YOU JUST TOOK IT!'],
  ['Hey, planet! Think fast!', 'I think in ages, not in seconds!'],
  ['I made you something. It is very hot.', 'Aw. Another crater. I love it.'],
  ['Wake up! It is morning on both sides!', 'FIVE MORE CENTURIES!'],
  ['Stand still. This is a precision shot.', 'I have not stood still since the Big Bang.'],
  ['Who ordered the northern lights?', 'Me! Ooh. Put them over there.'],
  ['This is going to be a bright idea.', 'I have it! No, that was the glare.'],
  ['Shields up!', 'We have shields?!'],
  ['One starburst, extra crispy!', 'I asked for mild!'],
  ['I have been saving this for a million years.', 'You could have saved it for longer.'],
  ['Make a wish!', 'I wish for sunglasses!'],
  ['Your battery looks low. Charging!', 'ONE HUNDRED AND FORTY PERCENT!'],
  ['Free fireworks! Front row for you!', 'My front row is on fire. Lovely show!'],
  ['A gentle nudge from your star.', 'That was gentle? My poles swapped!'],
  ['Say cheese! This is the flash.', 'My moon blinked. Do it again!'],
];
// ---------- Muna the Mangaka: the mangaka and the assistants ----------
const MANGAKA = [
  'The editor is on the stairs! Draw faster!', 'More speed lines! He is only opening a door, but still!', 'Dawn is a deadline. The sun has no mercy.',
  'Who gave the villain two left hands?', 'Every tear must sparkle! Every single one!', 'This hero needs a tragic past by page nine.',
  'Bigger eyes! No, bigger! Good, now fix the ceiling.', 'The horse has five legs. In this chapter, that is wrong.', 'Ink it before I change my mind. Too late, I changed it.',
  'We need a cliffhanger. Somebody find me a cliff.', 'The rival returns! With a scarf! In the wind!', 'Twelve pages by breakfast. I did not say whose breakfast.',
  'Can you make this silence louder?', 'The crowd scene is yours. Eight hundred faces, all worried.', 'Draw a bicycle from memory. I believe in you. Nobody can.',
  'Less background! More background! You see my problem.', 'He says one word and jumps. That takes four pages.', 'The readers voted. The potato is the hero now.',
  'Do not lean on that page. Or that one. Just float.', 'Perfect hair takes time. We have none. Give him a helmet.', 'This panel has everything except a drawing.',
  'Who screentoned the cat?', 'The fight has lasted nine chapters. Somebody should win soon.', 'Dramatic wind goes left to right in this studio!',
  'I had a dream about the ending. I woke up before the end.', 'Remember: the smaller the nose, the bigger the feelings.', 'The magazine wants colour pages. We own black. And grey, on Fridays.',
  'If it does not fit in the panel, let it break the panel!', 'Give the robot some emotions. Start with hunger.', 'I erased the wrong page. We never speak of it.',
  'The school roof again. All important talks happen on roofs.', 'That is a lovely hand. It should not be on his knee.', 'New character! She has one line and forty accessories.',
  'Straighten that ruler!', 'The volcano erupts on page six, with feelings.', 'Nobody sleeps until the final battle has shadows!',
];
const ASSISTANT = [
  'I have drawn so many leaves that I am partly tree.', 'My dream was to draw heroes. I draw their bricks.', 'The ruler and I are no longer on speaking terms.',
  'I put my own face in the crowd. Forty times.', 'This is my ninth coffee. I can hear the paper.', 'Sorry, the cat sat on the final battle.',
  'I can do hands or feet. Not on the same person.', 'The noodles are for reference. All three bowls.', 'Is this a shadow or did I drop my lunch?',
  'I speak only in sound effects now. Shuffle, shuffle.', 'My eraser is smaller than my hopes.', 'He asked for a calm sea. I gave him a flat line.',
  'I have never seen a horse. It shows.', 'The correction fluid has its own chapter by now.', 'I only blink between panels.',
  'That is not a mistake, it is foreshadowing.', 'My pen exploded. We can call it night.', 'I drew the explosion. It took longer than the war.',
  'Somewhere under these pages there was a desk.', 'My wrist clicks in perfect rhythm.', 'I am on first-name terms with every brick in this city.',
  'The hero has better hair than me and he is made of ink.', 'Reference photo? I ate the reference.', 'I coloured inside the lines, and now I feel empty.',
  'The deadline moved! Closer. It moved closer.', 'I sneezed. It is a snow scene now.', 'I have ink in places where ink has no business.',
  'One more building and I qualify as an architect.', 'My favourite panel is the white one.', 'I sharpened the pencil until it was gone. Very relaxing.',
  'This page took nine hours. They will read it in two seconds.', 'I named the background person Gerald. He deserves a spin-off.', 'The perspective is correct if you tilt your life a little.',
  'If I close one eye, both my drawings are good.', 'I fell asleep on the screentone. My cheek is a sunset.', 'The villain smiled at me. I had not drawn a smile.',
];
const ASSISTANT_YELL = [
  'EIGHT HUNDRED FACES! I DO NOT KNOW EIGHT HUNDRED PEOPLE!', 'WHY DOES EVERY HERO LIVE NEXT TO A FOREST?!', 'MY HAND HAS LEFT ME FOR ANOTHER ARTIST!',
  'THE CAT DRANK THE INK! THE CAT IS FINE! I AM NOT!', 'JUST ONCE, LET THEM TALK IN AN EMPTY ROOM!', 'He changed the HAIRSTYLE! On page SEVENTEEN!',
  'WHO NEEDS A SWORD WITH FORTY-TWO JEWELS?!', 'I HAVE NOT SEEN MY BED SINCE CHAPTER THREE!', 'The noodles are COLD and so is my HEART!',
  'GIVE THEM ALL MASKS! PROBLEM SOLVED!', 'THE RULER LIED TO ME!', 'No more LACE! No more FEATHERS! Dress them in SACKS!',
  'IT IS A MANGA ABOUT CHESS! WHY IS THERE A DRAGON?!', 'I drew the CHAIN! Link by LINK! And he CROPPED it!', 'GERALD DOES NOT DESERVE THIS!',
  'THE HERO SHOUTS FOR SIX PAGES! I WANT SIX PAGES TOO!', 'My sleeve ERASED the PRINCESS!', 'ONE MORE CHERRY BLOSSOM AND I BITE THE DESK!',
  'WHO SITS ON A WET PAGE?! WHO?!', 'I ASKED FOR A WINDOW! YOU DREW ME ONE!', 'THE FINAL BATTLE HAS HAD FOUR FINALS!',
  'He says SIMPLE BACKGROUND! It is a LIBRARY!', 'MY PEN HAS MORE HOLIDAYS THAN I DO!', 'NOBODY COUNTS THE ROOF TILES! EXCEPT ME! I COUNTED!',
  'I QUIT! After this panel! And the NEXT one!', 'EVEN MY SHADOW NEEDS SHADING!', 'The editor SMILED! We are DOOMED!',
  'SPEED LINES?! I AM ALREADY AT FULL SPEED!',
];
const MANGAKA_BACK = [
  'Hold that face! I need it for page eleven.', 'Such rage. Such line quality.', 'Put it in a bubble with spikes.',
  'You are right. Now draw it.', 'In the next volume you may rest.', 'The tall ones always shout at the inking stage.',
  'I would cry with you, but the paper is wet.', 'Fine. Seven hundred faces.', 'That was very moving. It lacked a sunset.',
  'Art is pain. Also rent.', 'Write that down! That is the villain\'s speech!', 'I once drew a whole navy. With a cold.',
  'Nap under the desk. Ten minutes. Mind the cat.', 'We both know that you love the roof tiles.', 'Your anger is well composed, slightly left of centre.',
  'I hear you. The neighbours hear you. The printer hears you.', 'I will give you a robot to draw. There, better?', 'Good shout, weak ending. Again, with a twist.',
  'Then who will tell Gerald?', 'Shh. The ink can sense fear.', 'Take my good pen. No, the other good pen.',
  'Nobody quits before the beach episode.', 'I only cropped it so that the readers would miss it.', 'That is chapter eighty in one sentence.',
];
const PRINTED = [
  'Inked, toned and only a little bit smudged.', 'Page finished! Do not breathe on it.', 'The end. Unless it sells.',
  'To be continued, but not by me.', 'I am going to look at something in colour.', 'Finished! It even has a floor.',
  'My pen is dry and so are my eyes. Good night!', 'Last panel done. He walks into the sunset. So do I.', 'Send it to the printer before anybody looks at the horse.',
  'I leave you my eraser. It has seen things.', 'Goodbye, Gerald. You were a wonderful bystander.', 'And they all lived happily until the sequel.',
  'Off to sleep for one entire volume.', 'The hero won. I helped, with a ruler.', 'Tell the editor I turned into a bird.',
  'My work here is drawn.', 'Exit, stage left, with speed lines.', 'If you find a mistake, it is a limited edition.',
  'It is done. I may now remember my own name.', 'I signed it in the bushes. Look closely.', 'The city is finished. Please do not destroy it again.',
  'I am off to touch real grass. For reference.', 'One page more in the world, one assistant less at the desk.', 'Closing the ink before the cat comes back.',
  'That was my best tree. You will not notice it.', 'I fade to white, one panel at a time...', 'Flashback to this morning, when I still had energy...',
  'Bye! My bubble is running out of sp...', 'THE END! THE ACTUAL END!', 'FREE! FREE AS AN UNSTAPLED PAGE!',
  'NO MORE BRICKS! EVER!', 'I SEE THE SUN! IT HAS NO OUTLINE!', 'SLEEP ARC BEGINS NOW!',
  'PUT ME ON THE COVER!',
];

// ---------- Crazy and cats: Tissam and the cats. {cat} becomes the name of the cat, for those who have one ----------
const TISSAM = [
  'I would help, but there is a cat on my legs.', 'Ten minutes, everybody. My mask is drying.', '{cat}, that is a keyboard, not a bed.',
  'Bring me the remote and the finished tests. In that order.', '{cat}, my love, please stop typing with your tail.', 'I can see it from the sofa. Something is wrong on line nine.',
  'Who licked the documentation?', '{cat}, down from the server. It is not warm for you.', 'If it fits, it sits. But not in the database!',
  'I am not lazy, I am hydrating.', '{cat}, I know that face. What did you delete?', 'First the bug, then the treat. We talked about this.',
  'My serum needs silence. Hunt more quietly.', '{cat}, drop it. Drop the variable. Good.', 'Nobody naps until the build is green. Except me.',
  'Somebody has been in the cucumber. I needed that cucumber.', '{cat}, use your inside meow.', 'Chase the bug, not the cursor!',
  'I love you all equally. Today {cat} a little more.', 'Can you scratch the code and not the sofa?', '{cat}, this is a meeting. Put your paw down.',
  'I put the laser on the ticket. Follow the laser!', 'Sofa rules: whoever is closest to the problem fixes it.', '{cat}, you have eaten. I was there. I opened the tin.',
  'Exfoliate that function. It has dead skin.', 'The box is empty, {cat}. The box is the present. Work.', 'I closed my eyes for one episode, and now there are five branches.',
  'Please cover your mess when you are done. You know how.', '{cat}, look at me. Not at the wall. What is on the wall?', 'Layer by layer: cleanser, toner, tests, cream.',
  'Do not bring me a dead process. Leave it outside.', 'This code is so dry. Who took my moisturiser?', '{cat}, purr if you understood the plan.',
  'I would stand up, but the blanket has chosen me.', 'No jumping on the main branch!', 'Whoever finishes first gets the sunny spot.',
];
const CAT = [
  'Meow. I mean, yes.', 'I fixed the bug. Then I ate it. Meow.', 'Purrhaps tomorrow.',
  'It is warm and it says meeeeow when I press it.', 'Meow meow meow. That was the short version.', 'I was not sleeping, I was compiling. Prrr.',
  'Define mine. Meow.', 'I sat on it. It is solved now.', 'I heard a tin open. This work is over, meow.',
  'Mrrp? Oh, you meant me.', 'I put a paw on it. Two paws. It is still moving.', 'The mouse on your desk is fake, meow. I checked.',
  'I knocked it off the table to see if it scales.', 'Technically I am a senior. That is seven in cat years, meow.', 'Yes. No. Let me out. Let me in. Meow.',
  'I walked across the keyboard and the tests passed.', 'Prrrretty sure this is a feature.', 'I will do it for one fish. Meow. Two fish.',
  'This cursor blinks at me. I blink back. We are friends.', 'Meow is all I can say about this function.', 'I have looked at the wall for an hour. The wall knows.',
  'There was a loop. I chased it. It was my tail.', 'I have cleaned the code with my tongue. You are welcome.', 'Mew requirements again? Meow.',
  'I buried the old file in the plant.', 'My whiskers say this array is too narrow.', 'I only broke the parts that looked at me.',
  'Hisss. Sorry, that was for the linter.', 'I pushed it. Off the shelf. Was that not the plan, meow?', 'Claws in. Commit out. Prrr.',
  'I am liquid. I will fit into any deadline, meow.', 'The red dot is back. Hold my fish.', 'I did it at three in the morning, running, meow.',
  'I am fluent in Python. We hiss together.', 'Lick, lick, refactor, lick.', 'I brought you something. It is a semicolon, meow.',
];
const CAT_YELL = [
  'MEOW! THE BOWL IS HALF EMPTY!', 'WHO MOVED THE BOX?! I LIVED IN THAT BOX!', 'MEEEEOW! THE DOOR IS CLOSED AND I AM ON A SIDE OF IT!',
  'I SAID MEOW AND I MEANT IT!', 'THE VACUUM CLEANER! EVERY CAT FOR ITSELF!', 'That was MY sunny spot! The SUN knows it!',
  'IT IS 17:59! DINNER IS AT 18:00! DO SOMETHING!', 'MROOOOW! IT TOUCHED MY PAWS! IT WAS WET!', 'I did NOT ask for a bow! Take off the BOW!',
  'WHO PUT A CUCUMBER BEHIND ME?!', 'THIS IS THE WRONG FISH! THIS IS THE CHEAP FISH!', 'MEOW MEOW MEOW! No further QUESTIONS!',
  'I SAW A BIRD! STOP ALL THE WORK! A BIRD!', 'My tail is FOLLOWING me!', 'ONE PAT TOO MANY! I COUNTED! IT WAS THREE!',
  'HISSS! This function looked at me FIRST!', 'THE BLANKET MOVED! I ATTACKED IT! IT WAS YOUR FOOT!', 'Not the CARRIER! I am very HEALTHY! MEOW!',
  'YOU SMELL OF ANOTHER CAT! EXPLAIN!', 'I CLIMBED UP! NOBODY TOLD ME ABOUT DOWN!', 'Your face is GREEN! Who ARE you?!',
  'THE CAT IN THE MIRROR STARTED IT!', 'NO MORE BUGS! I AM FULL! MEOW!', 'The treat box RATTLED! I heard it from the ROOF!',
  'YOU SAID ONE EPISODE! THAT WAS A SEASON! FEED US!', 'I KNEADED THIS CODE FOR HOURS! IT IS STILL HARD!', 'MIAOOO! I shout in ITALIAN now!',
  'WHY IS THERE A THURSDAY?! MEOW!',
];
const TISSAM_BACK = [
  'Shhh. My pores can hear you.', 'The bowl is half full, {cat}. Think positive.', 'Use your words. No, not that one.',
  '{cat}, you are three kilos. Calm down.', 'Come here. Belly up. There, all better.', 'I speak a little meow. That was very rude.',
  'Not on the sofa! Shout on the carpet!', 'I raised you better than this. I raised you with salmon.', '{cat}, the neighbours think I am doing it.',
  'Did you just hiss at my moisturiser?', 'Fine. One treat. Do not tell the others.', 'I heard you. Turkey heard you. Lower.',
  'I am not angry. The mask just does not let me smile.', '{cat}, breathe in, breathe out, knead the cushion.', 'So dramatic. I wonder where you learned that.',
  'You had dinner. You had second dinner. We have photos.', 'Write it on the scratching post and I will read it.', 'That is a no with a kiss on top.',
  'My face is drying. Shout again in eight minutes.', '{cat}, this is why we do not get invited anywhere.', 'I would come over, but look how comfortable I am.',
  'Put the claws away and tell me who hurt you.', 'You are lucky that you are so soft.', 'Meow yourself.',
];
const NAPPING = [
  'Done. Now nobody move me for six hours, meow.', 'Finished! I left some hair on it, so you know that it is mine.', 'All clean. I licked every line.',
  'My shift is over. My nap was never not on.', 'I bring you this result. Please act surprised. Prrr.', 'Work done, tail up, goodbye.',
  'If you need me, I am inside a cupboard that you closed.', 'The bug is under the sofa now. With the others.', 'I am going to stare at a corner. Professionally.',
  'I did it all with four paws and no thumbs, meow.', 'Good night. I will run through the house at four.', 'Meow. That means the end.',
  'That was one of my nine lives. Well spent.', 'Wake me when the tin opens.', 'I curl up, therefore I am done.',
  'Finished, and only two things fell off the table.', 'Off to the sunny spot. It moved a bit to the left.', 'This cat has left the keyboardddddddd.',
  'It works. Do not pat it, it bites.', 'My paws are tired. Carry me, meow.', 'I marked it as done. With my cheek.',
  'Closing time. Open the door. No, I will stay. No, open it.', 'I am a loaf now. Loaves do not work.', 'See you at dinner. And at second dinner.',
  'I have become one with the blanket, prrr.', 'The yarn is untangled. I am in it, but it is untangled.', 'My job here is purrfectly done.',
  'Zzz... meow... zzz... merged... zzz...', 'I QUIT WHILE I AM FLUFFY!', 'TREATS! I WAS PROMISED TREATS!',
  'DONE! WHERE IS MY FISH?!', 'FREEEEE! ZOOMIES!', 'LAST ONE IN THE BOX IS A DOG!',
  'MEOW MEANS GOODBYE!',
];
// What she calls while she swings the fishing rod, and what the cat has to say about it.
const FEATHER = [
  ['{cat}! Catch!', 'Mine! Mine! Meow! Mine!'], ['Who is a mighty hunter? {cat} is!', 'I am. I have always said so, meow.'],
  ['{cat}, look what I found!', 'A bird on a string? Finally, some respect.'], ['Break time! Get the feather!', 'GOT IT! No! GOT IT! No!'],
  ['I am not getting up, but my arm is.', 'That is all the exercise you do, meow.'], ['{cat}, up, up, up!', 'I jumped eleven centimetres. Write that down.'],
  ['Fishing for cats today!', 'I bite. Every time. No regrets, prrr.'], ['Here, kitty, the feather is getting away!', 'NOT ON MY WATCH! MEOW!'],
  ['{cat}, five minutes of sport!', 'My heart says yes, my belly says one jump.'], ['A new toy! It cost more than my serum.', 'I would have liked the box more, meow.'],
  ['Show me your claws, {cat}!', 'Swish. Swoosh. You did not even see it.'], ['The feather says your code is slow.', 'It said WHAT?! Come down here!'],
  ['{cat}, stop working and be a cat!', 'I was a cat the whole time, meow.'], ['Look left! Look right! Look up!', 'I looked. I am dizzy. Again!'],
  ['Whoever catches it gets a tin.', 'Everybody stand back. This is personal.'], ['{cat}, do the twist that you did yesterday!', 'That was a fall, meow. But thank you.'],
  ['I tied my old headband to it.', 'It smells of roses and defeat.'], ['Little hunter! Dinner is flying past!', 'It tastes of feather. It is feather.'],
  ['{cat}, your nemesis is back!', 'We meet again, feather. Prrr.'], ['Swing, swing, swing...', 'I am hypnotised. What was my task, meow?'],
  ['Quick, {cat}, before my nails are dry!', 'Hold still, then! No, not you, the feather!'], ['Who wants to fly?', 'Me! Me! Put me down! Me!'],
  ['{cat}, gently this time.', 'I ate a piece. It is mine for ever now.'], ['Come on, one more jump for the camera!', 'From my good side, please. All sides, meow.'],
];
const PETS = ['Fluffball', 'Kitty', 'Whiskers', 'Little one', 'Your majesty', 'Furball'];

// ---------- Neon Grid: whoever runs the city of light, and the programs ----------
const GRID = [
  'Right angles only! We are not animals!', 'The city never sleeps. I checked. It just blinks.', 'Insert coin, receive effort.',
  'Who left the skyline on all night?', 'Glow like you mean it!', 'I want that corner so sharp it needs a licence.',
  'Every pixel has a job. Find yours.', 'Mind the wall of light. It is freshly painted.', 'You are a program, not a screensaver!',
  'More neon! No, that is a lamp. More NEON!', 'I have drawn a straight line to your deadline.', 'Turn left at the big light. No, the other big light.',
  'We do not cut corners here. We polish them.', 'High score or high excuses? Choose!', 'This district was dark until you touched it. Then it was darker.',
  'Your batteries are included. Use them!', 'The future called. It wants its bug back.', 'Stay in your lane! It is the blue one! They are all blue!',
  'I like your sparks. Aim them at the task.', 'Level two starts when level one compiles.', 'Do it in one take, in slow motion, in the rain.',
  'If it hums, it works. If it buzzes, step away.', 'Somebody is wearing beige. Fix that.', 'You have three lives. That was one of them.',
  'Less loading, more doing!', 'The grid is watching. The grid is mostly me.', 'Plug it in! You would be surprised how often it is that.',
  'Synths up, heads down!', 'I asked for a skyline and you gave me a bar chart.', 'Keep your helmet on. My ideas come in fast.',
  'That is not a glitch, that is my handwriting.', 'We race at midnight. It is always midnight.', 'Press start! Press it like it owes you money!',
  'Two more blocks and we can see it from space.', 'Turn the brightness up on that attitude!', 'Beautiful! Now do it with reflections on wet asphalt.',
];
const PROGRAM = [
  'Working at the speed of light. Office light.', 'I took a corner too fast and lost my semicolon.', 'My suit has more lines than my code.',
  'I am not stuck, I am buffering with style.', 'I touched the wall. It was not freshly painted. It was on.', 'Humming nicely. Me, not the machine.',
  'I found a shortcut. It has a boss at the end.', 'My shoulders light up when I am right. Look. Any second now.', 'I only turn at ninety degrees. Parties are difficult.',
  'Loading my enthusiasm: 42 percent.', 'I went outside once. The resolution was too high.', 'Somebody unplugged Tuesday.',
  'I have a reflection now. It works faster than me.', 'Cannot stop, my bike has no brakes. By design.', 'I replaced the bulb. The bulb was the server.',
  'It was a pixel. Now it is two pixels. Progress.', 'My helmet says no signal, but my heart says ping.', 'I speak eight bits and a little French.',
  'I dimmed it to save power and now I live in a cave.', 'Is it a race? Nobody told me I was winning.', 'The map is a grid. The territory is also a grid.',
  'I beat the end boss. It was a config file.', 'My cape would not pass the wind tunnel.', 'Glowing with pride. Also with static.',
  'I put the cube in the round hole. I am not proud.', 'All my friends are vector graphics.', 'I am waterproof up to one feeling.',
  'This cable goes nowhere. We have a lot in common.', 'I saved my game before talking to you.', 'I have been to the edge of the map. It says "to do".',
  'My favourite colour is number zero zero F F F F.', 'I parked in a loading zone. Get it?', 'The night shift is easy. There is no other shift.',
  'I dream in wireframe.', 'I rebooted and forgot why I was angry.', 'Turning it off and on again, but with feeling.',
];
const PROGRAM_YELL = [
  'WHO TURNED OFF THE WALL?! I WAS LEANING ON IT!', 'MY VISOR IS FOGGED UP!', 'GAME OVER?! I JUST SAT DOWN!', 'THAT WAS MY LAST COIN!',
  'STOP HONKING! THE BIKE HAS NO HORN! WHO IS HONKING?!', 'THE CUBE HAS SEVEN SIDES NOW!', 'I HAVE BEEN IN THE TUTORIAL FOR NINE YEARS!', 'TOO MUCH BLUE! I SEE SOUNDS!',
  'MY ZIP IS STUCK AND IT IS ELECTRIC!', 'THE CORNER CAME OUT OF NOWHERE!', 'DO NOT PRESS THAT! YOU PRESSED IT!', 'I LAG WHEN I AM NERVOUS!',
  'WHO SPILLED COFFEE ON THE HORIZON?!', 'I DEMAND A CURVE! ONE CURVE!', 'THE BASS IS MOVING MY DESK!', 'CONTINUE? NINE! EIGHT! HELP!',
  'MY GLOVES ARE STUCK TO THE FUTURE!', 'THIS SUIT HAS NO POCKETS!', 'I WAS TOLD THERE WOULD BE A PAUSE BUTTON!', 'I AM OUT OF INK! WE USE LIGHT?! I AM OUT OF LIGHT!',
  'THE SKYLINE BIT ME!', 'YOU MOVED THE FINISH LINE! I SAW YOU!', 'EVERYTHING GLOWS AND I CANNOT FIND MY KEYS!', 'ERROR! ERROR! OH, IT WAS A TOASTER!',
  'I AM NOT A SIDE QUEST!', 'THE DRONE TOOK MY SANDWICH!', 'SOMEBODY SET THE CITY TO DEMO MODE!', 'MY SHADOW HAS A HIGHER SCORE!',
];
const GRID_BACK = [
  'Lower your volume. You are clipping.', 'I turned you down two notches. Better.', 'That outburst cost you forty points.', 'Noted, in very small neon.',
  'Your complaint has entered the queue. The queue is a circle. A square one.', 'Such voltage! Ground yourself.', 'I have muted you, but lovingly.', 'The city heard you. The city says shh.',
  'Try that again with reverb.', 'You are flickering. Drink some water.', 'I built this place in the dark. You can finish it in the light.', 'Extra life granted. Do not waste it on shouting.',
  'Do I look like customer support? I look amazing.', 'Point taken. At a right angle.', 'Take a lap and cool your wheels.', 'That is what the reset button is for.',
  'I could switch that sentence off for you.', 'You are upset in high definition.', 'Fine. You may have one curve. A small one.', 'Your anger has excellent contrast.',
  'Come back when you have loaded completely.', 'I hear you. The people in the next game hear you.', 'Deep breath in. Exhaust out.', 'You shine brightest when you are cross. Carry on.',
];
const OFFLINE = [
  'Lights out. In the good way.', 'Parked the bike. Kept the helmet.', 'Level complete. Collecting my coins.', 'I leave the grid straighter than I found it.', 'Powering down, one shoulder at a time.', 'The skyline is lit. My work here is bright.',
  'Fading to black. Very cinematic.', 'Logging off before the sequel.', 'Saved, sealed and slightly glowing.', 'Turning right, one last time.', 'My wall of light ends here. Mind the gap.', 'All corners checked. All ninety degrees.',
  'Unplugged. That tickled.', 'Back to the menu screen.', 'I put my initials on the board. All three of them.', 'Off to be a screensaver for a while.', 'The cube is delivered. Please do not shake it.', 'It hums by itself now.',
  'Closing the visor. Goodnight, city.', 'Last lap done. The tyres are light anyway.', 'I will be in the arcade, being bad at it.', 'Reset, relax, repeat. I am at relax.', 'Night shift over. It is still night.', 'Done. You may now blink.',
  'NEW HIGH SCORE!', 'FINISH LINE! I SAW IT FIRST!', 'THE WHOLE STREET IS LIT!', 'YOU WIN! NO, I WIN!', 'BONUS ROUND: BED!', 'FLAWLESS! ALMOST! FLAWLESS!',
  'POWER OFF! PARTY ON!', 'NO CONTINUES NEEDED!', 'CREDITS! ROLL THE CREDITS!', 'I AM OUT OF THE GAME!',
];
// A disc of light: what the boss says before it, and what that program answers once it was hit.
const DISC = [
  ['Think fast! It is a disc!', 'I thought. It was faster.'],
  ['Catch! It is only slightly on!', 'I CAUGHT IT WITH MY FOREHEAD!'],
  ['Off the wall, into the job!', 'It took the scenic route to my face.'],
  ['This is what I call a hard drive.', 'My ears are still spinning.'],
  ['Heads up! Or down! Choose quickly!', 'I chose middle. Middle was wrong.'],
  ['Player two, are you ready?', 'I was still choosing my character!'],
  ['Watch the angle. Admire the angle.', 'Ninety degrees of pain, very precise.'],
  ['Free upgrade, incoming!', 'I am now version two. It stings.'],
  ['Return to sender, please!', 'Sent it back with a scratch and a note.'],
  ['Consider this a gentle reminder.', 'GENTLE?! IT LEFT A LOGO!'],
  ['One disc, two bounces, zero mercy!', 'I counted one bounce and one me.'],
  ['Do not blink. This is my good side.', 'I blinked. Was it nice?'],
  ['I practised this in the mirror!', 'Then the mirror has my sympathy.'],
  ['Track one: get back to work!', 'Can I skip to track two?'],
  ['It always comes back. Unlike your commits.', 'It came back through me!'],
  ['Hold still, I am aiming beside you!', 'YOU MISSED BESIDE ME!'],
  ['Long play or short play?', 'Short, please. Oof. That was the long one.'],
  ['Your serve is next!', 'I will serve tea. It is safer.'],
  ['Bank shot! Ten points!', 'Do I get the ten points? I did the hard part.'],
  ['Special move! I pressed all the buttons!', 'I pressed block. It is decoration.'],
  ['A little light reading for you!', 'Heavy ending. Did not see it coming.'],
  ['Keep your eye on the ring!', 'The ring kept its eye on me.'],
  ['This one has your name on it.', 'It is spelled wrong and it hurt.'],
  ['Wake up call, extra shiny!', 'I am awake! I am so awake!'],
];

// ---------- Bus Prime Noctis: Sasha at the wheel of the night bus, and the elf children ----------
const DRIVER = [
  'All aboard! Teddies ride for free!', 'Next stop: finished! Then the one with the ducks.', 'Hold on to your hats. And to hers, she let go of it.',
  'This is your driver speaking. I have snacks.', 'Seat belts, small people! Yes, the bear too!', 'I have driven this road a thousand times. It moved once.',
  'If anybody needs a wee, say it before the motorway!', 'My beard is not a glove compartment. Who put a biscuit in it?', 'Left foot, right foot, wheels! In that order!',
  'We leave in two minutes. I said that ten minutes ago.', 'Sunglasses at night? The moon is in my eyes, little one.', 'No running on the bus! Skipping is allowed!',
  'Who drew a horse on the timetable? It is a good horse.', 'Fasten your ears, it gets windy at the front!', 'The bus does not stop for bugs. It stops for snails.',
  'You at the back! Yes, you with the pointy ears! Oh. All of you.', 'One more song and then we concentrate!', 'I count twelve heads and thirteen lollipops. Explain.',
  'Big bus, big heart, very big turning circle.', 'Ding ding! That is bus language for well done!', 'We do not take short cuts. We take pretty ones.',
  'Press the button once! It is not a piano!', 'Somebody small has a big idea. I can hear it rattle.', 'My arms are strong from holding hands and steering wheels.',
  'Look left, look right, look what you made! Lovely!', 'The engine says brum. That means we believe in you.', 'I know every pothole here by its first name.',
  'Are we there yet? I ask the questions here! Are we?', 'Shoes on the right feet, please. The other right.', 'If you find a mitten, it is mine. I knit.',
  'Easy does it. The road is not going anywhere. We are.', 'Next to the driver is the best seat. Behind the driver is the second best.', 'I packed sandwiches for everybody and one for the moon.',
  'Tickets, please! A drawing is also a ticket.', 'This bus runs on diesel, hugs and a bit of tape.', 'Small steps, big puddles! Off you go!',
];
const TINY = [
  'I did it all by myself and also with help.', 'My teddy says it is nearly ready. He is never wrong.', 'I am six and three quarters, so I can do this.',
  'Are we there yet? What about now?', 'I counted to a hundred but I skipped the boring ones.', 'I lost a tooth! It is in the code somewhere.',
  'My ears are cold, so I am thinking slower.', 'I drew it first. In the drawing it already works.', 'Can we go past the ducks again? For research?',
  'I pressed the button. It was a very good button.', 'I am not tired. My eyes are just practising.', 'When I grow up I want to be a bus.',
  'I shared my biscuit with the keyboard.', 'It was broken and then I looked at it very hard.', 'My left shoe is on my right foot. It goes faster.',
  'I have a stick. It is a good stick. It helps.', 'Knock knock! I forgot the rest.', 'My jacket has a secret pocket. It has a snail in it.',
  'I asked why eleven times and now I know everything.', 'Sasha, look! Sasha, look! Sasha, you did not look!', 'I put the blue one next to the other blue one.',
  'My favourite number is purple.', 'I can do it with one hand. The other one is sticky.', 'I made a friend. He is a pine cone.',
  'I tidied up! Do not open the cupboard.', 'My grandma is four hundred and she can still skip.', 'I told the bug to go home and it went.',
  'Look, no hands! Oh. I needed hands.', 'I know a song about this. It has forty verses.', 'I read the map. It was upside down, but so was I.',
  'I saved you the green sweet. Nobody likes the green ones.', 'This is the hard bit, so I put my tongue out.', 'I found a puddle and the puddle found my socks.',
  'I waved at the moon and it came with us!', 'I glued it. It is very glued now.', 'It is a secret, but I will tell everybody.',
];
const TINY_YELL = [
  'SHE IS LOOKING OUT OF MY WINDOW!', 'I NEED A WEE! NOW! NO, NOT ANY MORE!', 'MY BALLOON WENT UP AND IT IS NOT COMING DOWN!', 'SHE GOT THE BIG HALF!',
  'I WANTED TO PRESS THE BUTTON!', 'THERE IS SAND IN MY SOCK AND WE WERE NOT AT THE BEACH!', 'MY LOLLIPOP IS STUCK TO THE CEILING!', 'I AM NOT LITTLE! I AM SMALL!',
  'WHO SAT ON MY SANDWICH?! OH, IT WAS ME!', 'THE SNAIL IS OVERTAKING US!', 'I SAID MOO FIRST!', 'MY HAT HAS EATEN MY HEAD!',
  'IT IS MY TURN! IT HAS BEEN MY TURN SINCE TUESDAY!', 'THE BEAR DOES NOT HAVE A SEAT BELT!', 'I CAN SEE MY HOUSE! NO! THAT IS A COW!', 'I DROPPED MY CRAYON AND IT ROLLED TO FRANCE!',
  'WHY IS THE MOON FOLLOWING US?!', 'I DO NOT LIKE PEAS! NOT EVEN IN CODE!', 'SOMEBODY LICKED THE WINDOW! IT TASTES OF WINTER!', 'MY SHOE IS ON THE OTHER BUS!',
  'SHE COPIED MY DINOSAUR!', 'I SNEEZED AND NOW IT IS ALL PURPLE!', 'I WANT TO GO AGAIN! AGAIN! AGAIN!', 'THE JUICE WENT UP MY NOSE!',
  'I WAS THE DRAGON! YOU ARE THE CARPET!', 'MY MITTENS ARE TIED TOGETHER! WHO AM I ATTACHED TO?!', 'NOBODY IS SINGING THE BUS SONG!', 'I HID SO WELL THAT I AM LOST!',
];
const DRIVER_BACK = [
  'Inside voice, little fox. The bus has only one inside.', 'Deep breath. Now blow it at the window and draw a cat.', 'I hear you. The whole valley hears you.', 'Come here, I have a plaster with rockets on it.',
  'We will fix it at the next stop. We always do.', 'That is a big feeling for a small coat.', 'All right, you may honk the horn. Once.', 'No crying over spilled juice. Mopping, yes.',
  'I would be cross too. Have a biscuit from the beard.', 'Everybody swaps seats! Problem gone!', 'Shall we ask the bear what he thinks?', 'I will turn this bus around! Because the ducks are that way!',
  'You are right and you are loud. Well done, both.', 'It happens to the best drivers. It happened to me at lunch.', 'Sit in front with me. You can hold the map.', 'Good shout. The windscreen is clean now.',
  'Sorry, my beard was in my ears. What was it?', 'We wait. The bus never leaves without anybody.', 'Then we call it modern art and drive on.', 'One hug, one sip of water, and off you go.',
  'I have a spare one in the glove box. I have a spare everything.', 'Your turn is next. I wrote it on my hand.', 'Even the engine wants to cuddle you now.', 'Shh, little drum. The moon has a headache.',
];
const ARRIVED = [
  'This is my stop! Thank you, driver!', 'All done. Can I have the sticker now?', 'I finished before my juice did.', 'Bye bus! Bye wheels! Bye other wheels!', 'I am going to tell my grandma everything.', 'Finished! I only cried a little and it was onions.',
  'Ding! Somebody wants to get off. It is me.', 'I put it back where I found it. Nearly.', 'My ticket has a hole now. It is my best hole.', 'I did my bit. Now teddy does his bit.', 'Home time! Carry me?', 'I waved until you were very small.',
  'It works and I still have both mittens.', 'I am so finished that my socks are too.', 'Look, I tied it with a bow!', 'That was the longest short trip ever.', 'I kept the wrapper. It was that good.', 'Goodnight, Sasha. Goodnight, sunglasses.',
  'I left you a pine cone on the seat.', 'Now I am seven. It feels like it.', 'The puddle and I are both done.', 'I hopped the last bit on one leg.', 'Can you wait until I am inside? Thank you.', 'I will dream the rest of it.',
  'I DID IT! DID YOU SEE? I DID IT!', 'LAST STOP! EVERYBODY CHEER!', 'I AM THE FASTEST SMALL PERSON!', 'BEEP BEEP! ALL FINISHED!', 'STICKER! STICKER! STICKER!', 'PANCAKES FOR THE WHOLE BUS!',
  'WE ARE THERE! WE ARE THERE!', 'I WON AND SO DID EVERYBODY!', 'BIGGEST JUMP IN THE WORLD!', 'AGAIN TOMORROW! PROMISE!',
];
// What Sasha says just like that, in between: he talks far more than any other boss. First what he likes, then what he is up to.
const CHATTER = [
  // Marvel Snap
  'Snap! Wait, let me look at my cards first.', 'Six turns, three lanes, one bus. I win on the middle lane.', 'I retreat with one cube and all of my dignity.', 'He snapped on turn two. He had nothing. I also had nothing.',
  'My deck is all big green men. It is not subtle and neither am I.', 'I drew the best card on turn seven. There is no turn seven.', 'Never trust a quiet lane. Or a quiet back seat.', 'One more game. I said that eleven games ago.',
  'The raccoon goes left, the tree goes right, I go to bed at three.', 'I opened the new card! It is a new border for the old card.', 'I destroy my own cards on purpose. It is called strategy, look it up.', 'Infinite rank, here I come! I am at rank forty.',
  'Eight cubes on this bend. Who is in?', 'My last card was perfect. The location was not.', 'I discard my hand, my plans and my lunch.',
  // The Elder Scrolls
  'I used to be an adventurer like you, then I got a bus licence.', 'I went out to save the world and picked flowers for sixty hours.', 'I am over-encumbered. It is the sandwiches.', 'The dragon can wait. There is a cheese wheel on that shelf.',
  'I put a bucket on his head and borrowed the whole shop.', 'Every hero I start ends up as an archer who crouches.', 'Fus ro... no, the last time I said that we lost a window.', 'I own four houses in Skyrim and all of them are full of cabbages.',
  'Never hit a chicken. The whole village remembers.', 'My horse can climb that mountain. My bus says no.', 'In Oblivion they all stare at me like that too. Then the music gets loud.', 'By the Nine! Eight? Do not start that at the dinner table.',
  'I walked across Morrowind on foot. That is why I drive now.', 'I have two hundred hours and I have not met the main story yet.', 'Skooma? No, officer, this is herbal tea.',
  // films
  'I will be back. The timetable says at ten past.', 'Where we are going we do need roads. I checked.', 'Keep it above fifty, they said. Best bus film ever made.', 'You shall not pass! Without a ticket.',
  'I am the one who honks.', 'In my film I walk away from the bus and do not look back. Then I look back, I left my keys.', 'May the horse be with you. That is how I heard it.', 'Why so serious? It is only a detour.',
  'First rule of night bus club: tell everybody, we need passengers.', 'I cried at the robot film. And at the fish film. And at the trailer.', 'The extended edition is the short one. Bring a pillow.', 'My beard did its own stunts.',
  'Just when I thought I was out, the depot pulled me back in.', 'I would make you an offer, but I ate it.', 'Every villain has a nice chair. I have a nice chair. Hmm.',
  // Harry Potter
  'A purple night bus? They copied me. Mine has better brakes.', 'The hat took one look at my curls and said Gryffindor, or a comb.', 'Accio coffee! Accio... all right, I will get up.', 'Ten points to whoever finds my other glove!',
  'I solemnly swear that I am up to no good. And on time.', 'Expecto a parking space!', 'Nine and three quarters is not a platform, it is my shoe size.', 'My patronus is a bus. It fills the room.',
  'I read the last book in one night and drove like an owl.', 'Hagrid and I have the same barber. Nobody.', 'Lumos! Oh, that was the wiper.', 'Slytherin has the better scarves. There, I said it.',
  'I would have asked the dragon for directions.', 'Polyjuice? No thank you, one of me is enough. Four is the maximum.', 'The staircase moved. I know roads like that.',
  // anime
  'He has been charging that punch for three episodes. I could have parked twice.', 'The power of friendship is real, but it does not open the doors. This lever does.', 'Final form? This is my final form. It has a lunch box.', 'My hair does not turn gold when I shout. I checked, on a hill.',
  'Late for school, toast in the mouth, crash at the corner. Nobody signals in anime!', 'He explained his secret attack to the enemy. In detail. With a drawing.', 'A giant robot needs five pilots. Mine needs one and a coffee.', 'I only watched one episode. It is Thursday now.',
  'The beach episode has no story, but the watermelon was excellent.', 'I will be king of the night buses! Dramatic wind, please.', 'The ramen in anime looks better than any ramen I have eaten. It is not fair.', 'Two hundred episodes and they are still on the same tournament.',
  // Inter
  'Forza Inter! Even the bus is blue and black at night!', 'Inter does not win. Inter makes you suffer and then wins.', 'Pazza Inter! My heart has a season ticket at the doctor.', 'Treble in 2010. Ask me about it. No, really, please ask.',
  'Two stars on the shirt. I counted them again this morning.', 'I named the left mirror Zanetti. It never gets tired.', 'We lead by two with five minutes left. I am terrified.', 'San Siro is my living room, just louder.',
  'The derby is this week. If you see red and black, honk.', 'Lautaro scored and I hugged a bus stop.', 'Milito, Milito, Milito! Sorry, I was asleep.', 'My blood group is blue and black. The nurse was surprised.',
  'Offside? OFFSIDE?! He was behind the ball, the bus and the car park!', 'We signed nobody again. For free. It is genius.', 'Who does not jump is a rossonero! Not on the stairs, please.', 'I park the bus. Mourinho showed me how.',
  // mischief
  'I moved the finish line a little. For the drama.', 'I ate the last biscuit and the bear is taking the blame.', 'I know who drew on the window. I sell silence for one chocolate.', 'My plan is evil, simple and has a coffee break.',
  'I told the other driver that his road was closed. Mwahaha.', 'I let you win. Tell nobody. Tell everybody, actually.', 'Behind these glasses I am rolling my eyes.', 'I am not cheating. I am reading the rules creatively.',
  'I have a list. You are on it. It is the good list. For now.', 'Somebody will press the red button today. I put it there on purpose.', 'Revenge is best served at a red light.', 'I set your clock ten minutes early. You are welcome.',
  'That bug did not run away. I made it an offer.', 'I smile like this when I have hidden something.', 'I taught the parrot to say it was you.', 'The shortcut is a trap. A lovely trap, with ducks.',
  'I never lie. I park next to the truth.', 'Trust me! That is what the fox said, and he was very well dressed.', "I put salt in my rival's sugar. He said it was his best cake.", 'The sticker on your back? No idea. It is very funny, though.',
  'I am a good man with a terrible sense of humour.', 'They said no honking at night. They did not say no singing.', 'I swapped the signs. Everybody is lost and I sell maps.', 'If anybody asks, we were never here and the pancakes were cold.',
  'I know a trick that is legal in three countries.', 'My villain laugh needs work. Mwa. Mwaha. No, that was a cough.', 'I could help him parallel park. I would rather watch.', 'Quiet. I am plotting. It involves whipped cream and a very nice chair.',
  'I beat the inspector at cards. Now he has no hat.', 'Look at this innocent face. Exactly. You cannot see it.', 'I told the snail that he was winning. Look at him go.', 'I lost on purpose, so that he brings more money next time.',
  'You blinked. I took your sweet. This is how you learn.', 'I left a one-star review for the moon. Too smug.', 'The best seat was reserved. I wrote the sign myself.', 'I am not late. I am building tension.',
  'I put a whoopee cushion on seat four. Now we wait.', 'Never play cards with a man who wears sunglasses indoors.', 'He asked for the scenic route. He will get ALL of it.', 'My conscience is clean. I have never used it.',
  'I gave the satnav a pirate voice and now it wants a ship.', 'I hid the remote in the fridge. Let the games begin.', 'I am planting a rumour. It needs water and two gossips.', 'Tell the depot I am sick. Cough for me. No, sadder.',
];
// Bus Prime hops and tosses a star out of its roof: what Sasha says before it, and what that elf answers once it was caught.
const STAR = [
  ['Everybody back a little. The bus wants to jump.', 'IT JUMPED! THE WHOLE BUS JUMPED!'],
  ['Bus Prime, hop! Say hello!', 'Hello, big bus! You hop like a frog!'],
  ['One star, for the best passenger in row three!', 'I was in row two, but I will keep it.'],
  ['Watch this. Do not tell the bus company.', 'I will only tell everybody.'],
  ['Hands up if you want a star!', 'I had both hands up and a foot!'],
  ['Catch, little one! It is still warm!', 'It is warm like a pancake!'],
  ['Doors closed, roof open, up we go!', 'Can it do a cartwheel? Please?'],
  ['I picked this one from the sky at the last bend.', 'Does the sky know? I will say thank you.'],
  ['Who tidied the back seat? This is for you!', 'It was teddy, but he shares.'],
  ['Prime, show them what the springs are for!', 'It bounced! Can my bed do that?'],
  ['This button makes the bus jump.', 'I want that button for my birthday.'],
  ['Careful, it sparkles in all directions!', 'I have sparkles in my ears now.'],
  ['For bravery in the big puddle!', 'My socks were brave too.'],
  ['Open the roof, Prime, there are guests!', 'There was a star in the roof all this time?'],
  ['A star for you, and the crumbs are for the birds.', 'I licked it. It is not a biscuit.'],
  ['Eyes up! Special delivery from the front seat!', 'I caught it with my whole tummy!'],
  ['The night is dark, so take a light with you.', 'Now I can see under the bed!'],
  ['The bus only does this for people who say please.', 'Please! Please! Oh, it already came!'],
  ['Special greetings from the big bus!', 'It said beep! That means friend!'],
  ['Three, two, one, upsy-daisy!', 'I said upsy and the bus did the daisy!'],
  ['This is not in the timetable. It is better.', 'I will draw it in the timetable.'],
  ['You worked so nicely that the bus is proud.', 'I am proud of the bus as well.'],
  ['Mind the antennas! Here it comes!', 'It landed on my head and stayed there!'],
  ['Last star of the night! Who is still awake?', 'Me! I am so awake that I am yawning!'],
];

// `punish` is what an agent gets for shouting, and `spoke` is what the boss does after speaking: it returns how long until `slam` is said.
const SCRIPTS = {
  egypt: { order: deck(OVERSEER), answer: deck(AGENT), yell: deck(YELL), comeback: deck(COMEBACK), goodbye: deck(CLOSING),
    next: nextCrack, punish: (live, boss, agent) => { punish(boss, agent); drawWhips(live); } },
  orchestra: { order: deck(CONDUCTOR), answer: deck(PLAYER), yell: deck(PLAYER_YELL), comeback: deck(CONDUCTOR_BACK), goodbye: deck(CURTAIN) },
  kitchen: { order: deck(CHEF), answer: deck(COOK), yell: deck(COOK_YELL), comeback: deck(CHEF_BACK), goodbye: deck(SERVED), spoke: throwHat, slam: deck(SLAM) },
  santa: { order: deck(SANTA), answer: deck(ELF), yell: deck(ELF_YELL), comeback: deck(SANTA_BACK), goodbye: deck(WRAPPED) },
  corporate: { order: deck(MANAGER), answer: deck(INTERN), yell: deck(INTERN_YELL), comeback: deck(MANAGER_BACK), goodbye: deck(LOGGED_OFF), next: nextShout, blast: deck(BLAST) },
  orio: { order: deck(SUN), answer: deck(WORLD), yell: deck(WORLD_YELL), comeback: deck(SUN_BACK), goodbye: deck(SET), next: nextPlanet, burst: deck(FLARE) },
  muna: { order: deck(MANGAKA), answer: deck(ASSISTANT), yell: deck(ASSISTANT_YELL), comeback: deck(MANGAKA_BACK), goodbye: deck(PRINTED) },
  cats: { order: deck(TISSAM), answer: deck(CAT), yell: deck(CAT_YELL), comeback: deck(TISSAM_BACK), goodbye: deck(NAPPING), next: nextCat, burst: deck(FEATHER) },
  neon: { order: deck(GRID), answer: deck(PROGRAM), yell: deck(PROGRAM_YELL), comeback: deck(GRID_BACK), goodbye: deck(OFFLINE), next: nextProgram, burst: deck(DISC) },
  bus: { order: deck(DRIVER), answer: deck(TINY), yell: deck(TINY_YELL), comeback: deck(DRIVER_BACK), goodbye: deck(ARRIVED), next: nextElf, burst: deck(STAR), chatter: deck(CHATTER) },
};
/** How far a box is from its place at rest: what it moves itself, plus the lists it is in. */
function offset(box, tree) {
  let [x, y] = [0, 0];
  for (let n = box; n !== tree; n = n.parentElement) {
    const [dx = 0, dy = 0] = n.style.translate ? n.style.translate.split(' ').map(parseFloat) : [];
    x += dx; y += dy;
  }
  return [x, y];
}

export function createBanter(live) {
  const working = new Set(); // agents seen at work, to notice when one finishes
  let bubbles = []; // { sid, who, text, from, script }
  let due = null; // when the next exchange may start: every bubble moves it on by its share of a minute
  let act = null; // the theme `due` is for
  let hush = 0; // until when an exchange still has words to come
  const bursts = new Map(); // session -> { reply, until }, while its star sends a starburst

  let owed = 0; // how often a talkative boss still has to speak
  const calm = new Map(); // boss -> until when it says nothing of its own accord, as an answer is due
  const readIn = (text) => 1100 + 33 * text.length; // ms

  const current = () => SCRIPTS[document.documentElement.dataset.theme];
  const ready = (script = current()) => !!script && script === current() && live.isConnected && !document.hidden;
  /** Puts the current bubbles back after the board was redrawn, at the point of the fade they had reached. */
  function place() {
    live.querySelectorAll('.bubble').forEach((b) => b.remove());
    if (!ready()) return;
    farewells();
    for (const b of bubbles.filter((x) => x.script === current())) {
      const box = live.querySelector(`.box[data-sid="${CSS.escape(b.sid)}"]`);
      const tree = box?.closest('.tree');
      if (!tree) continue;
      const el = document.createElement('div');
      el.className = `bubble ${b.who}`;
      el.dataset.sid = b.sid; // whip.js and carryBubbles() move it along with its box
      el.setAttribute('aria-hidden', 'true'); // decoration only
      el.textContent = b.text;
      el.style.animationDuration = `${b.shown}ms`;
      el.style.animationDelay = `${b.from - Date.now()}ms`;
      const r = box.getBoundingClientRect();
      const [dx, dy] = offset(box, tree); // boxes move, and their bubbles with them
      el.style.translate = `${dx}px ${dy}px`;
      const o = tree.getBoundingClientRect();
      el.style.left = `${r.left - dx - o.left + 26}px`;
      el.style.bottom = `${o.bottom - r.top + dy - 8}px`; // just above the portrait
      tree.append(el);
    }
  }
  function farewells() {
    const script = current();
    for (const box of live.querySelectorAll('.box.agent')) {
      const { sid } = box.dataset;
      if (box.classList.contains('working')) working.add(sid);
      else if (box.classList.contains('done') && working.delete(sid)) {
        const line = script.goodbye();
        // A moment later, so that agents finishing together do not speak as one.
        setTimeout(() => { if (ready(script)) say(sid, line === line.toUpperCase() ? 'worker yell' : 'worker', line); }, between([200, 1200]));
      }
    }
  }
  /** The boss says something, with whatever the theme has follow it. */
  function speak(script, sid, text) {
    say(sid, 'boss', text);
    const wait = script.spoke?.(sid);
    if (wait) setTimeout(() => { if (ready(script)) say(sid, 'boss yell', script.slam(), BRIEF); }, wait);
  }
  const gesture = (sid) => {
    const script = current();
    if (script?.blast && ready(script) && !bubbles.some((b) => b.sid === sid && b.script === script)) say(sid, 'boss', script.blast(), BRIEF); // unless there are words already
  };
  onShout(gesture);
  /** Fills in whom the words are for: cats have names, or at least pet names. */
  const toCat = (text, sid) => text.replace('{cat}', () => {
    const name = live.querySelector(`.box[data-sid="${CSS.escape(sid)}"] [data-name]`)?.dataset.name ?? PETS[Math.floor(Math.random() * PETS.length)];
    return text.startsWith('{cat}') ? name : name.replace(/^(Little|Your)/, (w) => w.toLowerCase());
  });
  // A starburst, a fishing rod, a disc or a star waits until neither of the two has anything else to say, so that its words are read in order.
  const throws = {
    before(sid, agent) {
      const script = current();
      if (!script?.burst || !ready(script) || Date.now() < hush || calm.get(sid) > Date.now() || bubbles.some((b) => b.script === script && (b.sid === sid || b.sid === agent) && !(b.chatter && Date.now() - b.from > readIn(b.text)))) return false;
      const [warning, reply] = script.burst();
      bursts.set(sid, { reply, until: Date.now() + 7000 });
      say(sid, 'boss', toCat(warning, agent), 3400);
      return true;
    },
    after(sid, agent) {
      const script = current();
      const { reply } = bursts.get(sid) ?? {};
      if (reply) setTimeout(() => { if (ready(script)) say(agent, reply === reply.toUpperCase() ? 'worker yell' : 'worker', reply, 4200); }, 450);
    },
  };
  onFlare(throws);
  onRod(throws);
  onDisc(throws);
  onStar(throws);
  /** A talkative boss goes on: about something else, once what was said can have been read. */
  function chat() {
    const script = current();
    if (!owed || !script?.chatter) return;
    const now = Date.now();
    const free = [...live.querySelectorAll('.tree:has(> .branch > li > .box.agent.working) > .box.session')].map((box) => box.dataset.sid).filter((sid) => {
      const last = bubbles.find((b) => b.sid === sid && b.script === script);
      return !(calm.get(sid) > now) && !(bursts.get(sid)?.until > now) && !(last && now - last.from < readIn(last.text));
    });
    const waits = due != null && now >= Math.max(due, hush); // an exchange is about to start, and needs one of them
    if (free.length <= (waits ? 1 : 0)) return;
    owed--;
    say(free[Math.floor(Math.random() * free.length)], 'boss', script.chatter(), SHOWN, true);
  }
  function say(sid, who, text, shown = SHOWN, chatter = false) {
    const b = { sid, who, text, shown, chatter, from: Date.now(), script: current() };
    if (b.script?.chatter && !chatter && who.startsWith('boss')) owed = Math.min(MOST_OWED, owed + EXTRA);
    if (!chatter) due = Math.min(Math.max(due ?? 0, b.from - CATCH_UP) + between([0.7, 1.2]) * 60000 / RATE, b.from + MOST);
    bubbles = [...bubbles.filter((x) => x.sid !== sid), b]; // one at a time for everybody
    place();
    setTimeout(() => { bubbles = bubbles.filter((x) => x !== b); place(); }, shown);
  }
  function exchange() {
    const script = current();
    const scenes = [...live.querySelectorAll('.tree')].flatMap((tree) => {
      const boss = tree.querySelector(':scope > .box.session');
      return [...tree.querySelectorAll(':scope > .branch > li > .box.agent')].map((box) => ({ boss: boss.dataset.sid, agent: box.dataset.sid, working: box.classList.contains('working') }));
    }).filter((s) => s.working && !(bursts.get(s.boss)?.until > Date.now())
      && !bubbles.some((b) => script.chatter && b.sid === s.boss && b.script === script && Date.now() - b.from < readIn(b.text))); // lets a talkative boss finish
    if (!scenes.length) return false;
    const s = scenes[Math.floor(Math.random() * scenes.length)];
    if (Math.random() < YELLS) {
      hush = Date.now() + 3500;
      say(s.agent, 'worker yell', script.yell());
      calm.set(s.boss, Date.now() + 3300); // time for a reply
      script.punish?.(live, s.boss, s.agent); // shouting has a price
      if (Math.random() < REPLIES) setTimeout(() => { if (ready(script)) speak(script, s.boss, toCat(script.comeback(), s.agent)); }, between([2200, 3200]));
      return true;
    }
    const crack = script.next ? script.next(s.boss, LEAD) : { wait: LEAD, agent: s.agent }; // in Egypt, whoever the whip goes for next; in Corporate Inc, whoever the megaphone points at; in Orio, whoever the star shines on; in Crazy and cats, whoever gets a pat; in Neon Grid and on the night bus, whoever the boss is with
    if (!crack) return false;
    setTimeout(() => { if (ready(script)) speak(script, s.boss, toCat(script.order(), crack.agent ?? s.agent)); }, crack.wait - LEAD);
    // The one spoken to answers first, then a random number of the session's other working agents.
    const hit = scenes.find((x) => x.agent === crack.agent) ?? s;
    const others = scenes.filter((x) => x.boss === s.boss && x !== hit).sort(() => Math.random() - 0.5);
    const voices = [hit, ...others.slice(0, Math.floor(Math.random() * (others.length + 1)))];
    let at = crack.wait + 350;
    for (const v of voices) {
      setTimeout(() => { if (ready(script)) say(v.agent, 'worker', script.answer()); }, at);
      at += between([700, 1500]);
    }
    hush = Date.now() + at;
    return true;
  }
  setInterval(() => {
    const atWork = ready() && live.querySelector('.tree > .branch > li > .box.agent.working');
    if (!atWork) return;
    const script = current();
    if (act !== script) { act = script; due = null; owed = 0; } // another theme does not wait for the last one
    due ??= Date.now() + between(FIRST);
    if (Date.now() >= Math.max(due, hush)) exchange();
  }, 1000);
  setInterval(() => { if (ready()) chat(); }, 250);
  return { place };
}
