const fs = require('fs');

// Before running: write your predicted output order as a comment

setTimeout(() => console.log('setTimeout'),  0);  // timers phase
setImmediate(() => console.log('setImmediate'));   // check phase

fs.readFile(__filename, () => {
  // Inside an I/O callback: setImmediate always fires before setTimeout here
  setTimeout(() => console.log('setTimeout inside I/O'), 0);
  setImmediate(() => console.log('setImmediate inside I/O'));
});

console.log('sync');
