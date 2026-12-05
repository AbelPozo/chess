import { ChessBoard } from "../types/ChessBoard.js";

export class ChessController {

    constructor() {
        this.chessBoard = new ChessBoard();
        this.currentTurn = "white";
        this.pieceData = [];
        this.selectedSquare = null;
        this.possibleMoves = [];
        this.enPassantTarget = null;
        this.lastMoveStart = null;
        this.lastMoveEnd = null;
        this.moveHistory = [];

        this.capturedPieces = {
            white: [],
            black: []
        };

        this.UpdateCapturedPieces();

        this.kingMoved = {
            white: false,
            black: false
        };

        this.rookMoved = {
            white: {
                left: false,
                right: false
            },
            black: {
                left: false,
                right: false
            }
        };
    }
    
    async StartGame() {
        
        const response = await fetch("./data/pieces.json");
        this.pieceData = await response.json();

        this.chessBoard.CreateBoard();

        this.chessBoard.SetInitialPieces(this.pieceData);

        this.currentTurn = "white";

        this.selectedSquare = null;
        this.possibleMoves = [];
        this.enPassantTarget = null;
        this.lastMoveStart = null;
        this.lastMoveEnd = null;
        this.moveHistory = [];

        this.capturedPieces = {
            white: [],
            black: []
        };
        
        this.UpdateMoveHistory();

        this.kingMoved = {
            white: false,
            black: false
        };

        this.rookMoved = {
            white: {
                left: false,
                right: false
            },
            black: {
                left: false,
                right: false
            }
        };

        const boardElement = document.getElementById("board");
        this.chessBoard.RenderBoard(boardElement, (row, column) => {
            this.HandleSquareClick(row, column);
        }, this.selectedSquare, this.possibleMoves, this.lastMoveStart, this.lastMoveEnd);
    }

    HandleSquareClick(row, column) {

        if (
            this.IsCheckmate(this.currentTurn) ||
            this.IsStalemate(this.currentTurn)
        ) {
            return;
        }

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

            this.possibleMoves = this.possibleMoves.filter(move => {
                return this.IsMoveSafe(
                    row,
                    column,
                    move.row,
                    move.column,
                    piece.color
                );
            });

            let boardElement = document.getElementById("board");

            this.chessBoard.RenderBoard(boardElement, (row, column) => {
                this.HandleSquareClick(row, column);
            }, this.selectedSquare, this.possibleMoves, this.lastMoveStart, this.lastMoveEnd);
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

                this.possibleMoves = this.possibleMoves.filter(move => {
                    return this.IsMoveSafe(
                        row,
                        column,
                        move.row,
                        move.column,
                        destinationPiece.color
                    );
                });

                let boardElement = document.getElementById("board");

                this.chessBoard.RenderBoard(boardElement, (row, column) => {
                    this.HandleSquareClick(row, column);
                }, this.selectedSquare, this.possibleMoves, this.lastMoveStart, this.lastMoveEnd);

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

                let validMove;

                if (startRow === row && Math.abs(column - startColumn) === 2) {
                    
                    let side = column > startColumn ? "right" : "left";

                    validMove = this.CanCastle(selectedPiece.color, side);
                } else {

                    validMove = this.IsValidKingMove(
                        startRow,
                        startColumn,
                        row,
                        column
                    );
                }

                let pathClear = this.IsPathClear(
                    startRow,
                    startColumn,
                    row,
                    column
                );

                let safeMove = this.IsKingMoveSafe(
                    startRow,
                    startColumn,
                    row,
                    column,
                    selectedPiece.color
                );

                if (validMove === false || pathClear === false || safeMove === false) {
                    this.selectedSquare = null;
                    return;
                }
            }

            let  safeMove = this.IsMoveSafe(
                startRow,
                startColumn,
                row,
                column,
                selectedPiece.color
            );

            if (safeMove === false) {
                this.selectedSquare = null;
                this.possibleMoves = [];

                let boardElement = document.getElementById("board");
                this.chessBoard.RenderBoard(boardElement, (row, column) => {
                    this.HandleSquareClick(row, column);
                }, this.selectedSquare, this.possibleMoves, this.lastMoveStart, this.lastMoveEnd);

                return;
            }

            let capturedPiece = destinationPiece;

            if (
                selectedPiece.type === "pawn" &&
                startColumn !== column &&
                destinationPiece === null &&
                this.enPassantTarget !== null &&
                this.enPassantTarget.row === row &&
                this.enPassantTarget.column === column
            ) {
                let direction = selectedPiece.color === "white" ? -1 : 1;

                capturedPiece = this.chessBoard.board[row - direction][column];

                this.chessBoard.board[row - direction][column] = null;
            }

            if (capturedPiece !== null) {
                this.capturedPieces[selectedPiece.color].push(capturedPiece);
            }

            this.UpdateCapturedPieces();

            this.lastMoveStart = {
                row: startRow,
                column: startColumn
            };

            this.lastMoveEnd = {
                row: row,
                column: column
            };

            let isEnPassant =
                selectedPiece.type === "pawn" &&
                startColumn !== column &&
                destinationPiece === null &&
                this.enPassantTarget !== null &&
                this.enPassantTarget.row === row &&
                this.enPassantTarget.column === column;
            
            let castling = "";

            if (selectedPiece.type === "king" && Math.abs(column - startColumn) === 2) {
                castling = column > startColumn ? "O-O" : "O-O-O";
            }

            this.moveHistory.push({
                color: selectedPiece.color,
                piece: selectedPiece.type,
                startRow: startRow,
                startColumn: startColumn,
                endRow: row,
                endColumn: column,
                capture: destinationPiece !== null || isEnPassant,
                castling: castling
            });

            this.UpdateMoveHistory();

            this.chessBoard.board[row][column] = selectedPiece;

            this.chessBoard.board[startRow][startColumn] = null;

            if (
                selectedPiece.type === "pawn" &&
                Math.abs(row - startRow) === 2
            ) {
                this.enPassantTarget = {
                    row: (startRow + row) / 2,
                    column: column
                };
            } else {
                this.enPassantTarget = null;
            }

            if (
                selectedPiece.type === "king" &&
                Math.abs(column - startColumn) === 2
            ) {
                let rookStartColumn = column > startColumn ? 7 : 0;
                let rookEndColumn = column > startColumn ? 5 : 3;

                this.chessBoard.board[startRow][rookEndColumn] = 
                this.chessBoard.board[startRow][rookStartColumn];

                this.chessBoard.board[startRow][rookStartColumn] = null;
            }

            if (selectedPiece.type === "king") {
                this.kingMoved[selectedPiece.color] = true;
            }

            if (selectedPiece.type === "rook") {

                if (startColumn === 0) {
                    this.rookMoved[selectedPiece.color].left = true;
                }

                if (startColumn === 7) {
                    this.rookMoved[selectedPiece.color].right = true;
                }
            }

            this.selectedSquare = null;

            this.possibleMoves = [];

            let message = document.getElementById("message");

            if (this.currentTurn === "white") {
                this.currentTurn = "black";
            } else {
                this.currentTurn = "white";
            }

            let lastMove = this.moveHistory[this.moveHistory.length - 1];

            if (this.IsCheckmate(this.currentTurn)) {
                lastMove.checkmate = true;

                message.textContent = "¡Jaque mate! Ganan las " + 
                    (this.currentTurn === "white" ? "negras" : "blancas");

            } else if (this.IsStalemate(this.currentTurn)) {

                message.textContent = "¡Tablas por ahogado!";

            } else if (this.IsKingInCheck(this.currentTurn)) {
                lastMove.check = true;

                message.textContent = "¡Jaque!";

            } else if (this.currentTurn === "white") {
                message.textContent = "Turno de las blancas";

            } else {
                message.textContent = "Turno de las negras";
            }

            this.UpdateMoveHistory();

            let boardElement = document.getElementById("board");

            this.chessBoard.RenderBoard(boardElement, (row, column) => {
                this.HandleSquareClick(row, column);
            }, this.selectedSquare, this.possibleMoves, this.lastMoveStart, this.lastMoveEnd);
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

        if (
            columnDifference === 1 &&
            rowDifference === direction &&
            this.enPassantTarget !== null &&
            this.enPassantTarget.row === endRow &&
            this.enPassantTarget.column === endColumn
        ) {
            return true;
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

        if (this.enPassantTarget !== null) {

            if (
                this.enPassantTarget.row === row + direction &&
                Math.abs(this.enPassantTarget.column - column) === 1
            ) {
                moves.push({
                    row: this.enPassantTarget.row,
                    column: this.enPassantTarget.column
                });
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

    CanCastle(color, side) {

        let row = color === "white" ? 7 : 0;

        console.log("Enroque", color, side);
        console.log("Rey: ", this.chessBoard.board[row][4]);
        console.log("Torre: ", this.chessBoard.board[row][side === "right" ? 7 : 0]);
        console.log("Casillas: ",
            this.chessBoard.board[row][1],
            this.chessBoard.board[row][2],
            this.chessBoard.board[row][3],
        );

        if (this.kingMoved[color]) {
            return false;
        }

        if (this.rookMoved[color][side]) {
            return false;
        }

        let king = this.chessBoard.board[row][4];

        if (king === null || king.type !== "king" || king.color !== color) {
            return false;
        }

        let rookColumn = side === "right" ? 7 : 0;
        let rook = this.chessBoard.board[row][rookColumn];

        if (rook === null || rook.type !== "rook" || rook.color !== color) {
            return false;
        }

        let start = side === "right" ? 5 : 1;
        let end = side === "right" ? 6 : 3;

        for (let column = start; column <= end; column++) {
            console.log("Comprobando columna:", column, 
                this.chessBoard.board[row][column]);

            if (this.chessBoard.board[row][column] !== null) {
                console.log("Casilla ocupada:", column);
                return false;
            }
        }

        let attackingColor = color === "white" ? "black" : "white";

        if (this.IsSquareAttacked(row, 4, attackingColor)) {
            return false;
        }

        let kingPath = side === "right" ? [5, 6] : [3, 2];

        for (let column of kingPath) {
            if (this.IsSquareAttacked(row, column, attackingColor)) {
                return false;
            }
        }

        console.log("Enroque permitido:", color, side);

        return true;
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

                    let kingColor = this.chessBoard.board[row][column].color;

                    if (this.IsKingMoveSafe(row, column, newRow, newColumn, kingColor)) {
                        moves.push({ row: newRow, column: newColumn });
                    }
                }
            }
        }

        if (this.CanCastle(
            this.chessBoard.board[row][column].color,
            "right"
        )) {
            moves.push({ row: row, column: 6 });
        }

        if (this.CanCastle(
            this.chessBoard.board[row][column].color,
            "left"
        )) {
            moves.push({ row: row, column: 2 });
        }

        return moves;
    }

    IsSquareAttacked(row, column, attackingColor) {

        let direction = attackingColor === "white" ? -1 : 1;

        let pawnRow = row - direction;

        for (let colOffset of [-1, 1]) {
            let pawnColumn = column + colOffset;

            if (this.IsInsideBoard(pawnRow, pawnColumn)) {
                let piece = this.chessBoard.board[pawnRow][pawnColumn];

                if (piece !== null && 
                    piece.type === "pawn" && 
                    piece.color === attackingColor) {
                    return true;
                }
            }
        }

        let knightMoves = [
            [-2, -1],[-2, 1],
            [-1, -2],[-1, 2],
            [1, -2],[1, 2],
            [2, -1],[2, 1]
        ];

        for (let move of knightMoves) {
            let knightRow = row + move[0];
            let knightColumn = column + move[1];

            if (this.IsInsideBoard(knightRow, knightColumn)) {
                let piece = this.chessBoard.board[knightRow][knightColumn];

                if (piece !== null && 
                    piece.type === "knight" && 
                    piece.color === attackingColor) {
                    return true;
                }
            }
        }

        let bishopDirections = [
            [-1, -1],[-1, 1],
            [1, -1],[1, 1]
        ];

        for (let direction of bishopDirections) {
            let bishopRow = row + direction[0];
            let bishopColumn = column + direction[1];

            while (this.IsInsideBoard(bishopRow, bishopColumn)) {
                let piece = this.chessBoard.board[bishopRow][bishopColumn];

                if (piece !== null) {
                    if (piece.type === "bishop" && 
                        piece.color === attackingColor) {
                        return true;
                    }

                    break;
                }

                bishopRow += direction[0];
                bishopColumn += direction[1];
            }
        }

        let rookDirections = [
            [-1, 0],[1, 0],
            [0, -1],[0, 1]
        ];

        for (let direction of rookDirections) {
            let rookRow = row + direction[0];
            let rookColumn = column + direction[1];

            while (this.IsInsideBoard(rookRow, rookColumn)) {
                let piece = this.chessBoard.board[rookRow][rookColumn];

                if (piece !== null) {
                    if (piece.type === "rook" && 
                        piece.color === attackingColor) {
                        return true;
                    }

                    break;
                }

                rookRow += direction[0];
                rookColumn += direction[1];
            }
        }

        let queenDirections = [
        [-1, -1], [-1, 1],
        [1, -1], [1, 1],
        [-1, 0], [1, 0],
        [0, -1], [0, 1]
        ];

        for (let direction of queenDirections) {
            let queenRow = row + direction[0];
            let queenColumn = column + direction[1];

            while (this.IsInsideBoard(queenRow, queenColumn)) {
                let piece = this.chessBoard.board[queenRow][queenColumn];

                if (piece !== null) {
                    if (piece.type === "queen" && 
                        piece.color === attackingColor) {
                        return true;
                    }

                    break;
                }

                queenRow += direction[0];
                queenColumn += direction[1];
            }
        }

        let kingDirections = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],          [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];

        for (let direction of kingDirections) {
            let kingRow = row + direction[0];
            let kingColumn = column + direction[1];

            if (this.IsInsideBoard(kingRow, kingColumn)) {
                let piece = this.chessBoard.board[kingRow][kingColumn];

                if (piece !== null && 
                    piece.type === "king" && 
                    piece.color === attackingColor) {
                    return true;
                }
            }
        }

        return false;
    }

    IsKingMoveSafe(startRow, startColumn, endRow, endColumn, kingColor) {

        let king = this.chessBoard.board[startRow][startColumn];
        let destinationPiece = this.chessBoard.board[endRow][endColumn];

        this.chessBoard.board[startRow][startColumn] = null;
        this.chessBoard.board[endRow][endColumn] = king;

        let attackingColor = kingColor === "white" ? "black" : "white";

        let isAttacked = this.IsSquareAttacked(
            endRow, 
            endColumn, 
            attackingColor
        );

        this.chessBoard.board[startRow][startColumn] = king;
        this.chessBoard.board[endRow][endColumn] = destinationPiece;

        return !isAttacked;
    }

    IsMoveSafe(startRow, startColumn, endRow, endColumn, pieceColor) {

        let piece = this.chessBoard.board[startRow][startColumn];
        let destinationPiece = this.chessBoard.board[endRow][endColumn];

        this.chessBoard.board[startRow][startColumn] = null;
        this.chessBoard.board[endRow][endColumn] = piece;

        let kingRow = -1;
        let kingColumn = -1;

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {
                let currentPiece = this.chessBoard.board[row][column];

                if (currentPiece !== null && 
                    currentPiece.type === "king" && 
                    currentPiece.color === pieceColor) {
                    kingRow = row;
                    kingColumn = column;
                }
            }
        }

        let attackingColor = pieceColor === "white" ? "black" : "white";

        let isAttacked = this.IsSquareAttacked(
            kingRow, 
            kingColumn, 
            attackingColor
        );

        this.chessBoard.board[startRow][startColumn] = piece;
        this.chessBoard.board[endRow][endColumn] = destinationPiece;

        return !isAttacked;
    }

    HasLegalMoves(color) {

        let previousTurn = this.currentTurn;

        this.currentTurn = color;

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {
                
                let piece = this.chessBoard.board[row][column];

                if (piece !== null && piece.color === color) {

                    let moves = [];

                    if (piece.type === "pawn") {
                        moves = this.GetPawnMoves(row, column);
                    }

                    if (piece.type === "knight") {
                        moves = this.GetKnightMoves(row, column);
                    }

                    if (piece.type === "bishop") {
                        moves = this.GetBishopMoves(row, column);
                    }
                    
                    if (piece.type === "rook") {
                        moves = this.GetRookMoves(row, column);
                    }

                    if (piece.type === "queen") {
                        moves = this.GetQueenMoves(row, column);
                    }

                    if (piece.type === "king") {
                        moves = this.GetKingMoves(row, column);
                    }

                    for (let move of moves) {

                        let safeMove;

                        if (piece.type === "king") {
                            safeMove = this.IsKingMoveSafe(
                                row,
                                column,
                                move.row,
                                move.column,
                                color
                            );
                        } else {
                            safeMove = this.IsMoveSafe(
                                row,
                                column,
                                move.row,
                                move.column,
                                color
                            );
                        }

                        if (safeMove) {
                            this.currentTurn = previousTurn;
                            return true;
                        }
                    }
                }
            }
        }

        this.currentTurn = previousTurn;

        return false;
    }

    IsCheckmate(color) {

        if (this.IsKingInCheck(color) && this.HasLegalMoves(color) === false) {
            return true;
        }

        return false;
    }

    IsStalemate(color) {

        if (
            this.IsKingInCheck(color) === false &&
            this.HasLegalMoves(color) === false
        ) {
            return true;
        }

        return false;
    }

    IsKingInCheck(kingColor) {

        let kingRow = -1;
        let kingColumn = -1;

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {
                let piece = this.chessBoard.board[row][column];

                if (piece !== null &&
                    piece.type === "king" &&
                    piece.color === kingColor) {
                    kingRow = row;
                    kingColumn = column;
                }
            }
        }

        let attackingColor = kingColor === "white" ? "black" : "white";

        return this.IsSquareAttacked(
            kingRow, 
            kingColumn, 
            attackingColor
        );
    }

    UpdateCapturedPieces() {
        let whiteCaptures = document.getElementById("white-captured");
        let blackCaptures = document.getElementById("black-captured");

        const values = {
            pawn: 1,
            knight: 3,
            bishop: 3,
            rook: 5,
            queen: 9
        };

        const order = {
            pawn: 1,
            knight: 2,
            bishop: 3,
            rook: 4,
            queen: 5
        };

        let whiteScore = this.capturedPieces.white.reduce(
            (total, piece) => total + (values[piece.type] || 0), 0
        );

        let blackScore = this.capturedPieces.black.reduce(
            (total, piece) => total + (values[piece.type] || 0), 0
        );

        let difference = whiteScore - blackScore;

        whiteCaptures.innerHTML =
            "Capturadas por blancas:" +
            (difference > 0 ? " +" + difference : "");

        blackCaptures.innerHTML =
            "Capturadas por negras:" +
            (difference < 0 ? " +" + Math.abs(difference) : "");

        for (let color of ["white", "black"]) {
            let container = color === "white" ? whiteCaptures : blackCaptures;

            let pieces = [...this.capturedPieces[color]];

            pieces.sort((a, b) => order[a.type] - order[b.type]);

            for (let piece of pieces) {
                let image = document.createElement("img");

                image.src = "./resources/images/" + piece.image;
                image.alt = piece.color + " " + piece.type;
                image.classList.add("captured-piece");

                container.appendChild(image);
            }
        }
    }
    
    UpdateMoveHistory() {

        let movesList = document.getElementById("moves-list");

        movesList.innerHTML = "";

        for (let i = 0; i < this.moveHistory.length; i++) {

            let move = this.moveHistory[i];

            let symbol = "";

            if (move.piece === "knight") symbol = move.color === "white" ? "♘" : "♞";
            if (move.piece === "bishop") symbol = move.color === "white" ? "♗" : "♝";
            if (move.piece === "rook") symbol = move.color === "white" ? "♖" : "♜";
            if (move.piece === "queen") symbol = move.color === "white" ? "♕" : "♛";
            if (move.piece === "king") symbol = move.color === "white" ? "♔" : "♚";

            let endColumn = String.fromCharCode(97 + move.endColumn);
            let endRow = 8 - move.endRow;

            let captureSymbol = move.capture ? "x" : "";

            let notation;

            if (move.castling !== "") {
                notation = move.castling;
            } else {
                notation = symbol + captureSymbol + endColumn + endRow;
            }

            if (move.checkmate) {
                notation += "#";
            } else if (move.check) {
                notation += "+";
            }

            let listItem = document.createElement("span");

            if (i % 2 === 0) {
                listItem.textContent = (Math.floor(i / 2) + 1) + ". " + notation + " ";
            } else {
                listItem.textContent = notation + " ";
            }

            movesList.appendChild(listItem);

            movesList.scrollTop = movesList.scrollHeight;
        }
    }
}