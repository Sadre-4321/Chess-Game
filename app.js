const express = require('express');
const socket = require('socket.io');
const http = require('http');
const { Chess } = require('chess.js');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socket(server);

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

let rooms = {}; // multiple rooms handle karne ke liye

app.get('/', (req, res) => {
  res.render('index', { title: 'Chess Game' });
});

io.on('connection', (uniquesocket) => {
  console.log(' New user connected');

  // Create Room
  uniquesocket.on('createRoom', (roomId) => {
    if (!rooms[roomId]) {
      rooms[roomId] = {
        chess: new Chess(),
        players: {},
      };
      uniquesocket.join(roomId);
      rooms[roomId].players.white = uniquesocket.id;
      uniquesocket.emit('roomCreated', roomId);
      console.log(`Room ${roomId} created`);
    }
  });

  // Join Room
  uniquesocket.on('joinRoom', (roomId) => {
    if (rooms[roomId]) {
      uniquesocket.join(roomId);
      rooms[roomId].players.black = uniquesocket.id;
      io.to(roomId).emit('startGame', roomId);
      console.log(`User joined Room ${roomId}`);
    } else {
      uniquesocket.emit('errorMessage', 'Room not found!');
    }
  });

  // Handle Moves
  uniquesocket.on('move', ({ roomId, move }) => {
    try {
      const game = rooms[roomId].chess;
      const result = game.move(move);
      if (result) {
        io.to(roomId).emit('move', move);
        io.to(roomId).emit('boardState', game.fen());
      }
    } catch (err) {
      console.log(err);
    }
  });

  // New Game
  uniquesocket.on('newGame', (roomId) => {
    if (rooms[roomId]) {
      rooms[roomId].chess.reset();
      io.to(roomId).emit('boardState', rooms[roomId].chess.fen());
    }
  });

  // Disconnect
  uniquesocket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

server.listen(3000, () => {
  console.log('Server is running on port 3000');
});
