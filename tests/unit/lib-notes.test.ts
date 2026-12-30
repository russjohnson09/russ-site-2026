import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("firebase/firestore", () => {
  class Timestamp {
    private ms: number;
    constructor(ms: number) {
      this.ms = ms;
    }
    toMillis() {
      return this.ms;
    }
    static now() {
      return new Timestamp(1000);
    }
  }
  return {
    Timestamp,
    collection: vi.fn((db: unknown, name: string) => ({ db, name })),
    doc: vi.fn((col: unknown, id: string) => ({ col, id })),
    query: vi.fn((...args: unknown[]) => ({ args })),
    where: vi.fn((...args: unknown[]) => args),
    limit: vi.fn((n: number) => n),
    getDoc: vi.fn(),
    getDocs: vi.fn(),
    setDoc: vi.fn(() => Promise.resolve()),
    updateDoc: vi.fn(() => Promise.resolve()),
  };
});

import { Timestamp, getDoc, getDocs, setDoc, updateDoc } from "firebase/firestore";
import {
  createNote,
  getNote,
  listNotes,
  sanitizeNoteId,
  updateNote,
} from "@/lib/notes";

const db = {} as never;

// The mocked module's Timestamp has a millisecond-based constructor.
const FakeTimestamp = Timestamp as unknown as new (ms: number) => Timestamp;

function snap(exists: boolean, data?: Record<string, unknown>) {
  return {
    exists: () => exists,
    id: "note-id",
    data: () => data ?? {},
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("sanitizeNoteId", () => {
  it("trims whitespace", () => {
    expect(sanitizeNoteId("  my note  ")).toBe("my note");
  });

  it("rejects empty names", () => {
    expect(() => sanitizeNoteId("   ")).toThrow("note must not be empty");
  });

  it("replaces slashes with dashes", () => {
    expect(sanitizeNoteId("a/b/c")).toBe("a-b-c");
  });

  it.each([
    [".", "_"],
    ["..", "__"],
  ])("escapes the reserved id %s", (input, expected) => {
    expect(sanitizeNoteId(input)).toBe(expected);
  });

  it("prefixes ids wrapped in double underscores", () => {
    expect(sanitizeNoteId("__x__")).toBe("___x__");
  });

  it("leaves short dunder-looking ids alone", () => {
    expect(sanitizeNoteId("__")).toBe("__");
    expect(sanitizeNoteId("___")).toBe("___");
  });
});

describe("createNote", () => {
  it("creates a note and returns it", async () => {
    vi.mocked(getDoc).mockResolvedValue(snap(false) as never);
    const note = await createNote(db, "u1", "a/b", "hello");
    expect(note).toEqual({
      id: "a-b",
      userId: "u1",
      content: "hello",
      createdAt: 1000,
      updatedAt: null,
    });
    expect(setDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ userId: "u1", content: "hello" }),
    );
    expect(
      (vi.mocked(setDoc).mock.calls[0][1] as Record<string, unknown>)
        .updatedAt,
    ).toBeUndefined();
  });

  it("rejects when the note already exists", async () => {
    vi.mocked(getDoc).mockResolvedValue(snap(true) as never);
    await expect(createNote(db, "u1", "dup", "x")).rejects.toThrow(
      "Note 'dup' already exists",
    );
  });
});

describe("getNote", () => {
  it("returns null when missing", async () => {
    vi.mocked(getDoc).mockResolvedValue(snap(false) as never);
    await expect(getNote(db, "nope")).resolves.toBeNull();
  });

  it("parses a stored note", async () => {
    vi.mocked(getDoc).mockResolvedValue(
      snap(true, {
        userId: "u1",
        content: "body",
        createdAt: new FakeTimestamp(500),
        updatedAt: new FakeTimestamp(900),
      }) as never,
    );
    await expect(getNote(db, "id")).resolves.toEqual({
      id: "note-id",
      userId: "u1",
      content: "body",
      createdAt: 500,
      updatedAt: 900,
    });
  });

  it("defaults missing fields and null timestamps", async () => {
    vi.mocked(getDoc).mockResolvedValue(
      snap(true, { createdAt: "not-a-date", updatedAt: null }) as never,
    );
    await expect(getNote(db, "id")).resolves.toEqual({
      id: "note-id",
      userId: "",
      content: "",
      createdAt: 0,
      updatedAt: null,
    });
  });

  it("parses string timestamps", async () => {
    const iso = "2024-01-01T00:00:00.000Z";
    vi.mocked(getDoc).mockResolvedValue(
      snap(true, { createdAt: iso, updatedAt: 7 }) as never,
    );
    const note = await getNote(db, "id");
    expect(note?.createdAt).toBe(Date.parse(iso));
    expect(note?.updatedAt).toBe(0);
  });
});

describe("listNotes", () => {
  it("returns notes sorted newest first", async () => {
    vi.mocked(getDocs).mockResolvedValue({
      docs: [
        { id: "old", data: () => ({ createdAt: new FakeTimestamp(100) }) },
        { id: "new", data: () => ({ createdAt: new FakeTimestamp(200) }) },
      ],
    } as never);
    const notes = await listNotes(db, "u1");
    expect(notes.map((n) => n.id)).toEqual(["new", "old"]);
  });
});

describe("updateNote", () => {
  it("writes content + updatedAt and returns the re-read note", async () => {
    vi.mocked(getDoc).mockResolvedValue(
      snap(true, {
        userId: "u1",
        content: "new body",
        createdAt: new FakeTimestamp(100),
        updatedAt: new FakeTimestamp(1000),
      }) as never,
    );
    const note = await updateNote(db, "n", "new body");
    expect(updateDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ content: "new body" }),
    );
    expect(note.content).toBe("new body");
    expect(note.updatedAt).toBe(1000);
  });

  it("tolerates a vanished document", async () => {
    vi.mocked(getDoc).mockResolvedValue(snap(true, {}) as never);
    const note = await updateNote(db, "n", "x");
    expect(note.userId).toBe("");
  });

  it("tolerates a null data() result", async () => {
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      id: "n",
      data: () => undefined,
    } as never);
    const note = await updateNote(db, "n", "x");
    expect(note.userId).toBe("");
  });
});
