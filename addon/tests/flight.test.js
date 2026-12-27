// The flight the character is on, on the strip.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { loadAddon } = require('./client');
const { decodeStrip } = require('./decode');

const DIR = path.join(__dirname, '..', 'TwinmapForever');

function enter(before) {
  const addon = loadAddon(DIR, { before });
  addon.fire('PLAYER_LOGIN');
  addon.fire('PLAYER_ENTERING_WORLD');
  addon.run(6);
  return addon;
}
const told = (addon) => {
  const block = addon.plain().map(decodeStrip).filter((b) => b && b.section === 'flight').at(-1);
  return block && JSON.parse(block.text);
};

test('nothing before the first flight; in the air, that it flies; landed, that it is over', () => {
  const addon = enter();
  assert.equal(told(addon), undefined);
  addon.lua('GAME.taxi = true');
  addon.run(4);
  assert.deepEqual(told(addon), { on: 1 }, 'not seen to begin: no points');
  addon.lua('GAME.taxi = nil');
  addon.run(4);
  assert.deepEqual(told(addon), []);
});

test('the points flown over, from the click at the flight master to the landing', () => {
  const addon = enter(`
    HOOKS = {}
    function hooksecurefunc(name, fn) if type(name) == "string" then HOOKS[name] = fn end end
    function TakeTaxiNode() end
    function GetNumRoutes(slot) return slot == 3 and 2 or 0 end
    function TaxiGetNodeSlot(slot, hop, from) return from and hop or hop + 1 end`);
  const open = 'GAME.taxi = { map = 1415, nodes = { { 2, 1, "CURRENT" }, { 6, 2, "REACHABLE" }, { 8, 3, "REACHABLE" }, { 14, 9, "REACHABLE" } } }';
  const fly = (slot) => {
    addon.lua(open);
    addon.fire('TAXIMAP_OPENED');
    addon.lua(`HOOKS.TakeTaxiNode(${slot}) GAME.taxi = true`);
    addon.run(4);
  };
  fly(3);
  assert.deepEqual(told(addon), { on: 1, n: [2, 6, 8] });
  addon.lua('GAME.taxi = nil');
  addon.run(4);
  assert.deepEqual(told(addon), []);
  fly(9);
  assert.deepEqual(told(addon), { on: 1, n: [2, 14] }, 'no stops told: its two ends');
});
