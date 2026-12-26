-- The weather where the character is, as the game tells it (C_Weather, the build of Forever documents it). The game tells
-- it for no other place.
-- Section "weather": { k = "clear", "rain", "snow", "sandstorm" or "other", i = how strong, 0 to 1 }.
local _, ns = ...

local KINDS = { [0] = "clear", [1] = "rain", [2] = "snow", [3] = "sandstorm", [4] = "other" } -- Enum.WeatherType
local STEP = 0.05 -- the strength comes and goes little by little: told in steps, not at each change

local Try, Num = ns.Try, ns.Num

ns.sections[#ns.sections + 1] = { name = "weather", period = 2, build = function()
  local info = C_Weather and Try(C_Weather.GetCurrentWeather)
  if type(info) ~= "table" then return end
  local kind = Num(info.type)
  if not kind then return end
  local strength = math.max(0, math.min(1, Num(info.intensity) or 0))
  return { k = KINDS[kind] or "other", i = math.floor(strength / STEP + 0.5) * STEP }
end }
