//! This build script is used to parse the JSON files in src
//! and emit native code to replace them. This has the advantage
//! of eliminating runtime dependencies and parsing overhead.

use quote::quote;
use std::{fs, str::FromStr};

#[cfg(windows)]
const INFO_MAP: &str = include_str!("src\\map.json");
#[cfg(not(windows))]
const INFO_MAP: &str = include_str!("src/map.json");

#[cfg(windows)]
const VENDOR_MAP: &str = include_str!("src\\vendors.json");
#[cfg(not(windows))]
const VENDOR_MAP: &str = include_str!("src/vendors.json");

fn get_maybe_val(key: &str,val: &serde_json::Value) -> Option<String> {
    val.get(key).and_then(|v| v.as_str()).map(|s| s.to_string())
}

fn get_val(key: &str,val: &serde_json::Value) -> String {
    val.get(key).unwrap().as_str().unwrap().to_string()
}

fn join_ary(key: &str,val: &serde_json::Value) -> String {
    match &val[key] {
        serde_json::Value::Array(ary) => {
            let mut ans = String::new();
            for (i,line) in ary.iter().enumerate() {
                match line.as_str() {
                    Some(line) => {
                        ans += line;
                        if i + 1 < ary.len() {
                            ans += "\n";
                        }
                    },
                    None => panic!("unexpected type in docstr array")
                }
            }
            ans
        },
        _ => panic!("required key {} wrong type or missing",key)
    }
}

fn parse_and_gen_address_info() -> String {
    let temp = serde_json::from_str::<serde_json::Value>(INFO_MAP).unwrap();
    let mut inserts = Vec::new();
    if let Some(obj) = temp.as_object() {
        for (key,val) in obj {
            if key.as_str() == "$schema" {
                continue;
            }
            let addr  = u16::from_str_radix(&key[2..],16).expect("bad address in memory map");
            let brief = get_maybe_val("brief",val);
            let ctx = get_maybe_val("ctx", val);
            let desc = get_val("desc",val);
            let subctx = get_maybe_val("subctx", val);
            let label = get_maybe_val("label", val);
            let note = get_maybe_val("note", val);
            let typ = get_val("type",val);

            let brief_tok = match brief {
                Some(s) => quote! { Some(#s.to_string()) },
                None => quote! { None },
            };
            let ctx_tok = match ctx {
                Some(s) => quote! { Some(#s.to_string()) },
                None => quote! { None },
            };
            let subctx_tok = match subctx {
                Some(s) => quote! { Some(#s.to_string()) },
                None => quote! { None },
            };
            let label_tok = match label {
                Some(s) => quote! { Some(#s.to_string()) },
                None => quote! { None },
            };
            let note_tok = match note {
                Some(s) => quote! { Some(#s.to_string()) },
                None => quote! { None },
            };
            inserts.push(quote! {
                m.insert(#addr, crate::AddressInfo {
                    brief: #brief_tok,
                    ctx: #ctx_tok,
                    desc: #desc.to_string(),
                    subctx: #subctx_tok,
                    label: #label_tok,
                    note: #note_tok,
                    typ: #typ.to_string()
                });
            });
        }
    }
    let generated = quote! {
        fn load_map() -> std::collections::HashMap<u16,crate::AddressInfo> {
            let mut m = std::collections::HashMap::new();
            #(#inserts)*
            m
        }
    };
    generated.to_string()
}

fn parse_and_gen_vendor_docs() -> String {
    let temp = serde_json::from_str::<serde_json::Value>(VENDOR_MAP).unwrap();
    let mut inserts = Vec::new();
    if let Some(obj) = temp.as_object() {
        for (key,val) in obj {
            if key.as_str() == "$schema" {
                continue;
            }
            let addr  = u16::from_str_radix(&key[2..],16).expect("bad address in memory map");
            let ctx = get_maybe_val("ctx", val);
            let docstr = join_ary("docstr",val);
            let vendor = get_val("vendor",val);

            let ctx_tok = match ctx {
                Some(s) => quote! { Some(#s.to_string()) },
                None => quote! { None },
            };
            inserts.push(quote! {
                m.insert(#addr, crate::VendorInfo {
                    ctx: #ctx_tok,
                    docstr: #docstr.to_string(),
                    vendor: #vendor.to_string()
                });
            });
        }
    }
    let generated = quote! {
        fn load_vendors() -> std::collections::HashMap<u16,crate::VendorInfo> {
            let mut m = std::collections::HashMap::new();
            #(#inserts)*
            m
        }
    };
    generated.to_string()
}

fn main() -> Result<(), std::io::Error> {
    println!("cargo:rerun-if-changed=src/map.json");
    println!("cargo:rerun-if-changed=src/vendors.json");
    let addr_info = parse_and_gen_address_info();
    let vendor_docs = parse_and_gen_vendor_docs();
    let out_dir = std::env::var("OUT_DIR").expect("could not form OUT_DIR");
    let out_path1 = std::path::PathBuf::from_str(&out_dir).expect("bad path").join("map_generated.rs");
    let out_path2 = std::path::PathBuf::from_str(&out_dir).expect("bad path").join("vendors_generated.rs");
    fs::write(out_path1,&addr_info)?;
    fs::write(out_path2,&vendor_docs)?;
    Ok(())
}