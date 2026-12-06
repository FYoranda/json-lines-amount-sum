# JSON Lines amount sum

Entry for the make.fun bounty "JSON Lines Sum Sprint: Fastest Node 22 Program Wins".

`main.ts` reads `/input/<id>.in` (flat JSON objects, one per line), sums the
integer `amount` fields exactly (BigInt) and writes `<sum> <count>` to
`/output/<id>.out`. A hand-written byte scanner parses the lines instead of
`JSON.parse`, so it runs in roughly two thirds of the CPU time.
