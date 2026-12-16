import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify } from "node:crypto";
import { definicionClase, definicionObjeto, firmarJWT } from "../lib/wallet.mjs";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const cred = { issuerId: "3388000000012345678", client_email: "sellos@proyecto.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) };

test("clase con los 2 puntos de retiro", () => {
  const c = definicionClase(cred);
  assert.equal(c.id, "3388000000012345678.argentimate_sellos");
  assert.equal(c.merchantLocations.length, 2);
  assert.ok(c.merchantLocations.every((l) => l.latitude < -32 && l.longitude < -60));
});

test("tarjeta del cliente y firma del link", () => {
  const cli = { id: "abc", token: "tok123456789012", nombre: "Ana", telefono: "3415551234", sellos: [1, 2, 3, 4].map((i) => ({ id: "s" + i, estado: "ok", fecha: "2027-01-0" + i })), canjes: {} };
  const o = definicionObjeto(cred, cli);
  assert.equal(o.loyaltyPoints.balance.string, "4 / 5 sellos");
  assert.match(o.heroImage.sourceUri.uri, /tarjeta-4\.png$/);
  assert.match(o.textModulesData[0].body, /10% OFF/);
  const jwt = firmarJWT({ iss: cred.client_email, aud: "google", typ: "savetowallet", payload: { loyaltyObjects: [{ id: o.id, classId: o.classId }] } }, cred);
  const [h, b, s] = jwt.split(".");
  const v = createVerify("RSA-SHA256"); v.update(`${h}.${b}`);
  assert.ok(v.verify(publicKey, Buffer.from(s, "base64url")));
  assert.equal(JSON.parse(Buffer.from(b, "base64url")).typ, "savetowallet");
});
