const fs = require('fs');

console.log('1 - start');         // sync, runs immediately on the call stack

fs.readFile(__filename, () => {   // async: libuv handles this, callback queued later
  console.log('3 - file read done');
});

console.log('2 - end of sync code'); // sync, runs before the callback ever fires

// --- Experiment: even 0ms timeout is async ---
console.log('A');
setTimeout(() => console.log('B'), 0); // 0ms delay — will B print before C?
console.log('C');
