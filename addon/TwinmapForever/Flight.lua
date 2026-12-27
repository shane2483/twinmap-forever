-- The flight the character is on, from flight master to flight master: the app draws the way it flies.
-- Section "flight": { on = 1, n = { node, ... } } in the air, n the game's numbers of the flight points (TaxiNodes) in the
--   order they are flown over, left out when the flight was not seen to begin (a /reload on the way); {} once landed.
local _, ns = ...

local Try, Num = ns.Try, ns.Num
local nodeAt, current = {}, nil -- the flight master's map as last open: slot -> node, and the node it stands at
local picked, out

local function Scan()
  local map = Num(Try(GetTaxiMapID))
  local nodes = map and C_TaxiMap and Try(C_TaxiMap.GetAllTaxiNodes, map)
  if type(nodes) ~= "table" or #nodes == 0 then return end
  nodeAt, current = {}, nil
  for _, node in ipairs(nodes) do
    local slot, id = Num(node.slotIndex), Num(node.nodeID)
    if slot and id then
      nodeAt[slot] = id
      if Try(TaxiNodeGetType, slot) == "CURRENT" then current = id end
    end
  end
end

-- Every point flown over when the game tells them; else the two ends, and the app finds the way between.
local function Pick(slot)
  Scan()
  local to = nodeAt[slot]
  if not (to and current) then picked = nil return end
  local way = { current }
  for hop = 1, Num(Try(GetNumRoutes, slot)) or 0 do
    local id = nodeAt[Num(Try(TaxiGetNodeSlot, slot, hop, false)) or 0]
    if not id then way = { current } break end
    way[#way + 1] = id
  end
  if way[#way] ~= to then way = { current, to } end
  picked = way
end

local f = CreateFrame("Frame")
f:RegisterEvent("TAXIMAP_OPENED")
f:SetScript("OnEvent", function() pcall(Scan) end)
if hooksecurefunc and TakeTaxiNode then hooksecurefunc("TakeTaxiNode", function(slot) pcall(Pick, slot) end) end

ns.sections[#ns.sections + 1] = { name = "flight", period = 1, build = function()
  if Try(UnitOnTaxi, "player") == true then
    if not (out and out.on) then out = { on = 1, n = picked } end
  elseif out and out.on then
    out, picked = {}, nil
  end
  return out
end }
