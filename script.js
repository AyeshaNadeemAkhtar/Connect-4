function Gameboard() {
  const rows = 6;
  const columns = 7;
  const board = [];
  let isActive = true;

  for (let i = 0; i < rows; i++) {
    board[i] = [];
    for (let j = 0; j < columns; j++) {
      board[i].push(Cell());
    }
  }

  const getBoard = () => board;

  /* CHANGE CONFIRMED */
  const setGameStatus = (trueOrFalse) => isActive = trueOrFalse;
  
  /* CHANGE DOUBT */
  const dropToken = (column, player) => {
    if (isActive === false) return;
    
    const availableCells = board.filter((row) => row[column].getValue() === 0).map(row => row[column]);

    if (!availableCells.length) return;

    const lowestRow = availableCells.length - 1;
    board[lowestRow][column].addToken(player);
    

    /* CHANGE */
    return lowestRow;
  };

  const printBoard = () => {
    const boardWithCellValues = board.map((row) => row.map((cell) => cell.getValue())) /* CONFUSION */
    console.log(boardWithCellValues); /* REMOVE LATER */
  };

  /* CHANGE CONFIRMED */
  return { getBoard, dropToken, printBoard, setGameStatus };
}

function Cell() {
  let value = 0;

  /* CHANGE DOUBT */
  let color = "green";

  const addColor = function (colorGiven) {
    color = colorGiven;
  }

  const getColor = () => color;

  const addToken = (player) => {
    value = player;
  };

  const getValue = () => value;

  /* CHANGE DOUBT */
  return {
    addToken,
    getValue,
    addColor,
    getColor
  };
}

function GameController(
  playerOneName = "Player One",
  playerTwoName = "Player Two"
) {
  const board = Gameboard();

  /* CHANGE DOUBT */
  const players = [
    {
      name: playerOneName,
      token: 1,
      color: "green"
    },
    {
      name: playerTwoName,
      token: 2,
      color: "red"
    }
  ];

  let activePlayer = players[0];

  const switchPlayerTurn = () => {
    activePlayer = activePlayer === players[0] ? players[1] : players[0];
  };
  const getActivePlayer = () => activePlayer;

  const resetGame = () => {
    resetBoard(board.getBoard());
    board.setGameStatus(true);
    activePlayer = players[0];
  }

  const printNewRound = () => {
    board.printBoard();
    console.log(`${getActivePlayer().name}'s turn.`);
  };

  const playRound = (column) => {
   
    const rawBoard = board.getBoard();

    console.log(
      `Dropping ${getActivePlayer().name}'s token into column ${column}...`
    );
   
    const lowestRowOfColumn = board.dropToken(column, getActivePlayer().token);

    if (lowestRowOfColumn !== undefined ) {
      board.getBoard()[lowestRowOfColumn][column].addColor(getActivePlayer().color);
    }

    /*  This is where we would check for a winner and handle that logic,
        such as a win message. */
          if (checkWin(rawBoard, lowestRowOfColumn, column, getActivePlayer().token)) {
            winningScreen(getActivePlayer().name);
            /* CHANGE  CONFIRMED YEAH */
            board.setGameStatus(false);
            return;
          }
          else if (isBoardFull(board.getBoard())) {
            winningScreen("It's a Tie. No one");
           
            board.setGameStatus(false);
            return;
          }




    switchPlayerTurn();
    printNewRound();
  };

  printNewRound();

  return {
    playRound,
    getActivePlayer,
    getBoard: board.getBoard, /* CONFUSION */
    resetGame
  };
}

function ScreenController(playerOneName, playerTwoName) {

  const game = GameController(playerOneName, playerTwoName);

  const boardDiv = document.querySelector('.board');

  const updateScreen = () => {
    // clear the board
    boardDiv.textContent = "";

    // get the newest version of the board and player turn
    const board = game.getBoard();
    const activePlayer = game.getActivePlayer();

  
    // Render board squares
    board.forEach(row => {
      row.forEach((cell, index) => {
        // Anything clickable should be a button!!
        const cellButton = document.createElement("button");
        cellButton.classList.add("cell");
        // Create a data attribute to identify the column
        // This makes it easier to pass into our `playRound` function 
        cellButton.dataset.column = index
       
        if (cell.getValue() === 0) {
          cellButton.style.backgroundColor = "white";
        }
        else
        {
          cellButton.style.backgroundColor = cell.getColor();
        }
        /* CHANGE DOUBT */
    
        boardDiv.appendChild(cellButton);
      })
    })
  }

  // Add event listener for the board
  function clickHandlerBoard(e) {
    const selectedColumn = e.target.dataset.column;
    // Make sure I've clicked a column and not the gaps in between
    if (!selectedColumn) return;
    
    game.playRound(parseInt(selectedColumn));
    updateScreen();
  }
  boardDiv.addEventListener("click", clickHandlerBoard);

  // Initial render
  updateScreen();

 
  const playAgainButton = document.querySelector(".play-again");
  playAgainButton.addEventListener("click", () => {
   game.resetGame();
   document.querySelector(".winnerScreen").classList.add("hidden");
    updateScreen();
    
  });

  // We don't need to return anything from this module because everything is encapsulated inside this screen controller.
}


document.querySelector(".start").addEventListener("click", () => {
  const playerOneName = document.querySelector("#player-1").value;
  const playerTwoName = document.querySelector("#player-2").value;

  ScreenController(playerOneName, playerTwoName)
});


function checkWin(board, row, col, player) {
  const directions = [
    [0, 1],   // right
    [1, 0],   // down
    [1, 1],   // down-right
    [1, -1]   // down-left
  ];

  const inBounds = (r, c) => r >= 0 && r < board.length && c >= 0 && c < board[0].length;

  for (let [dr, dc] of directions) {
    let count = 1; // anchor piece

    // forward direction
    let r = row + dr, c = col + dc;
    while (inBounds(r, c) && board[r][c].getValue() === player) {
      count++;
      r += dr;
      c += dc;
    }

    // backward direction
    r = row - dr; c = col - dc;
    while (inBounds(r, c) && board[r][c].getValue() === player) {
      count++;
      r -= dr;
      c -= dc;
    }

    if (count >= 4) return true; // win found
  }

  return false; // no win
}

function isBoardFull(board) {
  return board.every(row => row.every(cell => cell.getValue() !== 0));
}

function winningScreen(winnerPlayer) {
  const winner = document.querySelector(".winner");
  winner.textContent = winnerPlayer +  " " + "Wins!";
  document.querySelector(".winnerScreen").classList.remove("hidden");

  
  
}



function resetBoard(board) {
  board.forEach(row => {
    row.forEach(cell => {
      cell.addToken(0);
    });
  });
}
