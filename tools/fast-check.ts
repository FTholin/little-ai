import * as fc from 'fast-check';

// The nightly CI raises this number to look for rarer cases.
fc.configureGlobal({ numRuns: Number(process.env.FC_NUM_RUNS ?? 200) });
