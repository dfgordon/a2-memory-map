import memmap from "./map.json" with { type: "json" };
import vendors from "./vendors.json" with { type: "json" };

type HexKey = `0x${string}`;

export interface AddressInfo {
    brief: string | undefined,
    ctx: string | undefined,
    desc: string,
    label: string | undefined,
    note: string | undefined,
    subctx: string | undefined,
    type: string
}

interface VendorEntry {
    ctx: string | undefined,
    docstr: string[],
    vendor: string
}

function formatHex16(addr: number): HexKey {
  // AI states that masking with 0xffff cleanly wraps negative numbers and truncates >16-bit values
  const u16 = addr & 0xffff;
  return `0x${u16.toString(16).padStart(4, '0')}`;
}

/**
 * Converts a raw JSON object with hex keys into a normalized Map, ignoring $schema.
 * This takes care of case sensitivity and gives us type checking.
 */
function createHexMap<T extends object>(rawJson: unknown): Map<HexKey, T> {
  const map = new Map<HexKey, T>();

  if (!rawJson || typeof rawJson !== 'object') {
    return map;
  }

  for (const [key, value] of Object.entries(rawJson)) {
    if (key === '$schema') {
      continue;
    }

    const numericAddr = Number.parseInt(key, 16);
    if (!Number.isNaN(numericAddr) && value && typeof value === 'object') {
      map.set(formatHex16(numericAddr), value as T);
    }
  }

  return map;
}

const infoMap = createHexMap<AddressInfo>(memmap);
const vendorMap = createHexMap<VendorEntry>(vendors);

function get_contextual_str(str: string, count: number): string {
    const contexts = str.split('|');
    if (count < contexts.length)
        return contexts[count].trim();
    return str;
}

function get_contextual_str_maybe(str: string | undefined, count: number): string | undefined {
    if (!str)
        return str;
    const contexts = str.split('|');
    if (count < contexts.length)
        return contexts[count].trim();
    return str;
}

function get_contextual_info(info: AddressInfo, count: number): AddressInfo {
    return {
        brief: get_contextual_str_maybe(info.brief,count),
        ctx: get_contextual_str_maybe(info.ctx,count),
        desc: get_contextual_str(info.desc,count),
        subctx: get_contextual_str_maybe(info.subctx,count),
        label: get_contextual_str_maybe(info.label,count),
        note: get_contextual_str_maybe(info.note,count),
        type: get_contextual_str(info.type,count)
    }
}

/**
 * Get the whole map of AddressInfo objects.
 * @returns shallow copy of the internal map.
 */
export function get_all(): Map<string, AddressInfo> {
    return new Map<string,AddressInfo>(infoMap);
}

/**
 * CamelCase alias for {@link get_all}.
 * @see get_all
 */
export const getAll = get_all;

/**
 * Get data for one address
 * @param addr address in the range -32767 to 65535
 * @returns AddressInfo object or undefined. Fields may contain logic operators.
 */
export function get_one(addr: number): AddressInfo | undefined {
    return infoMap.get(formatHex16(addr));
}

/**
 * CamelCase alias for {@link get_one}.
 * @see get_one
 */
export const getOne = get_one;

/**
 * Get data for one address and split by context.
 * @param addr address in the range -32767 to 65535
 * @returns Array of AddressInfo objects (one per context), or undefined if the address is unknown
 */
export function get_one_and_split(addr: number): Array<AddressInfo> | undefined {
    const obj = get_one(addr);
    if (obj) {
        const ans = new Array<AddressInfo>();
        const num = obj.ctx ? obj.ctx.split('|').length : 1;
        // if one context do not split anything
        if (num == 1) {
            ans.push(obj);
            return ans;
        }
        // if multi-context, split all fields on `|`
        for (let count = 0; count < num; count++) {
            ans.push(get_contextual_info(obj, count));
        }
        return ans;
    }
    return undefined
}

/**
 * CamelCase alias for {@link get_one_and_split}.
 * @see get_one_and_split
 */
export const getOneAndSplit = get_one_and_split;

/**
 * Get vendor's docstring from the map of entry points
 * @param addr address of the entry point
 * @param ctx optionally restrict the results to a given context
 * @param vendor optionally restrict the results to a specific vendor
 * @returns docstring
 */
export function get_vendor_docstring(
    addr: number,
    ctx?: string,
    vendor?: string
): string | undefined {
    const obj = vendorMap.get(formatHex16(addr));
    if (!obj) {
        return undefined;
    }
    if (ctx !== undefined && obj.ctx !== ctx) {
        return undefined;
    }
    if (vendor !== undefined && obj.vendor !== vendor) {
        return undefined;
    }
    return obj.docstr.join('\n');
}

/**
 * CamelCase alias for {@link get_vendor_docstring}.
 * @see get_vendor_docstring
 */
export const getVendorDocstring = get_vendor_docstring;

/**
 * Get the name of the vendor providing a docstring for the given address
 * @param addr address of the entry point
 * @returns name of vendor providing this docstring
 */
export function get_vendor_name(addr: number): string | undefined {
    const obj = vendorMap.get(formatHex16(addr));
    if (!obj) {
        return undefined;
    }
    return obj.vendor;
}

/**
 * CamelCase alias for {@link get_vendor_name}.
 * @see get_vendor_name
 */
export const getVendorName = get_vendor_name;

/**
 * Get context of a docstring for the given address
 * @param addr address of the entry point
 * @returns context of this docstring
 */
export function get_vendor_ctx(addr: number): string | undefined {
    const obj = vendorMap.get(formatHex16(addr));
    if (!obj) {
        return undefined;
    }
    return obj.ctx;
}

/**
 * CamelCase alias for {@link get_vendor_ctx}.
 * @see get_vendor_ctx
 */
export const getVendorCtx = get_vendor_ctx;
