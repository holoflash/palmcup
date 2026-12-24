import { expect, test } from "vite-plus/test";
import { template_to_sprite } from "../palmcup";

test("Converts single row templates correctly", () => {
  const sprite = template_to_sprite(`0123456789abcdef`);
  expect(sprite).toStrictEqual([[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]);
});

test("Creates a new row for each newline after a row of characters", () => {
  const sprite = template_to_sprite(
    `

    012345678
    9abcdef

    `,
  );
  expect(sprite).toStrictEqual([
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, 12, 13, 14, 15],
  ]);
});

test("Ignores illegal and misplaced whitespace", () => {
  const sprite = template_to_sprite(
    `

          012  345678
    9 a bcd   ef
    `,
  );
  expect(sprite).toStrictEqual([
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, 12, 13, 14, 15],
  ]);
});

test("Converts non-palette symbols to -1 ", () => {
  const sprite = template_to_sprite(
    `

          012 x 345678
    9 a b§cd   ef.
    `,
  );
  expect(sprite).toStrictEqual([
    [0, 1, 2, -1, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, -1, 12, 13, 14, 15, -1],
  ]);
});

test("Works with non-template strings", () => {
  const sprite = template_to_sprite("012  345678\n9 a bcd   \nef");
  expect(sprite).toStrictEqual([
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, 12, 13],
    [14, 15],
  ]);
});
