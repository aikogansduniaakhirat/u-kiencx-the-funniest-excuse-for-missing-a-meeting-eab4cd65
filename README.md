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

> I was marked optional on the invite, so I took the option.

The setup is deliberately bureaucratic: the invite itself handed out permission, so
nothing was forgotten, only declined. The turn arrives on the last two words, where
"optional" folds into "option", and the boss laughs at the loophole rather than at
a lie. It is short enough to say in one breath, which is the whole point.

## How the entry is protected

`main.ts` is stdlib-only, deterministic and offline. It holds the sentence as three
named parts — the artifact it names (`the invite`), the permission it claims
(`optional`), and the choice it took (`the option`) — and refuses to write a byte
until the composed line passes the published brief: no line break, printable ASCII,
1 to 145 characters, at most 16 words, exactly one terminal mark with no internal
sentence break, `invite` and `option` present literally, and none of the recycled
excuse phrases (traffic, dog, printer, mute, sorry, my bad). It then writes
`entry.txt` and reads the bytes back to prove the file on disk is exactly the string
the judge sees.

MIT licensed.
