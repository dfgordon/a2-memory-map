import * as assert from 'assert';
import * as index from '../../index';

async function testMulti(actual: string | undefined, expected: string | undefined) {
    assert.deepStrictEqual(actual, expected);
}

describe("get_all_vendor_docs", async function () {

    it("FNDLIN", async function () {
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
        const addr = "0xd61a";
        let vendor_docs = index.get_all_vendor_docs();
        if (!vendor_docs) {
            assert.fail("building the map failed");
        }
        let docs = vendor_docs.get(addr);
        if (!docs) {
            assert.fail("address not found");
        }

        await testMulti(docs.ctx, "Applesoft");
        await testMulti(docs.vendor, "Microsoft");
        await testMulti(docs.docstr, expected);
    });
});
