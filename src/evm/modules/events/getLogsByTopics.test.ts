import { describe, expect, it } from "vitest"

import { getLogsByTopics } from "./getLogsByTopics"

const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"
const ADDRESS = "0x0000000000000000000000000000000000000001"

describe("getLogsByTopics", () => {
  it("sends the topics filter to eth_getLogs instead of dropping it", async () => {
    const calls: unknown[] = []
    const client = {
      request: async (args: unknown) => {
        calls.push(args)
        return []
      }
    }
    await getLogsByTopics(client as never, {
      address: ADDRESS,
      fromBlock: 16n,
      toBlock: 32n,
      topics: [TRANSFER, null, "0x" + "ab".repeat(32)]
    })
    expect(calls).toEqual([
      {
        method: "eth_getLogs",
        params: [
          {
            address: ADDRESS,
            fromBlock: "0x10",
            toBlock: "0x20",
            topics: [TRANSFER, null, "0x" + "ab".repeat(32)]
          }
        ]
      }
    ])
  })

  it("returns logs with bigint block numbers and numeric log indexes", async () => {
    const client = {
      request: async () => [
        {
          address: ADDRESS,
          blockHash: "0x" + "11".repeat(32),
          blockNumber: "0x12",
          data: "0x",
          logIndex: "0x3",
          removed: false,
          topics: [TRANSFER],
          transactionHash: "0x" + "22".repeat(32),
          transactionIndex: "0x0"
        }
      ]
    }
    const logs = await getLogsByTopics(client as never, {
      address: ADDRESS,
      fromBlock: 0n,
      toBlock: 20n,
      topics: [TRANSFER]
    })
    expect(logs).toHaveLength(1)
    expect(logs[0].blockNumber).toBe(18n)
    expect(logs[0].logIndex).toBe(3)
  })
})
