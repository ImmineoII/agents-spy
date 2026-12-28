// Silly small talk on the Egypt board: now and then the overseer encourages a working agent,
// the whip cracks, and the agent answers, sometimes with others joining in. One exchange at a time, in bubbles that fade away.
import { drawWhips, nextCrack, punish } from '/whip.js';

const FIRST = [6000, 14000]; // ms until the first exchange once an agent is at work
const PAUSE = [34600, 69200]; // and between exchanges
const SHOWN = 8000;
const LEAD = 1900; // the overseer speaks this long before the crack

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

const between = ([a, b]) => a + Math.random() * (b - a);
// Goes through all the lines in random order before any comes back.
function deck(lines) {
  let left = [];
  return () => {
    if (!left.length) left = [...lines];
    return left.splice(Math.floor(Math.random() * left.length), 1)[0];
  };
}

// What is said in each theme that has small talk, and what goes with it: `next` tells who the boss turns to next, and when;
// `punish` is what an agent gets for shouting.
const SCRIPTS = {
  egypt: { order: deck(OVERSEER), answer: deck(AGENT), yell: deck(YELL), comeback: deck(COMEBACK), goodbye: deck(CLOSING),
    next: nextCrack, punish: (live, boss, agent) => { punish(boss, agent); drawWhips(live); } },
};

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
      el.dataset.sid = b.sid; // whip.js moves it along with its box
      el.setAttribute('aria-hidden', 'true'); // decoration only
      el.textContent = b.text;
      el.style.animationDuration = `${SHOWN}ms`;
      el.style.animationDelay = `${b.from - Date.now()}ms`;
      const r = box.getBoundingClientRect();
      const [dx = 0, dy = 0] = box.style.translate ? box.style.translate.split(' ').map(parseFloat) : []; // boxes move, and their bubbles with them
      el.style.translate = box.style.translate;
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
      script.punish(live, s.boss, s.agent); // shouting has a price
      if (Math.random() < REPLIES) setTimeout(() => { if (ready(script)) say(s.boss, 'boss', script.comeback()); }, between([2200, 3200]));
      return true;
    }
    const crack = script.next(s.boss, LEAD); // whoever the whip goes for next
    if (!crack) return false;
    setTimeout(() => { if (ready(script)) say(s.boss, 'boss', script.order()); }, crack.wait - LEAD);
    // The one who was hit answers first, then a random number of the session's other working agents.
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
