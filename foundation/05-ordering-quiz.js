// QUIZ: Predict the full output before running. No peeking.
// Write your answers as comments here before you run it.

// My predicted order:
// 1. A
// 2. H
// 3. G
// 4. D
// 5. F
// 6. E
// 7. B
// 8. C

console.log('A');

setTimeout(() => {
  console.log('B');
  Promise.resolve().then(() => console.log('C'));
}, 0);

Promise.resolve()
  .then(() => {
    console.log('D');
    process.nextTick(() => console.log('E'));
  })
  .then(() => console.log('F'));

process.nextTick(() => console.log('G'));

console.log('H');
