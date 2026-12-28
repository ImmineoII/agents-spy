// Silly small talk on the board of every illustrated theme: now and then the boss encourages a working agent (in Egypt the whip cracks),
// and the agent answers, sometimes with others joining in. One exchange at a time, in bubbles that fade away.
import { drawWhips, nextCrack, punish } from '/whip.js';

const FIRST = [6000, 14000]; // ms until the first exchange once an agent is at work
const PAUSE = [34600, 69200]; // and between exchanges
const SHOWN = 8000;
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
// `punish` is what an agent gets for shouting.
const SCRIPTS = {
  egypt: { order: deck(OVERSEER), answer: deck(AGENT), yell: deck(YELL), comeback: deck(COMEBACK), goodbye: deck(CLOSING),
    next: nextCrack, punish: (live, boss, agent) => { punish(boss, agent); drawWhips(live); } },
  orchestra: { order: deck(CONDUCTOR), answer: deck(PLAYER), yell: deck(PLAYER_YELL), comeback: deck(CONDUCTOR_BACK), goodbye: deck(CURTAIN) },
  kitchen: { order: deck(CHEF), answer: deck(COOK), yell: deck(COOK_YELL), comeback: deck(CHEF_BACK), goodbye: deck(SERVED) },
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
  let due = null;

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
      el.style.animationDuration = `${SHOWN}ms`;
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
  function say(sid, who, text) {
    const b = { sid, who, text, from: Date.now(), script: current() };
    bubbles.push(b);
    place();
    setTimeout(() => { bubbles = bubbles.filter((x) => x !== b); place(); }, SHOWN);
  }
  function exchange() {
    const script = current();
    const scenes = [...live.querySelectorAll('.tree')].flatMap((tree) => {
      const boss = tree.querySelector(':scope > .box.session');
      return [...tree.querySelectorAll(':scope > .branch > li > .box.agent')].map((box) => ({ boss: boss.dataset.sid, agent: box.dataset.sid, working: box.classList.contains('working') }));
    }).filter((s) => s.working);
    if (!scenes.length) return false;
    const s = scenes[Math.floor(Math.random() * scenes.length)];
    if (Math.random() < YELLS) {
      say(s.agent, 'worker yell', script.yell());
      script.punish?.(live, s.boss, s.agent); // shouting has a price
      if (Math.random() < REPLIES) setTimeout(() => { if (ready(script)) say(s.boss, 'boss', script.comeback()); }, between([2200, 3200]));
      return true;
    }
    const crack = script.next ? script.next(s.boss, LEAD) : { wait: LEAD, agent: s.agent }; // in Egypt, whoever the whip goes for next
    if (!crack) return false;
    setTimeout(() => { if (ready(script)) say(s.boss, 'boss', script.order()); }, crack.wait - LEAD);
    // The one spoken to answers first, then a random number of the session's other working agents.
    const hit = scenes.find((x) => x.agent === crack.agent) ?? s;
    const others = scenes.filter((x) => x.boss === s.boss && x !== hit).sort(() => Math.random() - 0.5);
    const voices = [hit, ...others.slice(0, Math.floor(Math.random() * (others.length + 1)))];
    let at = crack.wait + 350;
    for (const v of voices) {
      setTimeout(() => { if (ready(script)) say(v.agent, 'worker', script.answer()); }, at);
      at += between([700, 1500]);
    }
    return true;
  }
  setInterval(() => {
    const atWork = ready() && live.querySelector('.tree > .branch > li > .box.agent.working');
    if (!atWork) return;
    due ??= Date.now() + between(FIRST);
    if (Date.now() < due) return;
    if (exchange()) due = Date.now() + between(PAUSE);
  }, 1000);
  return { place };
}
