// A clock in a worker: browsers slow the timers of a page in the background down to one a minute, and the sound would come that late.
onmessage = (e) => setTimeout(() => postMessage(null), e.data);
