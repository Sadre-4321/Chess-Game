const socket = io();
const chess = new Chess();
const boardElement = document.querySelector(".chessboard");

let roomId = null;
let mode = null; // "online" or "local"
let draggedPiece = null;
let sourceSquare = null;

// Mode Switch
function showMode(selected) {
  mode = selected;
  document.getElementById("onlineMode").classList.add("hidden");
  document.getElementById("localMode").classList.add("hidden");
  document.getElementById(selected + "Mode").classList.remove("hidden");
}

// Online Mode
function createRoom() {
  roomId = document.getElementById("roomIdInput").value;
  socket.emit("createRoom", roomId);
}
socket.on("roomCreated", (id) => {
  alert(`Room ${id} created! Share this ID to invite friend.`);
});

function joinRoom() {
  roomId = document.getElementById("roomIdInput").value;
  socket.emit("joinRoom", roomId);
}
socket.on("startGame", (id) => {
  document.getElementById("gameArea").classList.remove("hidden");
  renderBoard();
});

socket.on("boardState", (fen) => {
  chess.load(fen);
  renderBoard();
});

socket.on("move", (move) => {
  chess.move(move);
  renderBoard();
});

// Local Mode
function startLocalGame() {
  document.getElementById("gameArea").classList.remove("hidden");
  chess.reset();
  renderBoard();
}

// Reset/New Game
function newGame() {
  if (mode === "online") {
    socket.emit("newGame", roomId);
  } else {
    chess.reset();
    renderBoard();
  }
}

// Render Board
const renderBoard = () => {
  const board = chess.board();
  boardElement.innerHTML = "";
  board.forEach((row, rowIndex) => {
    row.forEach((square, colIndex) => {
      const squareElement = document.createElement("div");
      squareElement.classList.add("square", (rowIndex + colIndex) % 2 === 0 ? "light" : "dark");
      squareElement.dataset.row = rowIndex;
      squareElement.dataset.col = colIndex;

      if (square) {
        const pieceElement = document.createElement("div");
        pieceElement.classList.add("piece");
        pieceElement.innerText = getPieceUnicode(square);
        pieceElement.draggable = true;

        pieceElement.addEventListener("dragstart", (e) => {
          draggedPiece = pieceElement;
          sourceSquare = { row: rowIndex, col: colIndex };
          e.dataTransfer.setData("text/plain", "");
        });

        pieceElement.addEventListener("dragend", () => {
          draggedPiece = null;
          sourceSquare = null;
        });

        squareElement.appendChild(pieceElement);
      }

      squareElement.addEventListener("dragover", (e) => e.preventDefault());
      squareElement.addEventListener("drop", (e) => {
        e.preventDefault();
        if (draggedPiece) {
          const targetSquare = {
            row: parseInt(squareElement.dataset.row),
            col: parseInt(squareElement.dataset.col),
          };
          handleMove(sourceSquare, targetSquare);
        }
      });

      boardElement.appendChild(squareElement);
    });
  });
};

const handleMove = (source, target) => {
  const move = {
    from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
    to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
    promotion: "q",
  };

  if (mode === "online") {
    socket.emit("move", { roomId, move });
  } else {
    chess.move(move);
    renderBoard();
  }
};

const getPieceUnicode = (piece) => {
  const map = {
    P: "♙", R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔",
    p: "♟", r: "♜", n: "♞", b: "♝", q: "♛", k: "♚",
  };
  return map[piece.type === piece.type.toLowerCase() ? piece.type : piece.type.toUpperCase()] || "";
};
