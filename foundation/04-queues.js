// Write your predicted output AS COMMENTS before running

console.log('1 sync start');

setTimeout(() => console.log('5 setTimeout'), 0);

Promise.resolve()
  .then(() => console.log('3 promise .then'));

process.nextTick(() => console.log('2 nextTick'));

queueMicrotask(() => console.log('4 queueMicrotask'));

console.log('1 sync end');
