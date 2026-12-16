import { describe, expect, it } from "vitest";
import { mentionPayload, mentionsInText, readMentions, splitMentions } from "./mentions";

describe("mentionPayload", () => {
  it("keeps only members other than the sender", () => {
    expect(
      mentionPayload({ memberIds: ["a", "b", "c"], senderId: "a", mentions: ["b", "a", "x", "b"], all: false }),
    ).toEqual({ mentions: ["b"] });
  });

  it("drops tag all in a group of one", () => {
    expect(mentionPayload({ memberIds: ["a"], senderId: "a", mentions: [], all: true })).toEqual({});
    expect(mentionPayload({ memberIds: ["a", "b"], senderId: "a", mentions: [], all: true })).toEqual({ mention_all: true });
  });
});

describe("mentionsInText", () => {
  const picked = new Map([
    ["b", "Raka"],
    ["c", "Alya Putri"],
  ]);

  it("keeps tags still in the text and forgets deleted ones", () => {
    expect(mentionsInText("hai @Raka, cek ya", picked, ["semua"])).toEqual({ all: false, ids: ["b"] });
    expect(mentionsInText("hai @alya putri", picked, ["semua"])).toEqual({ all: false, ids: ["c"] });
    expect(mentionsInText("hai @Rakai", picked, ["semua"])).toEqual({ all: false, ids: [] });
  });

  it("finds tag all", () => {
    expect(mentionsInText("@semua rapat jam 7", picked, ["semua", "everyone"]).all).toBe(true);
    expect(mentionsInText("email@semua.id", picked, ["semua"]).all).toBe(false);
  });
});

describe("readMentions and splitMentions", () => {
  it("reads a payload safely", () => {
    expect(readMentions({ mentions: ["a", 3], mention_all: true })).toEqual({ all: true, ids: ["a"] });
    expect(readMentions(null)).toEqual({ all: false, ids: [] });
  });

  it("splits text into tags and plain parts", () => {
    expect(splitMentions("hai @Raka dan @semua!", ["Raka", "semua"])).toEqual([
      { text: "hai ", tag: false },
      { text: "@Raka", tag: true },
      { text: " dan ", tag: false },
      { text: "@semua", tag: true },
      { text: "!", tag: false },
    ]);
  });
});
