const SVG_NS = "http://www.w3.org/2000/svg";

const COLOURS = [
    "#ff0000",
    "#00ff00",
    "#0000ff",
    "#ffff00",
    "#00ffff",
    "#ff00ff",
    "#ff8800",
    "#88ff00",
    "#00ff88",
    "#0088ff",
    "#8800ff",
    "#ff0088",
    "#880000",
    "#008800",
    "#000088",
    "#888800",
    "#008888",
    "#880088",
    "#884400",
    "#448800",
    "#008844",
    "#004488",
    "#440088",
    "#880044",
];

function clearCalculations() {
  const list = document.getElementById("calculationList");
  list.innerHTML = "";
}


function addCalculation(str) {
  const list = document.getElementById("calculationList");
  let listItem = document.createElement("li");
  listItem.textContent = str;
  list.appendChild(listItem);
  return listItem;
}

function findIntegerMultiple(n) {
  function greatestCommonDivisor(a, b) {
    if (!b) {
      return a;
    }
    return greatestCommonDivisor(b, a % b);
  }
  let factor = 1;
  while (n % 1 != 0) {
    n *= 10;
    factor *= 10;
  }
  let gcd = greatestCommonDivisor(n, factor);
  n /= gcd;
  factor /= gcd;
  return n;
}

function visualise(gameTime, subTime, teamSize, players) {
  const svg = document.getElementById("substitutionTimeline");
  svg.innerHTML = "";

  const portionCount = Math.ceil(gameTime / subTime);
  const w = svg.clientWidth;
  const h = svg.clientHeight;
  const playerLineArea = (h-64) / teamSize;
  const playerLineWidth = Math.max(playerLineArea - 8, 8);

  for (let i = 0; i <= portionCount; i ++) {
    const t = i * (w - 64) / portionCount;
    const line = document.createElementNS(SVG_NS, "line");
    line.style = "stroke:black;stroke-width:2";
    line.setAttribute("x1", 32 + t);
    line.setAttribute("y1", 48);
    line.setAttribute("x2", 32 + t);
    line.setAttribute("y2", h - 8);
    svg.appendChild(line);
    const text = document.createElementNS(SVG_NS, "text");
    text.setAttribute("x", 24 + t);
    text.setAttribute("y", 32);
    text.setAttribute("fill", "black");
    text.textContent = `${i * subTime}`;
    svg.appendChild(text);
  }
  for (let i = 0; i < Math.min(portionCount, players.length); i ++) {
    players[i].forEach(function(p) {
      const x1 = i * (w - 64) / portionCount;
      const x2 = (i+1) * (w - 64) / portionCount;
      const line = document.createElementNS(SVG_NS, "line");
      const colour = COLOURS[p];
      line.style = `stroke:${colour};stroke-width:${playerLineWidth}`;
      line.setAttribute("x1", 32 + x1);
      line.setAttribute("y1", 60 + p * playerLineArea);
      line.setAttribute("x2", 32 + x2);
      line.setAttribute("y2", 60 + p * playerLineArea);
      svg.appendChild(line);
    });
  }
}

function generateSubstitutions(outfieldPlayersInGame, outfieldPlayersInTeam, portionCount) {
  const playerPortionCount = portionCount * outfieldPlayersInGame;
  const playerPortionsEach = playerPortionCount / outfieldPlayersInTeam;

  let playerPortions = [];
  for (let i = 0; i < outfieldPlayersInTeam; i ++) {
    playerPortions[i] = 0;
  }

  let players = [];
  for (let i = 0; i < portionCount; i ++) {
    players.push([]);
  }

  const playerGameProportion = Math.floor(playerPortionsEach) / portionCount;
  addCalculation(`Game Time Each: ${playerGameProportion * 100}%`);
  const teamInGameProportion = outfieldPlayersInGame / outfieldPlayersInTeam;
  addCalculation(`Proportion of Team in Game: ${teamInGameProportion*100}%`);

  for (let t = 0; t < Math.floor(portionCount); t ++) {
    let allocated = 0;
    for (let p = 0; p < outfieldPlayersInTeam; p ++) {
      if (playerPortions[p] < Math.floor(playerPortionsEach) && playerGameProportion < teamInGameProportion) {
        playerPortions[p] ++;
        players[t].push(p);
        allocated ++;
      }
      if (allocated >= outfieldPlayersInGame) break;
    }
    while (allocated < outfieldPlayersInGame) {
      let minPortions = playerPortions[0];
      let minPortionIndex = 0;
      for (let x = 0; x < playerPortions.length; x ++) {
        if (playerPortions[x] < minPortions && players[t].indexOf(x)===-1) {
          minPortions = playerPortions[x];
          minPortionIndex = x;
        }
      }
      playerPortions[minPortionIndex] ++;
      players[t].push(minPortionIndex);
      allocated ++;
    }
  }

  let result = addCalculation(`Player-Periods Each: ${playerPortionCount} ∕ ${outfieldPlayersInTeam} = ${playerPortionsEach}`);
  result.classList.add("important");

  return players;
}

function calculate() {
  clearCalculations();

  const outfieldPlayersInTeam = document.getElementById("outfieldPlayersOnTeam").value;
  const outfieldPlayersInGame = document.getElementById("outfieldPlayersInGame").value;
  const gameLength = document.getElementById("gameLength").value;
  const subTime = document.getElementById("subTime").value;

  const subCount = outfieldPlayersInTeam - outfieldPlayersInGame;
  const portionCount = gameLength / subTime;

  if (portionCount % 1 != 0) {
    document.getElementById("subTime").classList.add("invalid");
    document.getElementById("subTimeError").textContent = "Uneven substitution time.";
  } else {
    document.getElementById("subTime").classList.remove("invalid");
    document.getElementById("subTimeError").textContent = "";
  }

  const playerMinutes = gameLength * outfieldPlayersInGame;
  const playerPortionCount = portionCount * outfieldPlayersInGame;

  let playerMinutesEach = playerMinutes / outfieldPlayersInTeam;

  addCalculation(`Player-Minutes: ${gameLength} × ${outfieldPlayersInGame} = ${playerMinutes}`);
  addCalculation(`Player-Minutes Each: ${playerMinutes} ∕ ${outfieldPlayersInTeam} = ${playerMinutesEach}`);
  addCalculation(`Game Time Periods: ${gameLength} ∕ ${subTime} = ${portionCount}`);
  addCalculation(`Player-Periods: ${portionCount} × ${outfieldPlayersInGame} = ${playerPortionCount}`);

  let players = generateSubstitutions(outfieldPlayersInGame, outfieldPlayersInTeam, portionCount);

  visualise(gameLength, subTime, outfieldPlayersInTeam, players);

}

window.addEventListener("resize", calculate);

calculate();
