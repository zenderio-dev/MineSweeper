const SIZE = 12;
const MINES = 20;

const boardEl = document.getElementById("board");
const mineCountEl = document.getElementById("mine-count");
const statusEl = document.getElementById("status");

mineCountEl.textContent = MINES;

let cells = [];
let firstClickDone = false;
let gameOver = false;
let revealedCount = 0;
let focusedRow = 0;
let focusedCol = 0;

function createBoard() {
  cells = [];
  boardEl.innerHTML = "";
  for (let r = 0; r < SIZE; r++) {
    const row = [];
    for (let c = 0; c < SIZE; c++) {
      const div = document.createElement("div");
      div.classList.add("cell");
      div.dataset.row = r;
      div.dataset.col = c;

      div.addEventListener("click", () => handleOpen(r, c));
      div.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        handleFlag(r, c);
      });

      boardEl.appendChild(div);

      row.push({
        row: r,
        col: c,
        el: div,
        mine: false,
        revealed: false,
        flagged: false,
        number: 0
      });
    }
    cells.push(row);
  }

  focusedRow = 0;
  focusedCol = 0;
  updateFocus();
}

function placeMines(exceptRow, exceptCol) {
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);

    if ((r === exceptRow && c === exceptCol) || cells[r][c].mine) continue;

    cells[r][c].mine = true;
    placed++;
  }

  // посчитать цифры
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (cells[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
            if (cells[nr][nc].mine) count++;
          }
        }
      }
      cells[r][c].number = count;
    }
  }
}

function handleOpen(r, c) {
  if (gameOver) return;

  const cell = cells[r][c];

  if (!firstClickDone) {
    placeMines(r, c);
    firstClickDone = true;
  }

  revealCell(r, c);

  checkWin();
}

function revealCell(r, c) {
  const cell = cells[r][c];
  if (cell.revealed || cell.flagged) return;

  cell.revealed = true;
  cell.el.classList.add("revealed");

  if (cell.mine) {
    cell.el.classList.add("mine");
    cell.el.textContent = "💣";
    endGame(false);
    return;
  }

  revealedCount++;

  if (cell.number > 0) {
    cell.el.textContent = cell.number;
    cell.el.classList.add("cell-" + cell.number);
  } else {
    // открыть соседей (DFS/рекурсия)
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
          if (!cells[nr][nc].mine) {
            revealCell(nr, nc);
          }
        }
      }
    }
  }
}

function handleFlag(r, c) {
  if (gameOver) return;
  const cell = cells[r][c];
  if (cell.revealed) return;

  cell.flagged = !cell.flagged;
  if (cell.flagged) {
    cell.el.classList.add("flagged");
    cell.el.textContent = "🚩";
  } else {
    cell.el.classList.remove("flagged");
    cell.el.textContent = "";
  }
}

function endGame(won) {
  gameOver = true;
  statusEl.textContent = won ? "Победа!" : "Проигрыш!";
  // показать все мины при проигрыше
  if (!won) {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const cell = cells[r][c];
        if (cell.mine) {
          cell.el.classList.add("revealed", "mine");
          cell.el.textContent = "💣";
        }
      }
    }
  }
}

function checkWin() {
  const totalSafe = SIZE * SIZE - MINES;
  if (revealedCount === totalSafe && !gameOver) {
    endGame(true);
  }
}

function updateFocus() {
  // удалить подсветку со всех
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      cells[r][c].el.classList.remove("focused");
    }
  }
  cells[focusedRow][focusedCol].el.classList.add("focused");
}

// управление с клавиатуры
boardEl.addEventListener("keydown", (e) => {
  if (gameOver) return;

  switch (e.key) {
    case "ArrowUp":
      if (focusedRow > 0) focusedRow--;
      updateFocus();
      e.preventDefault();
      break;
    case "ArrowDown":
      if (focusedRow < SIZE - 1) focusedRow++;
      updateFocus();
      e.preventDefault();
      break;
    case "ArrowLeft":
      if (focusedCol > 0) focusedCol--;
      updateFocus();
      e.preventDefault();
      break;
    case "ArrowRight":
      if (focusedCol < SIZE - 1) focusedCol++;
      updateFocus();
      e.preventDefault();
      break;
    case " ":
    case "Enter":
      if (e.ctrlKey) {
        handleFlag(focusedRow, focusedCol);
      } else {
        handleOpen(focusedRow, focusedCol);
      }
      e.preventDefault();
      break;
  }
});

boardEl.addEventListener("click", () => {
  boardEl.focus();
});

createBoard();
boardEl.focus();
