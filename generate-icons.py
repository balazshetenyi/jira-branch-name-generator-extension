"""Generate simple solid-color PNG icons for the extension (no dependencies)."""
import os
import struct
import zlib

# Jira blue
COLOR = (0, 82, 204)


def make_png(size, r, g, b):
    def chunk(tag, data):
        buf = tag + data
        return struct.pack(">I", len(data)) + buf + struct.pack(">I", zlib.crc32(buf) & 0xFFFFFFFF)

    ihdr_data = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    raw = b""
    row = bytes([r, g, b]) * size
    for _ in range(size):
        raw += b"\x00" + row

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr_data)
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


os.makedirs("icons", exist_ok=True)
for size in (16, 48, 128):
    path = os.path.join("icons", f"icon{size}.png")
    with open(path, "wb") as f:
        f.write(make_png(size, *COLOR))
    print(f"  {path}")

print("Done.")
