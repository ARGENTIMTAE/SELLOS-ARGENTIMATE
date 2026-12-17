import { test } from "node:test";
import assert from "node:assert/strict";
import { sugerencia } from "../lib/mail.mjs";
test("detecta errores de tipeo en el mail", () => {
  assert.equal(sugerencia("asheu@gmaio.com"), "asheu@gmail.com");
  assert.equal(sugerencia("ana@hotmial.com"), "ana@hotmail.com");
  assert.equal(sugerencia("ana@gmail.com"), null);
  assert.equal(sugerencia("ana@argentimate.com"), null);
});
