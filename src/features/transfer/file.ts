import { strFromU8, strToU8, unzipSync, zipSync } from "fflate"
import { AppError } from "@/lib/errors"
import { FORMAT, FORMAT_VERSION, transferSchema, type Content, type Transfer } from "./format"
import { MAX_DATA_BYTES } from "./limits"

/** Inside a full copy. Attachments can sit next to it once cards have them. */
const DATA_FILE = "data.json"

/** A template is plain JSON, easy to read and share. A full copy is a ZIP archive. */
export function writeFile(transfer: Transfer, content: Content) {
  const json = strToU8(JSON.stringify(transfer, null, 2))
  return content === "template"
    ? { bytes: json, extension: "json", type: "application/json" }
    : { bytes: zipSync({ [DATA_FILE]: json }), extension: "zip", type: "application/zip" }
}

/** Reads either kind. Files come from anywhere, so nothing in them is trusted. */
export function readFile(bytes: Uint8Array): Transfer {
  const data = parseJson(isZip(bytes) ? unpack(bytes) : bytes)
  if (typeof data !== "object" || data === null || !("format" in data) || data.format !== FORMAT) {
    throw notExported()
  }
  if ("version" in data && typeof data.version === "number" && data.version > FORMAT_VERSION) {
    throw new AppError("This file comes from a newer version of the app. Update this one first.")
  }
  const parsed = transferSchema.safeParse(data)
  if (!parsed.success) throw new AppError("This file is damaged or was changed, so it can't be imported.")
  return parsed.data
}

const notExported = () => new AppError("This file isn't a project or board export.")

const isZip = (bytes: Uint8Array) => bytes[0] === 0x50 && bytes[1] === 0x4b

function unpack(zip: Uint8Array): Uint8Array {
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(zip, {
      filter: ({ name, originalSize }) => name === DATA_FILE && originalSize <= MAX_DATA_BYTES,
    })
  } catch {
    throw notExported()
  }
  if (!files[DATA_FILE]) throw notExported()
  return files[DATA_FILE]
}

function parseJson(bytes: Uint8Array): unknown {
  try {
    return JSON.parse(strFromU8(bytes))
  } catch {
    throw notExported()
  }
}
