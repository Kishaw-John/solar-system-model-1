import { PLANETS } from "../solar-system/planetData";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

assert(PLANETS.length === 8, "必须包含八大行星");
assert(PLANETS.map((planet) => planet.id).join(",") === "mercury,venus,earth,mars,jupiter,saturn,uranus,neptune", "行星顺序必须正确");
for (let index = 1; index < PLANETS.length; index += 1) {
  assert(PLANETS[index]!.orbitRadius > PLANETS[index - 1]!.orbitRadius, "轨道半径必须逐级增大");
}
assert(PLANETS.find((planet) => planet.id === "jupiter")!.radius > PLANETS.find((planet) => planet.id === "earth")!.radius, "木星必须明显大于地球");
assert(PLANETS.find((planet) => planet.id === "saturn")!.radius > PLANETS.find((planet) => planet.id === "mars")!.radius, "土星必须明显大于火星");

console.log("project smoke tests passed");
