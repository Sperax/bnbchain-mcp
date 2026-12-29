import { describe, expect, it } from "vitest"

import {
  DEFAULT_NEWS_API_URL,
  fetchNewsJson,
  NewsApiError,
  resolveNewsApiBase
} from "./newsApi"

const reply = (status: number, body: string): typeof fetch =>
  (async () => new Response(body, { status })) as typeof fetch

describe("resolveNewsApiBase", () => {
  it("defaults to cryptocurrency.cv", () => {
    expect(resolveNewsApiBase({})).toBe(DEFAULT_NEWS_API_URL)
  })
  it("accepts an https override and trims trailing slashes", () => {
    expect(resolveNewsApiBase({ CRYPTO_NEWS_API_URL: "https://news.example/" })).toBe(
      "https://news.example"
    )
  })
  it("accepts http only for localhost", () => {
    expect(resolveNewsApiBase({ CRYPTO_NEWS_API_URL: "http://localhost:3000" })).toBe(
      "http://localhost:3000"
    )
    expect(() => resolveNewsApiBase({ CRYPTO_NEWS_API_URL: "http://news.example" })).toThrow(
      /https/
    )
  })
  it("rejects a malformed override", () => {
    expect(() => resolveNewsApiBase({ CRYPTO_NEWS_API_URL: "not a url" })).toThrow(NewsApiError)
  })
})

describe("fetchNewsJson", () => {
  it("returns parsed JSON on success", async () => {
    const data = await fetchNewsJson("/api/news", { env: {}, fetchImpl: reply(200, '{"a":1}') })
    expect(data).toEqual({ a: 1 })
  })
  it("names the status and the env var on an HTTP error", async () => {
    await expect(
      fetchNewsJson("/api/news", { env: {}, fetchImpl: reply(402, "DEPLOYMENT_DISABLED") })
    ).rejects.toThrow(/HTTP 402.*CRYPTO_NEWS_API_URL/s)
  })
  it("reports a non-JSON body instead of a parse error", async () => {
    await expect(
      fetchNewsJson("/api/news", { env: {}, fetchImpl: reply(200, "<html>") })
    ).rejects.toThrow(/not JSON.*CRYPTO_NEWS_API_URL/s)
  })
  it("reports a network failure", async () => {
    const failing = (async () => {
      throw new Error("ECONNREFUSED")
    }) as typeof fetch
    await expect(fetchNewsJson("/api/news", { env: {}, fetchImpl: failing })).rejects.toThrow(
      /ECONNREFUSED.*CRYPTO_NEWS_API_URL/s
    )
  })
})
