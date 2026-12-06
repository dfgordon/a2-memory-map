# Apple II Memory Map

TypeScript library providing a database of Apple II special addresses (~80 KB).
Intended for language servers, emulators, debuggers, and educational tools.

```bash
npm install a2-memory-map
```

Dual ESM/CJS build. Works out of the box with Vite, other modern bundlers, and Node.  
Every function is available under both `snake_case` and `camelCase` names.

## Quick examples

### Look up a single address

```ts
import { getOne } from 'a2-memory-map';

const cout = getOne(0xfded);
// {
//   brief: 'Print character in A',
//   desc: 'Invoke output routine whose address is in (54). Usually prints character in A.',
//   label: 'COUT',
//   type: 'ROM routine'
// }
```

Addresses outside the range -32767…65535 are automatically masked to 16 bits.

### Get every entry

```ts
import { getAll } from 'a2-memory-map';

const map = getAll();          // Map<string, AddressInfo>
console.log(map.size);         // ~2000+
console.log(map.get('0xfded'));
```

### Handle multi-context records

Some entries use `|` to separate information by context (e.g. `"Applesoft | Integer BASIC"`).

```ts
import { getOneAndSplit } from 'a2-memory-map';

const entries = getOneAndSplit(0x00dc);
// entries[0] contains the data for ERRPOS (Applesoft)
// entries[1] contains the data for CURLIN (Integer)
```

You can ignore this helper and parse the `|` expressions yourself if you prefer.

### Vendor docstrings

We can provide historical docstrings for some addresses.

```ts
import { getVendorDocstring, getVendorName } from 'a2-memory-map';

const label = getOne(0xd683).label;
// 'STKINI'
const vendor = getVendorName(0xd683);
// 'Microsoft'
const doc = getVendorDocstring(0xd683);
// historical multi-line docstring for STKINI
```

## AddressInfo shape

```ts
interface AddressInfo {
  brief?: string;    // short text suitable for a selection list
  ctx?: string;      // limiting context (hardware, language, etc.)
  desc: string;      // longer description (hover text)
  label?: string;    // suggested assembler label
  note?: string;     // additional notes
  subctx?: string;   // finer-grained context
  type: string;      // e.g. "ROM routine", "soft switch", "word"
}
```
Some fields are guarded by a schema:

* `ctx` can be a logic expression involving any of the following strings:
  - Applesoft, Monitor, Integer BASIC, DOS 3.3, ProDOS
  - regular expression: `Enhanced Apple //e or higher( needed for \\[[0-9]\\])?`
* `subctx` can be a logic expression involving any of the following strings:
  - io, FP, string, parsing, hi-res, variables
* `type` can be a logic expression involving any of the following strings:
  - byte value, word, vector, float32, float, unpacked float, ZP routine, DOS routine, ROM routine, soft switch

## All exports

| snake_case              | camelCase            | description                          |
|-------------------------|----------------------|--------------------------------------|
| `get_all()`             | `getAll()`           | whole map as `Map`                   |
| `get_one(addr)`         | `getOne(addr)`       | single `AddressInfo` or `undefined`  |
| `get_one_and_split(addr)` | `getOneAndSplit(addr)` | array of per-context records      |
| `get_vendor_docstring(addr, ctx?, vendor?)` | `getVendorDocstring(...)` | vendor docstring string |
| `get_vendor_name(addr)` | `getVendorName(addr)` | vendor name                         |
| `get_vendor_ctx(addr)`  | `getVendorCtx(addr)` | context string for the docstring    |

## Build Notes

There are three separate "tsconfig":

1. `./tsconfig.json` exists only to help editors interpret `./src/index.ts`
2. `./tsconfig.decs.json` is used to generate the type declarations for the library
3. `./tsconfig.test.json` is used by `tsc` to transpile the test code

There is also `./src/test/tsconfig.json` which merely points back to `./tsconfig.test.json`. This exists to help editors interpret the test code. N.b. the library is built using `esbuild` which does not use any "tsconfig" file.

The package scripts will generate two separate output directories:

1. `build` is where the library code is stored
2. `build-test` is where the test code is stored