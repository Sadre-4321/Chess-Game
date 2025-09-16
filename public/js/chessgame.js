const socket = io();  // ab mera frontend jo haijo chalega fone pe ya desktop ab wo connected hai server se
const chess = new Chess();
const boardElement = document.querySelector(".chessboard");
let draggedPeice = null;
let sourceSquare = null;
let playerRole = null;


// now we create the some function name
const renderBoard = () => {
    const board = chess.board();  // isse meraa chess ke sare colun row dimentiton aa chuke hai 
    boardElement.innerHTML = "";  // isse mera av page khali dikhega 
    board.forEach((row, rowindex) => {
        row.forEach((square, squareindex) => {
            const squareElement = document.createElement("div");
            squareElement.classList.add("square",
                (rowindex + squareindex) % 2 === 0 ? "light" : "dark"
            );
            squareElement.dataset.row = rowindex;
            squareElement.dataset.col = squareindex;

            if (square) {
                const pieceElement = document.createElement("div");
                pieceElement.classList.add("piece", square.color === 'w' ? "white" : "black");

                pieceElement.innerText = getPeiceUnicode(square);
                pieceElement.draggable = playerRole === square.color; // ✅ ab lowercase match hoga

                pieceElement.addEventListener("dragstart", (e) => {
                    if (pieceElement.draggable) {
                        draggedPeice = pieceElement;
                        sourceSquare = { row: rowindex, col: squareindex };
                        e.dataTransfer.setData("text/plan", "");
                    }
                });

                pieceElement.addEventListener("dragend", (e) => {
                    draggedPeice = null;
                    sourceSquare = null;
                });

                squareElement.appendChild(pieceElement);
            }

            squareElement.addEventListener("dragover", function (e) {
                e.preventDefault();
            });

            squareElement.addEventListener("drop", function (e) {
                e.preventDefault();
                if (draggedPeice) {
                    const targetSource = {
                        row: parseInt(squareElement.dataset.row),
                        col: parseInt(squareElement.dataset.col)
                    };
                    handleMove(sourceSquare, targetSource);
                }
            });

            boardElement.appendChild(squareElement);
        });
    });

    if (playerRole === 'b') {
        boardElement.classList.add("flipped");
    } else {
        boardElement.classList.remove("flipped"); // ✅ "removed" → "remove"
    }
}



const handleMove = (source, target) => {
    const move = {
        from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion: 'q'
    };
    socket.emit("move", move)
}

const getPeiceUnicode = (piece) => {
    const pieceUnicode = {
        // White pieces (uppercase)
        P: "♙",
        R: "♖",
        N: "♘",
        B: "♗",
        Q: "♕",
        K: "♔",

        // Black pieces (lowercase)
        p: "♟",
        r: "♜",
        n: "♞",
        b: "♝",
        q: "♛",
        k: "♚"
    };
    return pieceUnicode[piece.color === "w" ? piece.type.toUpperCase() : piece.type] || "";
}


// ✅ yaha role lowercase bana diya
socket.on("playerRole", function (role) {
    playerRole = role.toLowerCase();
    renderBoard();
});

socket.on("spectatorRole", function () {
    playerRole = null;
    renderBoard();
});

socket.on("boardState", function (fen) {
    chess.load(fen);
    renderBoard();
})

socket.on("move", function (move) {
    chess.move(move);
    renderBoard();
})

renderBoard();



// testing socket emit
socket.emit('Hii');  // ye frontend se user hii masg bhejega backend ko 
socket.on('Hello , How are you', function () {
    console.log('masage recieved');
})
