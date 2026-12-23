function c() {
  console.trace('where am I?'); // prints the full call stack
}
function b() { c(); }
function a() { b(); }
function d() { a(); }

d();
