import assert from 'node:assert/strict';
import test from 'node:test';

import {
    applyInputCompensation,
    get5128DiffuseFieldTarget,
    INPUT_COMPENSATION
} from '../src/compensation.js';

test('leaves raw exports unchanged', () => {
    const exported = '* Freq(Hz)\tSPL(dB)\n20.000000\t1.000000\n';

    assert.strictEqual(
        applyInputCompensation(exported, INPUT_COMPENSATION.NONE),
        exported
    );
});

test('adds the target to tab and space delimited data', () => {
    const exported = '* Exported with UsyTrace\n* Freq(Hz)\tSPL(dB)\n20.000000\t1.000000\n1000.000000  2.000000';
    const transformed = applyInputCompensation(exported, INPUT_COMPENSATION.DF_5128_TILT);
    const targetAt1k = get5128DiffuseFieldTarget(1000);

    assert.equal(
        transformed,
        `* Exported with UsyTrace\n* Freq(Hz)\tSPL(dB)\n20.000000\t-2.544599\n1000.000000  ${(2 + targetAt1k).toFixed(6)}`
    );
});

test('interpolates the target on a logarithmic frequency axis', () => {
    const lowerFrequency = 958.916529;
    const upperFrequency = 1060.916032;
    const middleFrequency = Math.sqrt(lowerFrequency * upperFrequency);
    const expected = (0.340304 + 0.756344) / 2;

    assert.ok(Math.abs(get5128DiffuseFieldTarget(middleFrequency) - expected) < 1e-9);
});

test('ignores comments and malformed data lines', () => {
    const exported = '* comment\nnot data\n0\t2\n1000\tinvalid';

    assert.equal(
        applyInputCompensation(exported, INPUT_COMPENSATION.DF_5128_TILT),
        exported
    );
});
