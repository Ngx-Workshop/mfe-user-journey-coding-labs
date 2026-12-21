declare const __webpack_public_path__: string;
const base = typeof __webpack_public_path__ === 'undefined' ? '' : __webpack_public_path__;
export const artwork = (name: string) => 'url("' + base + 'coding-labs/' + name + '.svg")';
