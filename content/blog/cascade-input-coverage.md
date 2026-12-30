---
title: "Did Cascade read the whole file? Check before you trust a code review"
date: 2026-12-30
description: "A small Node.js check for Cascade AI’s partial and shortened input warnings, including the stream chunk that’s easy to throw away."
tags: [projects, ai, javascript, code-review]
type: guide
repo: https://github.com/Varun-SV/Cascade-AI
---

Imagine handing a model a 3,000-line settings file and asking whether anything overrides the frame cap. The default on line 12 says 60. The override on line 1,504 says 30. The reply comes back with a perfectly good explanation of line 12.

The first thing I'd check is whether line 1,504 ever made it into the review.

[Cascade AI](/blog/cascade-ai/) can shorten a request that exceeds the model's context window. It keeps the beginning and end and puts a summary in the middle. There's a second limit here. Even the summary can run out of room. In that case some of the original material can disappear entirely.

## Read the envelope

[PR #543](https://github.com/Varun-SV/Cascade-AI/pull/543) added a warning to the response from `POST /v1/chat/completions`. The change landed on the main branch **after** the [v1.6.0 release](https://github.com/Varun-SV/Cascade-AI/releases/tag/v1.6.0). For a reproducible reference, here's the [API contract at commit 302911f](https://github.com/Varun-SV/Cascade-AI/blob/302911f6d592c6d1dbdbed1d6bfca1dd9b84b7c0/docs/openai-compat.md). Check your server revision before relying on this field.

Look beside `choices` for `cascade.input`. Here's how I'd handle the three cases in a review tool.

| Value | What I'd show the reader |
| --- | --- |
| `partial` | Some input was omitted. Review the missing material separately. |
| `shortened` | The model worked from a condensed version. Check exact values against the source. |
| Absent | No warning received. An older server or a client that drops extra fields can look the same. |

A response can have `finish_reason: "stop"` and still say `partial`. One describes how the answer ended. The other describes what went in.

## Try it without an API key

Save this as `coverage.mjs` and run `node coverage.mjs` with Node.js 24. These are small, synthetic response fragments. No packages, model or running server required.

```js
import assert from 'node:assert/strict';

function coverage(frames) {
  let result = 'unknown';
  for (const frame of frames) {
    const flag = frame.cascade?.input;
    if (flag === 'partial') return 'partial';
    if (flag === 'shortened') result = 'shortened';
  }
  return result;
}

const stop = {
  choices: [{ delta: {}, finish_reason: 'stop' }],
  cascade: { input: 'partial' }
};
const usage = { choices: [], usage: { total_tokens: 512 }, cascade: stop.cascade };

assert.equal(coverage([stop]), 'partial');
assert.equal(coverage([stop, usage]), 'partial');
assert.equal(coverage([{ cascade: { input: 'shortened' } }]), 'shortened');
assert.equal(coverage([{ choices: [] }]), 'unknown');
console.log('All three coverage checks passed');
```

For a regular JSON reply, pass `[responseBody]`. For a stream, pass the decoded JSON chunks from a completed request, excluding the `[DONE]` marker. The important bit is **where** you inspect them. Do it before filtering for text. The stop chunk carries no new words, so a renderer that keeps only `delta.content` throws away the warning. If you request token usage, the [adapter](https://github.com/Varun-SV/Cascade-AI/blob/302911f6d592c6d1dbdbed1d6bfca1dd9b84b7c0/cloud/server/src/openai-compat.ts) repeats the metadata on the usage chunk. Show one warning per review. The [server tests](https://github.com/Varun-SV/Cascade-AI/blob/302911f6d592c6d1dbdbed1d6bfca1dd9b84b7c0/cloud/server/src/openai-compat.test.ts) cover both ordinary and streamed replies.

## Go back for the override

The flag doesn't give you a range of missing lines. For the frame cap example, I'd search the original file for every assignment first. If the setting is called `frame_cap`, try `grep -in 'frame_cap' settings.ini` from the directory containing the file.

Then send the matching sections with their headings and line numbers, including the rule that decides which profile wins. Ask which assignment applies to the active profile and have the model cite it. Now there's a concrete answer you can check against line 1,504.
