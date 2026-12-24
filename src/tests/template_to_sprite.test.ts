import { expect, test } from "vite-plus/test";
import { template_to_sprite } from "../palmcup";

test("Converts single row templates correctly", () => {
  const sprite = template_to_sprite(`0123456789abcdef`);
  expect(sprite).toStrictEqual([[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]);
});

test("Converts multiple row templates correctly", () => {
  const sprite = template_to_sprite(
    `
    012345678
    9abcdef
    `,
  );
  // TODO: Fails because of trailing newline!
  expect(sprite).toStrictEqual([
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, 12, 13, 14, 15],
  ]);
});
