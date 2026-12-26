// The weather where the character is, on the strip.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { loadAddon } = require('./client');
const { decodeStrip } = require('./decode');

const DIR = path.join(__dirname, '..', 'TwinmapForever');

function told(before) {
  const addon = loadAddon(DIR);
  if (before) addon.lua(before);
  addon.fire('PLAYER_LOGIN');
  addon.fire('PLAYER_ENTERING_WORLD');
  addon.run(10);
  const last = () => {
    const block = addon.plain().map(decodeStrip).filter((b) => b && b.section === 'weather').at(-1);
    return block && JSON.parse(block.text);
  };
  return { addon, last };
}

test('the weather goes out by kind and strength, and again when it changes', () => {
  const { addon, last } = told('WEATHER = { type = 1, intensity = 0.72 } C_Weather = { GetCurrentWeather = function() return WEATHER end }');
  assert.deepEqual(last(), { k: 'rain', i: 0.7 });
  addon.lua('WEATHER = { type = 0, intensity = 0 }');
  addon.run(5);
  assert.deepEqual(last(), { k: 'clear', i: 0 });
  addon.lua('WEATHER = { type = 9, intensity = 3 }');
  addon.run(5);
  assert.deepEqual(last(), { k: 'other', i: 1 }, 'a kind not known yet');
});

test('a game that tells no weather, or fails: nothing is sent', () => {
  assert.equal(told().last(), undefined);
  assert.equal(told('C_Weather = { GetCurrentWeather = function() error("no") end }').last(), undefined);
  assert.equal(told('C_Weather = { GetCurrentWeather = function() return {} end }').last(), undefined);
});
