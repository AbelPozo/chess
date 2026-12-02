import { ChessBoard } from "../types/ChessBoard.js";

export class ChessController {

    constructor() {
        this.chessBoard = new ChessBoard();
        this.currentTurn = "white";
        this.pieceData = [];
        this.selectedSquare = null;
        this.possibleMoves = [];
    }
    
    async StartGame() {
        
        const response = await fetch("./data/pieces.json");
        this.pieceData = await response.json();

        this.chessBoard.CreateBoard();

        this.chessBoard.SetInitialPieces(this.pieceData);

        this.currentTurn = "white";

        const boardElement = document.getElementById("board");
        this.chessBoard.RenderBoard(boardElement, (row, column) => {
            this.HandleSquareClick(row, column);
        }, this.selectedSquare, this.possibleMoves);
    }

    HandleSquareClick(row, column) {

        let piece = this.chessBoard.board[row][column];

        if (this.selectedSquare === null) {

            if (piece === null) {
                return;
            }

            if (piece.color !== this.currentTurn) {
                return;
            }

            this.selectedSquare = { row, column };
            this.possibleMoves = [];

            console.log("Pieza seleccionada:", piece.type);

            if (piece.type === "knight") {
                this.possibleMoves = this.GetKnightMoves(row, column);
            }

            if (piece.type === "bishop") {
                this.possibleMoves = this.GetBishopMoves(row, column);
            }

            if (piece.type === "rook") {
                this.possibleMoves = this.GetRookMoves(row, column);
            }

            if (piece.type === "queen") {
                this.possibleMoves = this.GetQueenMoves(row, column);
            }

            if (piece.type === "king") {
                this.possibleMoves = this.GetKingMoves(row, column);
            }

            if (piece.type === "pawn") {
                this.possibleMoves = this.GetPawnMoves(row, column);
            }

            let boardElement = document.getElementById("board");

            this.chessBoard.RenderBoard(boardElement, (row, column) => {
                this.HandleSquareClick(row, column);
            }, this.selectedSquare, this.possibleMoves);
        } else {
            
            let startRow = this.selectedSquare.row;
            let startColumn = this.selectedSquare.column;

            let selectedPiece = this.chessBoard.board[startRow][startColumn];

            let destinationPiece = this.chessBoard.board[row][column];

            if (destinationPiece !== null && destinationPiece.color === this.currentTurn) {
                this. selectedSquare = { row, column };

                this.possibleMoves = [];

                if (destinationPiece.type === "knight") {
                    this.possibleMoves = this.GetKnightMoves(row, column);
                }

                if (destinationPiece.type === "bishop") {
                    this.possibleMoves = this.GetBishopMoves(row, column);
                }

                if (destinationPiece.type === "rook") {
                    this.possibleMoves = this.GetRookMoves(row, column);
                }

                if (destinationPiece.type === "queen") {
                    this.possibleMoves = this.GetQueenMoves(row, column);
                }

                if (destinationPiece.type === "king") {
                    this.possibleMoves = this.GetKingMoves(row, column);
                }

                if (destinationPiece.type === "pawn") {
                    this.possibleMoves = this.GetPawnMoves(row, column);
                }
                
                let boardElement = document.getElementById("board");

                this.chessBoard.RenderBoard(boardElement, (row, column) => {
                    this.HandleSquareClick(row, column);
                }, this.selectedSquare, this.possibleMoves);

                return;
            }

            if (selectedPiece.type === "pawn") {

                let validMove = this.IsValidPawnMove(
                    selectedPiece,
                    startRow,
                    startColumn,
                    row,
                    column
                );

                if (validMove === false) {
                    this.selectedSquare = null;
                    return;
                }
            }

            if (selectedPiece.type === "knight") {

                let validMove = this.IsValidKnightMove(
                    startRow,
                    startColumn,
                    row,
                    column
                );

                if (validMove === false) {
                    this.selectedSquare = null;
                    return;
                }
            }

            if (selectedPiece.type === "bishop") {

                let validMove = this.IsValidBishopMove(
                    startRow,
                    startColumn,
                    row,
                    column
                );

                if (validMove === false || this.IsPathClear(
                    startRow,
                    startColumn,
                    row,
                    column
                ) === false) {
                    this.selectedSquare = null;
                    return;
                }
            }

            if (selectedPiece.type === "rook") {

                let validMove = this.IsValidRookMove(
                    startRow,
                    startColumn,
                    row,
                    column
                );

                if (validMove === false || this.IsPathClear(
                    startRow,
                    startColumn,
                    row,
                    column
                ) === false) {
                    this.selectedSquare = null;
                    return;
                }
            }

            if (selectedPiece.type === "queen") {

                let validMove = this.IsValidQueenMove(
                    startRow,
                    startColumn,
                    row,
                    column
                );

                if (validMove === false || this.IsPathClear(
                    startRow,
                    startColumn,
                    row,
                    column
                ) === false) {
                    this.selectedSquare = null;
                    return;
                }
            }

            if (selectedPiece.type === "king") {

                let validMove = this.IsValidKingMove(
                    startRow,
                    startColumn,
                    row,
                    column
                );

                let pathClear = this.IsPathClear(
                    startRow,
                    startColumn,
                    row,
                    column
                );

                if (validMove === false || pathClear === false) {
                    this.selectedSquare = null;
                    return;
                }
            }

            this.chessBoard.board[row][column] = selectedPiece;

            this.chessBoard.board[startRow][startColumn] = null;

            this.selectedSquare = null;

            this.possibleMoves = [];

            if (this.currentTurn === "white") {
                this.currentTurn = "black";
            } else {
                this.currentTurn = "white";

                document.getElementById("message").textContent = "Turno de las blancas";
            }

            let message = document.getElementById("message");

            if (this.currentTurn === "white") {
                message.textContent = "Turno de las blancas";
            } else {
                message.textContent = "Turno de las negras"
            }

            let boardElement = document.getElementById("board");

            this.chessBoard.RenderBoard(boardElement, (row, column) => {
                this.HandleSquareClick(row, column);
            }, this.selectedSquare, this.possibleMoves);
        }
    }

    IsValidPawnMove(piece, startRow, startColumn, endRow, endColumn) {

        let direction = piece.color === "white" ? -1 : 1;

        let initialRow = piece.color === "white" ? 6 : 1;

        let rowDifference = endRow -startRow;
        let columnDifference = Math.abs(endColumn - startColumn);

        if (columnDifference === 0) {

            if (this.chessBoard.board[endRow][endColumn] !== null) {
                return false;
            }

            if (rowDifference === direction) {
                return true;
            }

            if (startRow === initialRow && rowDifference === direction * 2) {
                let middleRow = startRow + direction;

                if (this.chessBoard.board[middleRow][startColumn] === null) {
                    return true;
                }
            }
        }

        if (columnDifference === 1 && rowDifference === direction) {

            let destinationPiece = this.chessBoard.board[endRow][endColumn];

            if (destinationPiece !== null && destinationPiece.color !== piece.color) {
                return true;
            }
        }

        return false;
    }

    IsValidKnightMove(startRow, startColumn, endRow, endColumn) {

        let rowDifference = Math.abs(endRow - startRow);
        let columnDifference = Math.abs(endColumn - startColumn);

        if (
            (rowDifference === 2 && columnDifference === 1) ||
            (rowDifference === 1 && columnDifference === 2)
        ) {
            return true;
        }

        return false;
    }

    IsValidBishopMove(startRow, startColumn, endRow, endColumn) {

        let rowDifference = Math.abs(endRow - startRow);
        let columnDifference = Math.abs(endColumn - startColumn);

        if (rowDifference === columnDifference) {
            return true;
        }

        return false;
    }

    IsValidRookMove(startRow, startColumn, endRow, endColumn) {

        if (startRow === endRow || startColumn === endColumn) {
            return true;
        }

        return false;
    }

    IsValidQueenMove(startRow, startColumn, endRow, endColumn) {

        let bishopMove = this.IsValidBishopMove(
            startRow,
            startColumn,
            endRow,
            endColumn
        );

        let rookMove = this.IsValidRookMove(
            startRow,
            startColumn,
            endRow,
            endColumn
        );

        return bishopMove || rookMove;
    }

    IsValidKingMove(startRow, startColumn, endRow, endColumn) {

        let rowDifference = Math.abs(endRow - startRow);
        let columnDifference = Math.abs(endColumn - startColumn);

        if (rowDifference <= 1 && columnDifference <= 1) {
            return true;
        }

        return false;
    }

    IsPathClear(startRow, startColumn, endRow, endColumn) {

        let rowDirection = Math.sign(endRow - startRow);
        let columnDirection = Math.sign(endColumn -startColumn);

        let currentRow = startRow + rowDirection;
        let currentColumn = startColumn + columnDirection;

        while (currentRow !== endRow || currentColumn !== endColumn) {

            if (this.chessBoard.board[currentRow][currentColumn] !== null) {
                return false;
            }

            currentRow += rowDirection;
            currentColumn += columnDirection;
        }

        return true;
    }

    IsInsideBoard(row, column) {

        if (
            row >= 0 &&
            row < 8 &&
            column >= 0 &&
            column < 8
        ) {
            return true;
        }

        return false;
    }

    GetKnightMoves(row, column) {

        console.log("Prueba del caballo:", row, column);

        let moves = [];

        let possibleMoves = [
            [-2, -1],
            [-2, 1],
            [-1, -2],
            [-1, 2],
            [1, -2],
            [1, 2],
            [2, -1],
            [2, 1]
        ];

        for (let move of possibleMoves) {

            let newRow = row + move[0];
            let newColumn = column + move[1];

            if (this.IsInsideBoard(newRow, newColumn)) {

                let destinationPiece = this.chessBoard.board[newRow][newColumn];

                if (
                    destinationPiece === null ||
                    destinationPiece.color !== this.currentTurn
                ) {
                    moves.push({ row: newRow, column: newColumn });
                }
            }
        }

        console.log("Movimientos posibles:", moves);

        return moves;
    }

    GetPawnMoves(row, column) {

        let moves = [];

        let direction = this.chessBoard.board[row][column].color === "white" ? -1 : 1;

        let nextRow = row + direction;

        if (
            this.IsInsideBoard(nextRow, column) &&
            this.chessBoard.board[nextRow][column] === null
        ) {
            moves.push({ row: nextRow, column: column });

            if (
                (direction === -1 && row === 6) ||
                (direction === 1 && row === 1)
            ) {

                let twoStepsRow = row + (direction * 2);
                
                if (this.chessBoard.board[twoStepsRow][column] === null) {
                    moves.push({ row: twoStepsRow, column: column });
                }
            }
        }

        for (let colOffset of [-1, 1]) {

            let diagonalColumn = column + colOffset;

            if (this.IsInsideBoard(nextRow, diagonalColumn)) {

                let diagonalPiece = this.chessBoard.board[nextRow][diagonalColumn];

                if (
                    diagonalPiece !== null &&
                    diagonalPiece.color !== this.currentTurn
                ) {
                    moves.push({
                        row: nextRow,
                        column: diagonalColumn
                    });
                }
            }
        }

        return moves;
    }

    GetBishopMoves(row, column) {

        let moves = [];

        let directions = [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1]
        ];

        for (let direction of directions) {

            let newRow = row + direction[0];
            let newColumn = column + direction[1];

            while (this.IsInsideBoard(newRow, newColumn)) {

                let destinationPiece = this.chessBoard.board[newRow][newColumn];

                if (destinationPiece === null) {

                    moves.push({ 
                        row: newRow, 
                        column: newColumn 
                    });
                } else {

                    if (destinationPiece.color !== this.currentTurn) {
                        moves.push({ 
                            row: newRow, 
                            column: newColumn 
                        });
                    }

                    break;
                }

                newRow += direction[0];
                newColumn += direction[1];
            }
        }

        return moves;
    }

    GetRookMoves(row, column) {

        let moves = [];

        let directions = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1]
        ];

        for (let direction of directions) {

            let newRow = row + direction[0];
            let newColumn = column + direction[1];

            while (this.IsInsideBoard(newRow, newColumn)) {

                let destinationPiece = this.chessBoard.board[newRow][newColumn];

                if (destinationPiece === null) {

                    moves.push({ 
                        row: newRow, 
                        column: newColumn 
                    });
                } else {

                    if (destinationPiece.color !== this.currentTurn) {
                        moves.push({ 
                            row: newRow, 
                            column: newColumn 
                        });
                    }

                    break;
                }

                newRow += direction[0];
                newColumn += direction[1];
            }
        }

        return moves;
    }
    
    GetQueenMoves(row, column) {

        let bishopMoves = this.GetBishopMoves(row, column);
        let rookMoves = this.GetRookMoves(row, column);

        let moves = bishopMoves.concat(rookMoves);

        return moves;
    }

    GetKingMoves(row, column) {

        let moves = [];

        let directions = [
            [-1, -1],
            [-1, 0],
            [-1, 1],
            [0, -1],
            [0, 1],
            [1, -1],
            [1, 0],
            [1, 1]
        ];

        for (let direction of directions) {

            let newRow = row + direction[0];
            let newColumn = column + direction[1];

            if (this.IsInsideBoard(newRow, newColumn)) {

                let destinationPiece = this.chessBoard.board[newRow][newColumn];

                if (
                    destinationPiece === null ||
                    destinationPiece.color !== this.currentTurn
                ) {

                    moves.push({ 
                        row: newRow, 
                        column: newColumn 
                    });
               
                }
            }
        }

        return moves;
    }
}