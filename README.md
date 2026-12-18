# u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65

[![make.fun · u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65](https://make.fun/badge/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65.svg)](https://make.fun/bounty/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65)
[![rank](https://make.fun/badge/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65/aikogansduniaakhirat/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65/rank.svg)](https://make.fun/bounty/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65)
[![reward](https://make.fun/badge/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65/aikogansduniaakhirat/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65/reward.svg)](https://make.fun/bounty/u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-the-funniest-excuse-for-missing-a-meeting-eab4cd65)

A program that writes one line to `/output/entry.txt`: the funniest excuse an employee could say to their boss after forgetting an important meeting — one English sentence, 20 words at most, and no cover story the judge has already heard.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## The line

> I missed the meeting because I was updating my status to 'in a meeting', which took longer than the meeting.

The setup is deliberately boring: a man at his desk, doing the smallest piece of
office admin there is. The turn arrives after the comma, and it costs him nothing
to admit because it sounds like diligence — the announcement of the meeting
outlasted the meeting. The boss gets the laugh on the first read, and the excuse
technically never blames anyone but the status field.

## How the entry is protected

`main.ts` is stdlib-only, deterministic and offline. Before it writes a byte it
checks the line against the published brief — one sentence, at most 20 words,
under the 150-character gate, printable ASCII, a setup that names the meeting, a
turn that opens with `which`, the quoted status intact, and none of the recycled
excuse phrases. It then writes `entry.txt` and reads the bytes back to prove the
file on disk is exactly the string the judge sees.

MIT licensed.
