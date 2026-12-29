import { formatLog, toHex, type Address, type Hex, type Log, type PublicClient } from "viem"

/**
 * Fetch logs by raw topic filter.
 *
 * viem's getLogs builds its filter only from `event` and `args`; a `topics`
 * option is silently ignored, so the node returned every log for the address.
 * Calling eth_getLogs directly sends the topics.
 */
export async function getLogsByTopics(
  client: Pick<PublicClient, "request">,
  params: {
    address: Address
    fromBlock: bigint
    toBlock: bigint
    topics: (Hex | null)[]
  }
): Promise<Log[]> {
  const raw = await client.request({
    method: "eth_getLogs",
    params: [
      {
        address: params.address,
        fromBlock: toHex(params.fromBlock),
        toBlock: toHex(params.toBlock),
        topics: params.topics
      }
    ]
  })
  return raw.map((log) => formatLog(log))
}
