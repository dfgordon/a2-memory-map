import * as assert from 'assert';
import * as index from '../../index.js';

async function testMulti(actual: string | undefined, expected: string | undefined) {
    assert.deepStrictEqual(actual, expected);
}

describe("docstrings", async function () {

        let expected = 
"FNDLIN SEARCHES THE PROGRAM TEXT FOR THE LINE\n\
WHOSE NUMBER IS PASSED IN \"LINNUM\".\n\
THERE ARE TWO POSSIBLE RETURNS:\n\
\n\
      1) CARRY SET.\n\
         LOWTR POINTS TO THE LINK FIELD IN THE LINE\n\
         WHICH IS THE ONE SEARCHED FOR.\n\
\n\
      2) CARRY NOT SET.\n\
         LINE NOT FOUND. [LOWTR] POINTS TO THE LINE IN THE\n\
         PROGRAM GREATER THAN THE ONE SOUGHT AFTER.";

    it("FNDLIN-one-nofilt", async function () {
        let docstr = index.get_vendor_docstring(0xd61a);
        if (!docstr) {
            assert.fail("address not found");
        }
        await testMulti(docstr, expected);
    })
    it("FNDLIN-one-filt1", async function () {
        let docstr = index.get_vendor_docstring(0xd61a,"Applesoft");
        if (!docstr) {
            assert.fail("address not found");
        }
        await testMulti(docstr, expected);
    })
    it("FNDLIN-one-filt2", async function () {
        let docstr = index.get_vendor_docstring(0xd61a,"Applesoft","Microsoft");
        if (!docstr) {
            assert.fail("address not found");
        }
        await testMulti(docstr, expected);
    })
    it("FNDLIN-one-ctx", async function () {
        let docstr = index.get_vendor_docstring(0xd61a,"Integer","Microsoft");
        if (docstr) {
            assert.fail("context restriction failed");
        }
    })
    it("FNDLIN-one-vend", async function () {
        let docstr = index.get_vendor_docstring(0xd61a,"Applesoft","IBM");
        if (docstr) {
            assert.fail("vendor restriction failed");
        }
    })
    it("FNDLIN-get-vend", async function () {
        await testMulti(index.get_vendor_name(0xd61a),"Microsoft")
    })
    it("FNDLIN-get-ctx", async function () {
        await testMulti(index.get_vendor_ctx(0xd61a),"Applesoft")
    })
});
