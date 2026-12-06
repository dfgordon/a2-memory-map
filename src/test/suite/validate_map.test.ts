import Ajv from "ajv";
import * as assert from 'assert';
import memmap from "../../map.json" with { type: "json" };
import memmap_schema from "../../map.schema.json" with { type: "json" };
import vendors from "../../vendors.json" with { type: "json" };
import vendors_schema from "../../vendors.schema.json" with { type: "json" };

const ajv = new Ajv.Ajv;

describe("json_schema", async function () {
    
    it("validate_mem", async function () {
        if (!ajv.validate(memmap_schema, memmap)) {
            let report = "";
            if (ajv.errors) {
                for (const err of ajv.errors) {
                    report += err.message;
                    report += "\n";
                }
            }
            assert.fail(report)
        }
    });

    it("validate_ven", async function () {
        if (!ajv.validate(vendors_schema, vendors)) {
            let report = "";
            if (ajv.errors) {
                for (const err of ajv.errors) {
                    report += err.message;
                    report += "\n";
                }
            }
            assert.fail(report)
        }
    });
});
