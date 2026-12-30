import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Listener = (user: unknown) => void;

const mocks = vi.hoisted(() => ({
  tokenListener: { current: null as Listener | null },
  signInWithEmailAndPassword: vi.fn(() => Promise.resolve({})),
  createUserWithEmailAndPassword: vi.fn(() => Promise.resolve({})),
  signInAnonymously: vi.fn(() => Promise.resolve({})),
  signOut: vi.fn(() => Promise.resolve()),
  linkWithCredential: vi.fn(() => Promise.resolve()),
  credential: vi.fn((email: string, password: string) => ({
    email,
    password,
  })),
}));

const {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  linkWithCredential,
} = mocks;

vi.mock("firebase/auth", () => ({
  onIdTokenChanged: vi.fn((_auth: unknown, cb: Listener) => {
    mocks.tokenListener.current = cb;
    return () => {};
  }),
  signInWithEmailAndPassword: mocks.signInWithEmailAndPassword,
  createUserWithEmailAndPassword: mocks.createUserWithEmailAndPassword,
  signInAnonymously: mocks.signInAnonymously,
  signOut: mocks.signOut,
  linkWithCredential: mocks.linkWithCredential,
  EmailAuthProvider: { credential: mocks.credential },
}));

vi.mock("@/lib/firebase", () => ({
  getFirebaseAuth: () => ({ mockAuth: true }),
  getFirebaseFirestore: () => ({ mockDb: true }),
}));

vi.mock("@/lib/notes", () => ({
  createNote: vi.fn(),
  getNote: vi.fn(),
  listNotes: vi.fn(() => Promise.resolve([])),
  updateNote: vi.fn(),
}));

import {
  createNote,
  getNote,
  listNotes,
  updateNote,
  type Note,
} from "@/lib/notes";
import Home from "@/app/apps/notes/page";

const HOUR = 3_600_000;

function makeUser(overrides: Record<string, unknown> = {}) {
  return {
    uid: "u1",
    email: "e@x.com",
    isAnonymous: false,
    getIdToken: vi.fn(() => Promise.resolve("tok")),
    getIdTokenResult: vi.fn(() =>
      Promise.resolve({
        expirationTime: new Date(Date.now() + HOUR).toISOString(),
      }),
    ),
    ...overrides,
  };
}

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    id: "note-1",
    userId: "u1",
    content: "note body",
    createdAt: 1_000,
    updatedAt: null,
    ...overrides,
  };
}

async function signIn(user = makeUser()) {
  await act(async () => {
    mocks.tokenListener.current?.(user);
  });
}

async function signOutListener() {
  await act(async () => {
    mocks.tokenListener.current?.(null);
  });
}

function signInFields(email = "e@x.com", pw = "pw") {
  const box = screen.getByPlaceholderText("you@example.com");
  fireEvent.change(box, { target: { value: email } });
  fireEvent.change(screen.getByPlaceholderText("password"), {
    target: { value: pw },
  });
}

function logLines() {
  const list = document.querySelector("ul.space-y-0\\.5");
  return list ? Array.from(list.children).map((li) => li.textContent) : [];
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listNotes).mockResolvedValue([]);
});

describe("signed out", () => {
  it("shows the restoring state, then the sign-in form", async () => {
    render(<Home />);
    expect(screen.getByText("Restoring session...")).toBeInTheDocument();
    await signOutListener();
    expect(
      screen.getByText("Not signed in - sign in below to take notes."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Restoring session...")).not.toBeInTheDocument();
  });

  it("keeps email buttons disabled until credentials are entered", async () => {
    render(<Home />);
    await signOutListener();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
    signInFields();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
  });

  it("signs in with email and logs progress", async () => {
    render(<Home />);
    await signOutListener();
    signInFields();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() =>
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.anything(),
        "e@x.com",
        "pw",
      ),
    );
    await waitFor(() => expect(logLines()).toContain("signed in"));
  });

  it("logs failures from sign-in", async () => {
    signInWithEmailAndPassword.mockRejectedValueOnce(new Error("wrong pw"));
    render(<Home />);
    await signOutListener();
    signInFields();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() =>
      expect(logLines()).toContain("sign-in failed: wrong pw"),
    );
  });

  it("creates an account via the sign-up button", async () => {
    render(<Home />);
    await signOutListener();
    signInFields();
    fireEvent.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() =>
      expect(createUserWithEmailAndPassword).toHaveBeenCalled(),
    );
  });

  it("signs in anonymously", async () => {
    render(<Home />);
    await signOutListener();
    fireEvent.click(
      screen.getByRole("button", { name: "Sign in anonymously" }),
    );
    await waitFor(() => expect(signInAnonymously).toHaveBeenCalled());
  });
});

describe("signed in", () => {
  it("shows the signed-in header and loads notes", async () => {
    vi.mocked(listNotes).mockResolvedValue([
      makeNote({ id: "b", createdAt: 1 }),
      makeNote({ id: "a", createdAt: 2 }),
    ]);
    render(<Home />);
    await signIn();
    expect(
      await screen.findByText(/Signed in as e@x\.com - viewing note/),
    ).toBeInTheDocument();
    await waitFor(() => expect(logLines()).toContain("2 notes loaded"));
    expect(screen.getByText("b")).toBeInTheDocument();
    expect(screen.getByText("a")).toBeInTheDocument();
  });

  it("uses the singular form for one note", async () => {
    vi.mocked(listNotes).mockResolvedValue([makeNote()]);
    render(<Home />);
    await signIn();
    await waitFor(() => expect(logLines()).toContain("1 note loaded"));
  });

  it("shows a dash for a note with no timestamp", async () => {
    const note = makeNote({ createdAt: 0 });
    vi.mocked(listNotes).mockResolvedValue([note]);
    vi.mocked(getNote).mockResolvedValue(note);
    render(<Home />);
    await signIn();
    fireEvent.click(await screen.findByText("note-1"));
    expect(await screen.findByText("created -")).toBeInTheDocument();
  });

  it("shows anonymous user label when email is null", async () => {
    render(<Home />);
    await signIn(makeUser({ email: null }));
    expect(
      await screen.findByText(/Signed in as anonymous user - viewing note/),
    ).toBeInTheDocument();
  });

  it("logs a load failure", async () => {
    vi.mocked(listNotes).mockRejectedValue(new Error("offline"));
    render(<Home />);
    await signIn();
    await waitFor(() =>
      expect(logLines()).toContain("could not load notes: offline"),
    );
  });

  it("stringifies non-Error rejections", async () => {
    vi.mocked(listNotes).mockRejectedValue("plain string");
    render(<Home />);
    await signIn();
    await waitFor(() =>
      expect(logLines()).toContain("could not load notes: plain string"),
    );
  });

  it("shows the empty list message", async () => {
    render(<Home />);
    await signIn();
    expect(await screen.findByText("No notes yet.")).toBeInTheDocument();
  });

  it("creates a note and selects it", async () => {
    const note = makeNote({ id: "fresh", content: "new body" });
    vi.mocked(createNote).mockResolvedValue(note);
    vi.mocked(getNote).mockResolvedValue(note);
    render(<Home />);
    await signIn();
    fireEvent.change(screen.getByPlaceholderText("my-note-title"), {
      target: { value: "fresh" },
    });
    fireEvent.change(
      document.querySelectorAll("textarea")[0],
      { target: { value: "new body" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Create note" }));
    await waitFor(() => expect(logLines()).toContain("created note #fresh"));
    expect(createNote).toHaveBeenCalledWith(
      expect.anything(),
      "u1",
      "fresh",
      "new body",
    );
    expect(screen.getByText("#fresh")).toBeInTheDocument();
  });

  it("logs create failures", async () => {
    vi.mocked(createNote).mockRejectedValue(new Error("dup"));
    render(<Home />);
    await signIn();
    fireEvent.change(screen.getByPlaceholderText("my-note-title"), {
      target: { value: "x" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create note" }));
    await waitFor(() =>
      expect(logLines()).toContain("could not create note: dup"),
    );
  });

  it("selects a note into the editor and shows updated time", async () => {
    const note = makeNote({ id: "sel", content: "c", updatedAt: 2_000 });
    vi.mocked(listNotes).mockResolvedValue([note]);
    vi.mocked(getNote).mockResolvedValue(note);
    render(<Home />);
    await signIn();
    fireEvent.click(await screen.findByText("sel"));
    await waitFor(() => expect(screen.getByText("#sel")).toBeInTheDocument());
    expect(screen.getByText(/- updated /)).toBeInTheDocument();
  });

  it("clears the editor when the note is gone", async () => {
    const note = makeNote({ id: "ghost" });
    vi.mocked(listNotes).mockResolvedValue([note]);
    vi.mocked(getNote).mockResolvedValue(null);
    render(<Home />);
    await signIn();
    fireEvent.click(await screen.findByText("ghost"));
    await waitFor(() => expect(getNote).toHaveBeenCalled());
    expect(
      screen.getByText("Select a note to view or edit it."),
    ).toBeInTheDocument();
  });

  it("logs select failures", async () => {
    const note = makeNote({ id: "sel" });
    vi.mocked(listNotes).mockResolvedValue([note]);
    vi.mocked(getNote).mockRejectedValue(new Error("gone"));
    render(<Home />);
    await signIn();
    fireEvent.click(await screen.findByText("sel"));
    await waitFor(() =>
      expect(logLines()).toContain("could not load note: gone"),
    );
  });

  it("saves edits", async () => {
    const note = makeNote({ id: "sel", content: "old" });
    const other = makeNote({ id: "other", content: "untouched" });
    const updated = makeNote({ id: "sel", content: "new", updatedAt: 5 });
    vi.mocked(listNotes).mockResolvedValue([note, other]);
    vi.mocked(getNote).mockResolvedValue(note);
    vi.mocked(updateNote).mockResolvedValue(updated);
    render(<Home />);
    await signIn();
    fireEvent.click(await screen.findByText("sel"));
    const editor = await screen.findByDisplayValue("old");
    fireEvent.change(editor, { target: { value: "new" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(logLines()).toContain("updated note #sel"));
    expect(updateNote).toHaveBeenCalledWith(expect.anything(), "sel", "new");
  });

  it("logs save failures", async () => {
    const note = makeNote({ id: "sel", content: "old" });
    vi.mocked(listNotes).mockResolvedValue([note]);
    vi.mocked(getNote).mockResolvedValue(note);
    vi.mocked(updateNote).mockRejectedValue(new Error("nope"));
    render(<Home />);
    await signIn();
    fireEvent.click(await screen.findByText("sel"));
    fireEvent.click(
      await screen.findByRole("button", { name: "Save changes" }),
    );
    await waitFor(() =>
      expect(logLines()).toContain("could not update note: nope"),
    );
  });

  it("refreshes the token on demand", async () => {
    const user = makeUser();
    render(<Home />);
    await signIn(user);
    fireEvent.click(
      await screen.findByRole("button", { name: "Refresh token" }),
    );
    await waitFor(() => expect(logLines()).toContain("token refreshed"));
    expect(user.getIdToken).toHaveBeenCalledWith(true);
  });

  it("logs refresh failures", async () => {
    const user = makeUser({
      getIdToken: vi.fn(() => Promise.reject(new Error("dead"))),
    });
    render(<Home />);
    await signIn(user);
    fireEvent.click(
      await screen.findByRole("button", { name: "Refresh token" }),
    );
    await waitFor(() =>
      expect(logLines()).toContain("could not refresh token: dead"),
    );
  });

  it("signs out and clears notes", async () => {
    vi.mocked(listNotes).mockResolvedValue([makeNote()]);
    render(<Home />);
    await signIn();
    await screen.findByText("note-1");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(signOut).toHaveBeenCalled());
    await signOutListener();
    expect(
      screen.getByText("Not signed in - sign in below to take notes."),
    ).toBeInTheDocument();
  });
});

describe("anonymous upgrade", () => {
  it("links the account and reports success", async () => {
    render(<Home />);
    await signIn(makeUser({ email: null, isAnonymous: true }));
    expect(
      await screen.findByText(/Upgrade this anonymous account/),
    ).toBeInTheDocument();
    const link = screen.getByRole("button", { name: "Link account" });
    expect(link).toBeDisabled();
    signInFields();
    fireEvent.click(screen.getByRole("button", { name: "Link account" }));
    await waitFor(() =>
      expect(linkWithCredential).toHaveBeenCalledWith(
        expect.objectContaining({ uid: "u1" }),
        { email: "e@x.com", password: "pw" },
      ),
    );
    await waitFor(() =>
      expect(logLines()).toContain(
        "account linked - uid unchanged, notes preserved",
      ),
    );
  });

  it("logs link failures", async () => {
    linkWithCredential.mockRejectedValueOnce(new Error("in use"));
    render(<Home />);
    await signIn(makeUser({ email: null, isAnonymous: true }));
    signInFields();
    fireEvent.click(
      await screen.findByRole("button", { name: "Link account" }),
    );
    await waitFor(() =>
      expect(logLines()).toContain("could not link account: in use"),
    );
  });
});

describe("token status line", () => {
  function userExpiringIn(ms: number) {
    return makeUser({
      getIdTokenResult: vi.fn(() =>
        Promise.resolve({
          expirationTime: new Date(Date.now() + ms).toISOString(),
        }),
      ),
    });
  }

  it("shows expiry time for a healthy token", async () => {
    render(<Home />);
    await signIn(userExpiringIn(2 * HOUR));
    const line = await screen.findByText(/Token expires at.*remaining/);
    expect(line).toHaveClass("text-neutral-500");
    expect(line.textContent).toMatch(/\d+h \d+m \d+s remaining/);
  });

  it("warns and auto-refreshes inside the margin", async () => {
    const user = userExpiringIn(10 * 60 * 1000);
    render(<Home />);
    await signIn(user);
    const line = await screen.findByText(/remaining/);
    expect(line).toHaveClass("text-orange-500");
    await waitFor(() => expect(user.getIdToken).toHaveBeenCalledWith(true));
  });

  it("shows seconds-only durations", async () => {
    const user = userExpiringIn(45_000);
    render(<Home />);
    await signIn(user);
    const line = await screen.findByText(/remaining/);
    expect(line.textContent).toMatch(/- \d+s remaining/);
  });

  it("reports expired tokens in red", async () => {
    render(<Home />);
    await signIn(userExpiringIn(-5_000));
    const line = await screen.findByText(/Token expired/);
    expect(line).toHaveClass("text-red-500");
    expect(line.textContent).toMatch(/expired \d+s ago/);
  });

  it("shows the no-token line when expiry lookup fails", async () => {
    const user = makeUser({
      getIdTokenResult: vi.fn(() => Promise.reject(new Error("x"))),
    });
    render(<Home />);
    await signIn(user);
    expect(
      await screen.findByText("No active token - sign in to get one."),
    ).toBeInTheDocument();
  });

  it("drops the token line when auto-refresh fails", async () => {
    const user = makeUser({
      getIdToken: vi.fn(() => Promise.reject(new Error("net"))),
      getIdTokenResult: vi.fn(() =>
        Promise.resolve({
          expirationTime: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        }),
      ),
    });
    render(<Home />);
    await signIn(user);
    await waitFor(() => expect(user.getIdToken).toHaveBeenCalledWith(true));
    await waitFor(() =>
      expect(
        screen.getByText("No active token - sign in to get one."),
      ).toBeInTheDocument(),
    );
  });
});

describe("log behavior", () => {
  it("caps the log at 6 lines", async () => {
    signInWithEmailAndPassword.mockRejectedValue(new Error("x"));
    render(<Home />);
    await signOutListener();
    signInFields();
    const btn = screen.getByRole("button", { name: "Sign in" });
    for (let i = 0; i < 4; i++) {
      await waitFor(() => expect(btn).toBeEnabled());
      fireEvent.click(btn);
    }
    await waitFor(() => expect(logLines()).toHaveLength(6));
  });
});
