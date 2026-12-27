import { createServer, type IncomingMessage } from "node:http"
import type { AddressInfo } from "node:net"
import { buffer } from "node:stream/consumers"

/** Just enough of S3 to keep files in memory, one at a time or in parts. Accepts any key. */
export async function startFakeS3() {
  const objects = new Map<string, Buffer>()
  const unfinished = new Map<string, Map<number, Buffer>>()

  async function answer(request: IncomingMessage) {
    const { pathname, searchParams } = new URL(request.url!, "http://s3.test")
    const uploadId = searchParams.get("uploadId")
    const parts = unfinished.get(uploadId ?? "")
    const body = await buffer(request)

    switch (request.method) {
      case "POST": {
        if (parts) {
          objects.set(
            pathname,
            Buffer.concat([...parts.keys()].sort((a, b) => a - b).map((n) => parts.get(n)!)),
          )
          unfinished.delete(uploadId!)
          return {
            status: 200,
            body: "<CompleteMultipartUploadResult><ETag>x</ETag></CompleteMultipartUploadResult>",
          }
        }
        const id = `upload-${Math.random()}`
        unfinished.set(id, new Map())
        return {
          status: 200,
          body: `<InitiateMultipartUploadResult><UploadId>${id}</UploadId></InitiateMultipartUploadResult>`,
        }
      }
      case "PUT":
        if (parts) parts.set(Number(searchParams.get("partNumber")), body)
        else objects.set(pathname, body)
        return { status: 200, headers: { ETag: '"x"' } }
      case "DELETE":
        if (uploadId) unfinished.delete(uploadId)
        else objects.delete(pathname)
        return { status: 204 }
      default: {
        const found = objects.get(pathname)
        if (!found) return { status: 404, body: "<Error><Code>NoSuchKey</Code></Error>" }
        const range = request.headers.range?.match(/^bytes=(\d+)-(\d+)$/)
        return range
          ? { status: 206, body: found.subarray(Number(range[1]), Number(range[2]) + 1) }
          : { status: 200, body: found }
      }
    }
  }

  const server = createServer(async (request, response) => {
    const { status, headers = {}, body } = await answer(request)
    response.writeHead(status, headers).end(body)
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  return {
    endpoint: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    objects,
    unfinished,
    stop: () => server.close(),
  }
}
