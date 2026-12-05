import { ChessBoard } from "../types/ChessBoard.js";
import { ChessPiece } from "../types/ChessPiece.js";
import { SoundManager } from "../SoundManager.js";

export class ChessController {

    constructor() {
        this.chessBoard = new ChessBoard();

        this.soundManager = new SoundManager();

        this.currentTurn = "white";
        this.gameOver = false;

        this.pieceData = [];
        this.selectedSquare = null;
        this.possibleMoves = [];

        this.enPassantTarget = null;
        this.promotionPending = null;

        this.lastMoveStart = null;
        this.lastMoveEnd = null;

        this.moveHistory = [];
        this.positionCounts = {};

        this.capturedPieces = {
            white: [],
            black: []
        };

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

        this.mode = "local";
        this.playerColor = "white";
        this.aiColor = "black";
        this.difficulty = "medium";

        this.initialTime = 0;
        this.remainingTime = {
            white: 0,
            black: 0
        };

        this.clockInterval = null;
        this.lastClockUpdate = 0;
        this.aiThinking = false;
        this.aiTimeout = null;

        document.getElementById("end-screen").style.display = "none";
    }

    async StartGame(options = {}) {

        this.soundManager.Initialize();

        if (this.pieceData.length === 0) {
            const response = await fetch("./data/pieces.json");
            this.pieceData = await response.json();
        }

        this.StopGame();

        this.mode = options.mode || "local";
        this.difficulty = options.difficulty || "medium";

        this.playerColor = options.playerColor || "white";

        if (this.playerColor === "random") {
            this.playerColor = Math.random() < 0.5
                ? "white"
                : "black";
        }

        this.aiColor = this.playerColor === "white"
            ? "black"
            : "white";

        this.initialTime = Number(options.minutes) || 0;

        this.remainingTime = {
            white: this.initialTime * 60,
            black: this.initialTime * 60
        };

        this.chessBoard.CreateBoard();
        this.chessBoard.SetInitialPieces(this.pieceData);

        this.currentTurn = "white";
        this.gameOver = false;

        this.selectedSquare = null;
        this.possibleMoves = [];

        this.enPassantTarget = null;
        this.promotionPending = null;

        this.lastMoveStart = null;
        this.lastMoveEnd = null;

        this.moveHistory = [];
        this.positionCounts = {};

        this.capturedPieces = {
            white: [],
            black: []
        };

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

        document.getElementById("end-screen").style.display = "none";
        document.getElementById("promotion-menu").style.display = "none";

        this.UpdateCapturedPieces();
        this.UpdateMoveHistory();
        this.UpdateClocks();

        this.RegisterPosition();

        this.RenderCurrentBoard();

        this.UpdateTurnMessage();

        if (this.initialTime > 0) {
            this.StartClock();
        }

        if (
            this.mode === "computer" &&
            this.currentTurn === this.aiColor
        ) {
            this.ScheduleAIMove();
        }
    }

    StopGame() {

        if (this.clockInterval !== null) {
            clearInterval(this.clockInterval);
            this.clockInterval = null;
        }

        if (this.aiTimeout !== null) {
            clearTimeout(this.aiTimeout);
            this.aiTimeout = null;
        }

        this.aiThinking = false;
    }

    RenderCurrentBoard() {

        const boardElement = document.getElementById("board");

        this.chessBoard.RenderBoard(
            boardElement,
            (row, column) => {
                this.HandleSquareClick(row, column);
            },
            this.selectedSquare,
            this.possibleMoves,
            this.lastMoveStart,
            this.lastMoveEnd,
            this.GetCheckedKingSquare()
        );
    }

    IsInsideBoard(row, column) {

        return (
            row >= 0 &&
            row < 8 &&
            column >= 0 &&
            column < 8
        );
    }

    GetPieceMoves(row, column) {

        const piece = this.chessBoard.board[row][column];

        if (piece === null) {
            return [];
        }

        if (piece.type === "pawn") {
            return this.GetPawnMoves(row, column);
        }

        if (piece.type === "knight") {
            return this.GetKnightMoves(row, column);
        }

        if (piece.type === "bishop") {
            return this.GetBishopMoves(row, column);
        }

        if (piece.type === "rook") {
            return this.GetRookMoves(row, column);
        }

        if (piece.type === "queen") {
            return [
                ...this.GetBishopMoves(row, column),
                ...this.GetRookMoves(row, column)
            ];
        }

        if (piece.type === "king") {
            return this.GetKingMoves(row, column);
        }

        return [];
    }

    GetPawnMoves(row, column) {

        const moves = [];
        const piece = this.chessBoard.board[row][column];

        const direction = piece.color === "white" ? -1 : 1;
        const initialRow = piece.color === "white" ? 6 : 1;

        const nextRow = row + direction;

        if (
            this.IsInsideBoard(nextRow, column) &&
            this.chessBoard.board[nextRow][column] === null
        ) {

            moves.push({
                row: nextRow,
                column: column
            });

            const twoStepsRow = row + direction * 2;

            if (
                row === initialRow &&
                this.chessBoard.board[twoStepsRow][column] === null
            ) {
                moves.push({
                    row: twoStepsRow,
                    column: column
                });
            }
        }

        for (const offset of [-1, 1]) {

            const targetColumn = column + offset;

            if (!this.IsInsideBoard(nextRow, targetColumn)) {
                continue;
            }

            const target = this.chessBoard.board[nextRow][targetColumn];

            if (
                target !== null &&
                target.color !== piece.color &&
                target.type !== "king"
            ) {
                moves.push({
                    row: nextRow,
                    column: targetColumn
                });
            }

            if (
                this.enPassantTarget !== null &&
                this.enPassantTarget.row === nextRow &&
                this.enPassantTarget.column === targetColumn
            ) {
                moves.push({
                    row: nextRow,
                    column: targetColumn
                });
            }
        }

        return moves;
    }

    GetKnightMoves(row, column) {

        const moves = [];
        const piece = this.chessBoard.board[row][column];

        const offsets = [
            [-2, -1], [-2, 1],
            [-1, -2], [-1, 2],
            [1, -2], [1, 2],
            [2, -1], [2, 1]
        ];

        for (const [rowOffset, columnOffset] of offsets) {

            const newRow = row + rowOffset;
            const newColumn = column + columnOffset;

            if (!this.IsInsideBoard(newRow, newColumn)) {
                continue;
            }

            const target = this.chessBoard.board[newRow][newColumn];

            if (
                target === null ||
                (
                    target.color !== piece.color &&
                    target.type !== "king"
                )
            ) {
                moves.push({
                    row: newRow,
                    column: newColumn
                });
            }
        }

        return moves;
    }

    GetSlidingMoves(row, column, directions) {

        const moves = [];
        const piece = this.chessBoard.board[row][column];

        for (const [rowDirection, columnDirection] of directions) {

            let newRow = row + rowDirection;
            let newColumn = column + columnDirection;

            while (this.IsInsideBoard(newRow, newColumn)) {

                const target = this.chessBoard.board[newRow][newColumn];

                if (target === null) {

                    moves.push({
                        row: newRow,
                        column: newColumn
                    });

                } else {

                    if (
                        target.color !== piece.color &&
                        target.type !== "king"
                    ) {
                        moves.push({
                            row: newRow,
                            column: newColumn
                        });
                    }

                    break;
                }

                newRow += rowDirection;
                newColumn += columnDirection;
            }
        }

        return moves;
    }

    GetBishopMoves(row, column) {

        return this.GetSlidingMoves(row, column, [
            [-1, -1], [-1, 1],
            [1, -1], [1, 1]
        ]);
    }

    GetRookMoves(row, column) {

        return this.GetSlidingMoves(row, column, [
            [-1, 0], [1, 0],
            [0, -1], [0, 1]
        ]);
    }

    GetKingMoves(row, column) {

        const moves = [];
        const piece = this.chessBoard.board[row][column];

        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1], [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];

        for (const [rowOffset, columnOffset] of directions) {

            const newRow = row + rowOffset;
            const newColumn = column + columnOffset;

            if (!this.IsInsideBoard(newRow, newColumn)) {
                continue;
            }

            const target = this.chessBoard.board[newRow][newColumn];

            if (
                target !== null &&
                (
                    target.color === piece.color ||
                    target.type === "king"
                )
            ) {
                continue;
            }

            moves.push({
                row: newRow,
                column: newColumn
            });
        }

        if (this.CanCastle(piece.color, "right")) {
            moves.push({ row: row, column: 6 });
        }

        if (this.CanCastle(piece.color, "left")) {
            moves.push({ row: row, column: 2 });
        }

        return moves;
    }

    IsSquareAttacked(row, column, attackingColor) {

        const pawnDirection = attackingColor === "white" ? -1 : 1;
        const pawnRow = row - pawnDirection;

        for (const offset of [-1, 1]) {

            const pawnColumn = column + offset;

            if (!this.IsInsideBoard(pawnRow, pawnColumn)) {
                continue;
            }

            const piece = this.chessBoard.board[pawnRow][pawnColumn];

            if (
                piece !== null &&
                piece.type === "pawn" &&
                piece.color === attackingColor
            ) {
                return true;
            }
        }

        const knightOffsets = [
            [-2, -1], [-2, 1],
            [-1, -2], [-1, 2],
            [1, -2], [1, 2],
            [2, -1], [2, 1]
        ];

        for (const [rowOffset, columnOffset] of knightOffsets) {

            const r = row + rowOffset;
            const c = column + columnOffset;

            if (!this.IsInsideBoard(r, c)) {
                continue;
            }

            const piece = this.chessBoard.board[r][c];

            if (
                piece !== null &&
                piece.type === "knight" &&
                piece.color === attackingColor
            ) {
                return true;
            }
        }

        const directions = [
            [-1, -1, "diagonal"],
            [-1, 1, "diagonal"],
            [1, -1, "diagonal"],
            [1, 1, "diagonal"],
            [-1, 0, "straight"],
            [1, 0, "straight"],
            [0, -1, "straight"],
            [0, 1, "straight"]
        ];

        for (const [rowDirection, columnDirection, type] of directions) {

            let r = row + rowDirection;
            let c = column + columnDirection;
            let distance = 1;

            while (this.IsInsideBoard(r, c)) {

                const piece = this.chessBoard.board[r][c];

                if (piece !== null) {

                    if (piece.color === attackingColor) {

                        if (
                            piece.type === "queen" ||
                            (
                                type === "diagonal" &&
                                piece.type === "bishop"
                            ) ||
                            (
                                type === "straight" &&
                                piece.type === "rook"
                            ) ||
                            (
                                distance === 1 &&
                                piece.type === "king"
                            )
                        ) {
                            return true;
                        }
                    }

                    break;
                }

                r += rowDirection;
                c += columnDirection;
                distance++;
            }
        }

        return false;
    }

    FindKing(color) {

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {

                const piece = this.chessBoard.board[row][column];

                if (
                    piece !== null &&
                    piece.type === "king" &&
                    piece.color === color
                ) {
                    return { row, column };
                }
            }
        }

        return null;
    }

    IsKingInCheck(color) {

        const king = this.FindKing(color);

        if (king === null) {
            return false;
        }

        const enemy = color === "white" ? "black" : "white";

        return this.IsSquareAttacked(
            king.row,
            king.column,
            enemy
        );
    }

    CanCastle(color, side) {

        const row = color === "white" ? 7 : 0;

        if (this.kingMoved[color]) {
            return false;
        }

        if (this.rookMoved[color][side]) {
            return false;
        }

        const king = this.chessBoard.board[row][4];

        if (
            king === null ||
            king.type !== "king" ||
            king.color !== color
        ) {
            return false;
        }

        const rookColumn = side === "right" ? 7 : 0;
        const rook = this.chessBoard.board[row][rookColumn];

        if (
            rook === null ||
            rook.type !== "rook" ||
            rook.color !== color
        ) {
            return false;
        }

        const emptyColumns = side === "right"
            ? [5, 6]
            : [1, 2, 3];

        for (const column of emptyColumns) {
            if (this.chessBoard.board[row][column] !== null) {
                return false;
            }
        }

        const enemy = color === "white" ? "black" : "white";

        if (this.IsSquareAttacked(row, 4, enemy)) {
            return false;
        }

        const kingPath = side === "right" ? [5, 6] : [3, 2];

        for (const column of kingPath) {
            if (this.IsSquareAttacked(row, column, enemy)) {
                return false;
            }
        }

        return true;
    }

    IsMoveSafe(startRow, startColumn, endRow, endColumn, color) {

        const board = this.chessBoard.board;

        const piece = board[startRow][startColumn];
        const target = board[endRow][endColumn];

        if (
            piece === null ||
            (
                target !== null &&
                target.type === "king"
            )
        ) {
            return false;
        }

        const isEnPassant =
            piece.type === "pawn" &&
            startColumn !== endColumn &&
            target === null &&
            this.enPassantTarget !== null &&
            this.enPassantTarget.row === endRow &&
            this.enPassantTarget.column === endColumn;

        let capturedPawn = null;
        let capturedPawnRow = -1;

        if (isEnPassant) {

            const direction = piece.color === "white" ? -1 : 1;

            capturedPawnRow = endRow - direction;
            capturedPawn = board[capturedPawnRow][endColumn];

            if (
                capturedPawn === null ||
                capturedPawn.type !== "pawn" ||
                capturedPawn.color === color
            ) {
                return false;
            }

            board[capturedPawnRow][endColumn] = null;
        }

        const isCastling =
            piece.type === "king" &&
            Math.abs(endColumn - startColumn) === 2;

        let rook = null;
        let rookStart = -1;
        let rookEnd = -1;

        if (isCastling) {

            rookStart = endColumn > startColumn ? 7 : 0;
            rookEnd = endColumn > startColumn ? 5 : 3;

            rook = board[startRow][rookStart];

            board[startRow][rookStart] = null;
            board[startRow][rookEnd] = rook;
        }

        board[startRow][startColumn] = null;
        board[endRow][endColumn] = piece;

        const king = this.FindKing(color);
        const enemy = color === "white" ? "black" : "white";

        const safe = king !== null &&
            !this.IsSquareAttacked(king.row, king.column, enemy);

        board[startRow][startColumn] = piece;
        board[endRow][endColumn] = target;

        if (isEnPassant) {
            board[capturedPawnRow][endColumn] = capturedPawn;
        }

        if (isCastling) {
            board[startRow][rookEnd] = null;
            board[startRow][rookStart] = rook;
        }

        return safe;
    }

    GetLegalMoves(color) {

        const legalMoves = [];

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {

                const piece = this.chessBoard.board[row][column];

                if (piece === null || piece.color !== color) {
                    continue;
                }

                const moves = this.GetPieceMoves(row, column);

                for (const move of moves) {

                    if (
                        this.IsMoveSafe(
                            row,
                            column,
                            move.row,
                            move.column,
                            color
                        )
                    ) {
                        legalMoves.push({
                            startRow: row,
                            startColumn: column,
                            endRow: move.row,
                            endColumn: move.column
                        });
                    }
                }
            }
        }

        return legalMoves;
    }

    HasLegalMoves(color) {

        return this.GetLegalMoves(color).length > 0;
    }

    IsCheckmate(color) {

        return (
            this.IsKingInCheck(color) &&
            !this.HasLegalMoves(color)
        );
    }

    IsStalemate(color) {

        return (
            !this.IsKingInCheck(color) &&
            !this.HasLegalMoves(color)
        );
    }

    HandleSquareClick(row, column) {

        if (
            this.gameOver ||
            this.promotionPending !== null ||
            this.aiThinking
        ) {
            return;
        }

        if (
            this.mode === "computer" &&
            this.currentTurn === this.aiColor
        ) {
            return;
        }

        const piece = this.chessBoard.board[row][column];

        if (this.selectedSquare === null) {

            if (piece === null || piece.color !== this.currentTurn) {
                return;
            }

            this.SelectPiece(row, column);
            return;
        }

        const startRow = this.selectedSquare.row;
        const startColumn = this.selectedSquare.column;

        if (
            piece !== null &&
            piece.color === this.currentTurn
        ) {
            this.SelectPiece(row, column);
            return;
        }

        const validMove = this.possibleMoves.some(move =>
            move.row === row && move.column === column
        );

        if (!validMove) {
            this.selectedSquare = null;
            this.possibleMoves = [];
            this.RenderCurrentBoard();
            return;
        }

        this.ExecuteMove(
            startRow,
            startColumn,
            row,
            column,
            false
        );
    }

    SelectPiece(row, column) {

        this.selectedSquare = { row, column };

        this.possibleMoves = this.GetPieceMoves(row, column).filter(move =>
            this.IsMoveSafe(
                row,
                column,
                move.row,
                move.column,
                this.currentTurn
            )
        );

        this.RenderCurrentBoard();
    }

    ExecuteMove(startRow, startColumn, endRow, endColumn, fromAI = false) {

        if (this.gameOver) {
            return;
        }

        const board = this.chessBoard.board;

        const piece = board[startRow][startColumn];

        if (piece === null) {
            return;
        }

        const target = board[endRow][endColumn];

        const isCapture =
            target !== null ||
            (
                piece.type === "pawn" &&
                startColumn !== endColumn &&
                this.enPassantTarget !== null &&
                this.enPassantTarget.row === endRow &&
                this.enPassantTarget.column === endColumn
            );

        const isEnPassant =
            piece.type === "pawn" &&
            startColumn !== endColumn &&
            target === null &&
            this.enPassantTarget !== null &&
            this.enPassantTarget.row === endRow &&
            this.enPassantTarget.column === endColumn;

        let capturedPiece = target;

        if (isEnPassant) {

            const direction = piece.color === "white" ? -1 : 1;
            const capturedRow = endRow - direction;

            capturedPiece = board[capturedRow][endColumn];
            board[capturedRow][endColumn] = null;
        }

        if (capturedPiece !== null) {

            this.capturedPieces[piece.color].push(capturedPiece);

            this.UpdateRookRightsAfterCapture(
                capturedPiece,
                isEnPassant ? endRow - (piece.color === "white" ? -1 : 1) : endRow,
                endColumn
            );
        }

        this.soundManager.Play(
            isCapture ? "capture" : "move"
        );

        const castling =
            piece.type === "king" &&
            Math.abs(endColumn - startColumn) === 2;

        let castlingNotation = "";

        if (castling) {

            castlingNotation = endColumn > startColumn
                ? "O-O"
                : "O-O-O";
        }

        this.lastMoveStart = {
            row: startRow,
            column: startColumn
        };

        this.lastMoveEnd = {
            row: endRow,
            column: endColumn
        };

        this.moveHistory.push({
            color: piece.color,
            piece: piece.type,
            startRow,
            startColumn,
            endRow,
            endColumn,
            capture: capturedPiece !== null,
            castling: castlingNotation,
            promotion: null,
            check: false,
            checkmate: false
        });

        board[endRow][endColumn] = piece;
        board[startRow][startColumn] = null;

        if (piece.type === "king") {
            this.kingMoved[piece.color] = true;
        }

        if (piece.type === "rook") {

            if (startColumn === 0) {
                this.rookMoved[piece.color].left = true;
            }

            if (startColumn === 7) {
                this.rookMoved[piece.color].right = true;
            }
        }

        if (castling) {

            const rookStart = endColumn > startColumn ? 7 : 0;
            const rookEnd = endColumn > startColumn ? 5 : 3;

            board[startRow][rookEnd] = board[startRow][rookStart];
            board[startRow][rookStart] = null;
        }

        if (
            piece.type === "pawn" &&
            Math.abs(endRow - startRow) === 2
        ) {
            this.enPassantTarget = {
                row: (startRow + endRow) / 2,
                column: endColumn
            };
        } else {
            this.enPassantTarget = null;
        }

        this.selectedSquare = null;
        this.possibleMoves = [];

        this.UpdateCapturedPieces();

        if (
            piece.type === "pawn" &&
            (endRow === 0 || endRow === 7)
        ) {

            this.promotionPending = {
                row: endRow,
                column: endColumn,
                color: piece.color
            };

            if (fromAI) {
                this.PromotePawn("queen");
                return;
            }

            this.ShowPromotionMenu(piece.color);
            this.RenderCurrentBoard();
            return;
        }

        this.CompleteTurn();
    }

    UpdateRookRightsAfterCapture(piece, row, column) {

        if (piece.type !== "rook") {
            return;
        }

        const originalRow = piece.color === "white" ? 7 : 0;

        if (row !== originalRow) {
            return;
        }

        if (column === 0) {
            this.rookMoved[piece.color].left = true;
        }

        if (column === 7) {
            this.rookMoved[piece.color].right = true;
        }
    }

    ShowPromotionMenu(color) {

        const board = document.getElementById("board");
        const menu = document.getElementById("promotion-menu");
        const options = document.getElementById("promotion-options");

        const pieces = ["queen", "rook", "bishop", "knight"];

        for (const type of pieces) {

            const data = this.pieceData.find(piece => piece.type === type);

            const image = color === "white"
                ? data.whiteImage
                : data.blackImage;

            document.getElementById("promotion-" + type).src =
                "./resources/images/" + image;
        }

        const squareSize = board.clientWidth / 8;

        const left = board.offsetLeft +
            this.promotionPending.column * squareSize;

        const top = board.offsetTop +
            this.promotionPending.row * squareSize;

        menu.style.left = left + "px";
        menu.style.top = top + "px";

        options.style.flexDirection =
            color === "white" ? "column-reverse" : "column";

        menu.style.display = "block";
    }

    PromotePawn(type) {

        if (
            this.promotionPending === null ||
            this.gameOver ||
            !["queen", "rook", "bishop", "knight"].includes(type)
        ) {
            return;
        }

        const { row, column, color } = this.promotionPending;

        const data = this.pieceData.find(piece => piece.type === type);

        const image = color === "white"
            ? data.whiteImage
            : data.blackImage;

        this.chessBoard.board[row][column] =
            new ChessPiece(type, color, image);

        const lastMove = this.moveHistory[this.moveHistory.length - 1];

        if (lastMove) {
            lastMove.promotion = type;
        }

        this.promotionPending = null;

        document.getElementById("promotion-menu").style.display = "none";

        this.CompleteTurn();
    }

    CompleteTurn() {

        this.currentTurn = this.currentTurn === "white"
            ? "black"
            : "white";

        this.RegisterPosition();

        this.CheckGameStatus();

        this.UpdateMoveHistory();
        this.UpdateCapturedPieces();
        this.UpdateClocks();

        this.RenderCurrentBoard();

        if (
            !this.gameOver &&
            this.mode === "computer" &&
            this.currentTurn === this.aiColor
        ) {
            this.ScheduleAIMove();
        }
    }

    CheckGameStatus() {

        const lastMove = this.moveHistory[this.moveHistory.length - 1];

        if (this.IsCheckmate(this.currentTurn)) {

            if (lastMove) {
                lastMove.checkmate = true;
            }

            const winner = this.currentTurn === "white"
                ? "black"
                : "white";

            this.EndGame(
                "¡Jaque mate!",
                winner === "white" ? "Ganan las blancas" : "Ganan las negras"
            );

            this.UpdateMoveHistory();
            return;
        }

        if (this.IsStalemate(this.currentTurn)) {
            this.EndGame("Tablas", "Empate");
            return;
        }

        if (this.IsInsufficientMaterial()) {
            this.EndGame("Tablas", "Empate");
            return;
        }

        if (this.IsKingInCheck(this.currentTurn)) {

            this.soundManager.Play("check");

            if (lastMove) {
                lastMove.check = true;
            }

            this.UpdateTurnMessage("¡Jaque!");
            this.UpdateMoveHistory();
            return;
        }

        this.UpdateTurnMessage();
    }

    UpdateTurnMessage(extra = "") {

        const name = this.currentTurn === "white"
            ? "blancas"
            : "negras";

        let message = "Turno de las " + name;

        if (
            this.mode === "computer" &&
            this.currentTurn === this.aiColor
        ) {
            message = "Turno de la IA";
        }

        if (extra !== "") {
            message = extra + " " + message;
        }

        document.getElementById("message").textContent = message;
    }

    IsInsufficientMaterial() {

        const pieces = [];

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {

                const piece = this.chessBoard.board[row][column];

                if (
                    piece !== null &&
                    piece.type !== "king"
                ) {
                    pieces.push({
                        piece,
                        row,
                        column
                    });
                }
            }
        }

        if (pieces.length === 0) {
            return true;
        }

        if (pieces.length === 1) {

            return (
                pieces[0].piece.type === "bishop" ||
                pieces[0].piece.type === "knight"
            );
        }

        if (pieces.every(item => item.piece.type === "bishop")) {

            const squareColors = pieces.map(item =>
                (item.row + item.column) % 2
            );

            return squareColors.every(color =>
                color === squareColors[0]
            );
        }

        return false;
    }

    GetPositionKey() {

        let position = "";

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {

                const piece = this.chessBoard.board[row][column];

                if (piece === null) {
                    position += "-";
                } else {
                    position += piece.color[0] + piece.type[0] + ",";
                }
            }
        }

        let castling = "";

        for (const color of ["white", "black"]) {

            const row = color === "white" ? 7 : 0;
            const king = this.chessBoard.board[row][4];

            if (
                king === null ||
                king.type !== "king" ||
                king.color !== color ||
                this.kingMoved[color]
            ) {
                continue;
            }

            const leftRook = this.chessBoard.board[row][0];
            const rightRook = this.chessBoard.board[row][7];

            if (
                !this.rookMoved[color].left &&
                leftRook?.type === "rook" &&
                leftRook.color === color
            ) {
                castling += color === "white" ? "Q" : "q";
            }

            if (
                !this.rookMoved[color].right &&
                rightRook?.type === "rook" &&
                rightRook.color === color
            ) {
                castling += color === "white" ? "K" : "k";
            }
        }

        let enPassant = "-";

        if (this.enPassantTarget !== null) {

            const direction = this.currentTurn === "white" ? -1 : 1;
            const pawnRow = this.enPassantTarget.row - direction;

            for (const offset of [-1, 1]) {

                const pawnColumn = this.enPassantTarget.column + offset;

                if (!this.IsInsideBoard(pawnRow, pawnColumn)) {
                    continue;
                }

                const pawn = this.chessBoard.board[pawnRow][pawnColumn];

                if (
                    pawn !== null &&
                    pawn.type === "pawn" &&
                    pawn.color === this.currentTurn
                ) {
                    enPassant =
                        this.enPassantTarget.row + "," +
                        this.enPassantTarget.column;
                }
            }
        }

        return position +
            "|" + this.currentTurn +
            "|" + castling +
            "|" + enPassant;
    }

    RegisterPosition() {

        const key = this.GetPositionKey();

        if (!this.positionCounts[key]) {
            this.positionCounts[key] = 0;
        }

        this.positionCounts[key]++;

        if (this.positionCounts[key] >= 3) {
            this.EndGame("Tablas", "Empate");
        }
    }

    GetCheckedKingSquare() {

        if (!this.IsKingInCheck(this.currentTurn)) {
            return null;
        }

        return this.FindKing(this.currentTurn);
    }

    UpdateCapturedPieces() {

        const whiteContainer = document.getElementById("white-captured");
        const blackContainer = document.getElementById("black-captured");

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

        const whiteScore = this.capturedPieces.white.reduce(
            (total, piece) => total + (values[piece.type] || 0),
            0
        );

        const blackScore = this.capturedPieces.black.reduce(
            (total, piece) => total + (values[piece.type] || 0),
            0
        );

        const difference = whiteScore - blackScore;

        whiteContainer.innerHTML =
            "Capturadas por blancas:" +
            (difference > 0 ? " +" + difference : "");

        blackContainer.innerHTML =
            "Capturadas por negras:" +
            (difference < 0 ? " +" + Math.abs(difference) : "");

        for (const color of ["white", "black"]) {

            const container = color === "white"
                ? whiteContainer
                : blackContainer;

            const pieces = [...this.capturedPieces[color]];

            pieces.sort((a, b) => order[a.type] - order[b.type]);

            const groups = {};

            for (const piece of pieces) {

                if (!groups[piece.type]) {
                    groups[piece.type] = [];
                }

                groups[piece.type].push(piece);
            }

            for (const type of Object.keys(order)) {

                if (!groups[type]) {
                    continue;
                }

                const group = document.createElement("div");
                group.classList.add("captured-group");

                for (const piece of groups[type]) {

                    const image = document.createElement("img");

                    image.src = "./resources/images/" + piece.image;
                    image.alt = piece.color + " " + piece.type;
                    image.classList.add("captured-piece");

                    group.appendChild(image);
                }

                container.appendChild(group);
            }
        }
    }

    UpdateMoveHistory() {

        const movesList = document.getElementById("moves-list");

        movesList.innerHTML = "";

        const notation = move => {

            if (!move) {
                return "";
            }

            const symbols = {
                king: move.color === "white" ? "♔" : "♚",
                queen: move.color === "white" ? "♕" : "♛",
                rook: move.color === "white" ? "♖" : "♜",
                bishop: move.color === "white" ? "♗" : "♝",
                knight: move.color === "white" ? "♘" : "♞"
            };

            const symbol = symbols[move.piece] || "";
            const file = String.fromCharCode(97 + move.endColumn);
            const rank = 8 - move.endRow;

            let result = move.castling ||
                symbol +
                (move.capture ? "x" : "") +
                file +
                rank;

            if (move.promotion) {
                const promotionSymbols = {
                    queen: "D",
                    rook: "T",
                    bishop: "A",
                    knight: "C"
                };

                result += "=" + promotionSymbols[move.promotion];
            }

            if (move.checkmate) {
                result += "#";
            } else if (move.check) {
                result += "+";
            }

            return result;
        };

        for (let i = 0; i < this.moveHistory.length; i += 2) {

            const whiteMove = this.moveHistory[i];
            const blackMove = this.moveHistory[i + 1];

            const row = document.createElement("div");
            row.classList.add("move-row");

            const number = document.createElement("span");
            number.textContent = (Math.floor(i / 2) + 1) + ".";

            const white = document.createElement("span");
            white.textContent = notation(whiteMove);

            const black = document.createElement("span");
            black.textContent = notation(blackMove);

            row.appendChild(number);
            row.appendChild(white);
            row.appendChild(black);

            movesList.appendChild(row);
        }

        movesList.scrollTop = movesList.scrollHeight;
    }

    EndGame(title, result) {

        if (this.gameOver) {
            return;
        }

        this.soundManager.Play("end");

        this.gameOver = true;
        this.StopGame();

        document.getElementById("end-title").textContent = title;
        document.getElementById("end-message").textContent = result;
        document.getElementById("end-screen").style.display = "flex";
    }

    StartClock() {

        this.lastClockUpdate = Date.now();

        this.clockInterval = setInterval(() => {

            if (this.gameOver) {
                return;
            }

            const now = Date.now();
            const elapsed = Math.floor(
                (now - this.lastClockUpdate) / 1000
            );

            if (elapsed < 1) {
                return;
            }

            this.lastClockUpdate += elapsed * 1000;

            this.remainingTime[this.currentTurn] -= elapsed;

            if (this.remainingTime[this.currentTurn] <= 0) {

                this.remainingTime[this.currentTurn] = 0;

                const winner = this.currentTurn === "white"
                    ? "black"
                    : "white";

                this.UpdateClocks();

                this.EndGame(
                    "Tiempo agotado",
                    winner === "white"
                        ? "Ganan las blancas"
                        : "Ganan las negras"
                );

                return;
            }

            this.UpdateClocks();

        }, 250);
    }

    UpdateClocks() {

        const formatTime = seconds => {

            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;

            return String(minutes).padStart(2, "0") +
                ":" +
                String(remainingSeconds).padStart(2, "0");
        };

        document.getElementById("white-time").textContent =
            formatTime(this.remainingTime.white);

        document.getElementById("black-time").textContent =
            formatTime(this.remainingTime.black);

        document.getElementById("white-clock").classList.toggle(
            "active",
            this.currentTurn === "white" && this.initialTime > 0
        );

        document.getElementById("black-clock").classList.toggle(
            "active",
            this.currentTurn === "black" && this.initialTime > 0
        );

        document.getElementById("white-clock").classList.toggle(
            "low-time",
            this.remainingTime.white <= 30 && this.initialTime > 0
        );

        document.getElementById("black-clock").classList.toggle(
            "low-time",
            this.remainingTime.black <= 30 && this.initialTime > 0
        );

        document.getElementById("clocks").style.display =
            this.initialTime > 0 ? "flex" : "none";
    }

    SetupPromotionButtons() {

        const buttons = document.querySelectorAll(
            "#promotion-options button"
        );

        buttons.forEach(button => {

            button.addEventListener("click", () => {
                this.PromotePawn(button.dataset.piece);
            });
        });
    }

    
    //IA

    ScheduleAIMove() {

        if (this.gameOver || this.aiThinking) {
            return;
        }

        this.aiThinking = true;
        this.UpdateTurnMessage("La IA está pensando.");

        this.aiTimeout = setTimeout(() => {

            this.aiTimeout = null;

            if (
                this.gameOver ||
                this.mode !== "computer" ||
                this.currentTurn !== this.aiColor
            ) {
                this.aiThinking = false;
                return;
            }

            this.MakeAIMove();

        }, 350);
    }

    MakeAIMove() {

        if (
            this.gameOver ||
            this.mode !== "computer" ||
            this.currentTurn !== this.aiColor
        ) {
            this.aiThinking = false;
            return;
        }

        const moves = this.GetLegalMoves(this.aiColor);

        if (moves.length === 0) {
            this.aiThinking = false;
            this.CheckGameStatus();
            return;
        }

        let selectedMove;

        if (this.difficulty === "hard") {

            selectedMove = this.FindBestAIMove(moves, 4);

        } else {

            const scoredMoves = moves.map(move => ({
                move,
                score: this.EvaluateAIMove(move)
            }));

            scoredMoves.sort((a, b) => b.score - a.score);

            let selected;

            if (this.difficulty === "easy") {

                selected = scoredMoves[
                    Math.floor(Math.random() * scoredMoves.length)
                ];

            } else {

                const candidates = scoredMoves.slice(
                    0,
                    Math.min(4, scoredMoves.length)
                );

                selected = candidates[
                    Math.floor(Math.random() * candidates.length)
                ];
            }

            selectedMove = selected.move;
        }

        this.aiThinking = false;

        this.ExecuteMove(
            selectedMove.startRow,
            selectedMove.startColumn,
            selectedMove.endRow,
            selectedMove.endColumn,
            true
        );
    }

    EvaluateAIMove(move) {

        const board = this.chessBoard.board;

        const piece = board[move.startRow][move.startColumn];
        const target = board[move.endRow][move.endColumn];

        const values = {
            pawn: 10,
            knight: 30,
            bishop: 30,
            rook: 50,
            queen: 90,
            king: 900
        };

        let score = Math.random() * 2;
        let capturedPiece = target;

        const isEnPassant =
            piece.type === "pawn" &&
            move.startColumn !== move.endColumn &&
            target === null &&
            this.enPassantTarget !== null &&
            this.enPassantTarget.row === move.endRow &&
            this.enPassantTarget.column === move.endColumn;

        let capturedPawnRow = -1;

        if (isEnPassant) {

            const direction = piece.color === "white" ? -1 : 1;

            capturedPawnRow = move.endRow - direction;
            capturedPiece = board[capturedPawnRow][move.endColumn];
        }

        if (capturedPiece !== null) {
            score += values[capturedPiece.type] * 2;
        }

        const isPromotion =
            piece.type === "pawn" &&
            (move.endRow === 0 || move.endRow === 7);

        if (isPromotion) {
            score += 80;
        }

        const centerDistance =
            Math.abs(3.5 - move.endColumn) +
            Math.abs(3.5 - move.endRow);

        score += (7 - centerDistance) * 0.7;

        const isCastling =
            piece.type === "king" &&
            Math.abs(move.endColumn - move.startColumn) === 2;

        let rook = null;
        let rookStart = -1;
        let rookEnd = -1;

        if (isCastling) {

            rookStart = move.endColumn > move.startColumn ? 7 : 0;
            rookEnd = move.endColumn > move.startColumn ? 5 : 3;

            rook = board[move.startRow][rookStart];
        }

        let simulatedPiece = piece;

        if (isPromotion) {
            simulatedPiece = {
                ...piece,
                type: "queen"
            };
        }

        board[move.startRow][move.startColumn] = null;

        if (isEnPassant) {
            board[capturedPawnRow][move.endColumn] = null;
        }

        board[move.endRow][move.endColumn] = simulatedPiece;

        if (isCastling) {
            board[move.startRow][rookStart] = null;
            board[move.startRow][rookEnd] = rook;
        }

        const enemyColor = this.aiColor === "white"
            ? "black"
            : "white";

        if (this.IsKingInCheck(enemyColor)) {
            score += 15;
        }

        if (this.IsSquareAttacked(
            move.endRow,
            move.endColumn,
            enemyColor
        )) {
            score -= values[simulatedPiece.type] * 0.5;
        }

        board[move.startRow][move.startColumn] = piece;
        board[move.endRow][move.endColumn] = target;

        if (isEnPassant) {
            board[capturedPawnRow][move.endColumn] = capturedPiece;
        }

        if (isCastling) {
            board[move.startRow][rookEnd] = null;
            board[move.startRow][rookStart] = rook;
        }

        return score;
    }

    FindBestAIMove(moves, depth) {

        let bestMove = moves[0];
        let bestScore = -Infinity;
        let alpha = -Infinity;
        const beta = Infinity;

        const orderedMoves = [...moves];

        orderedMoves.sort((a, b) =>
            this.GetSearchMoveScore(b) -
            this.GetSearchMoveScore(a)
        );

        for (const move of orderedMoves) {

            const undo = this.ApplySearchMove(move);

            const enemyColor = this.aiColor === "white"
                ? "black"
                : "white";

            const score = this.Minimax(
                depth - 1,
                alpha,
                beta,
                enemyColor
            );

            this.UndoSearchMove(move, undo);

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }

            alpha = Math.max(alpha, bestScore);
        }

        return bestMove;
    }

    Minimax(depth, alpha, beta, color) {

        const moves = this.GetLegalMoves(color);

        if (moves.length === 0) {

            if (this.IsKingInCheck(color)) {

                return color === this.aiColor
                    ? -100000 - depth
                    : 100000 + depth;
            }

            return 0;
        }

        if (depth === 0) {
            return this.EvaluateBoard();
        }

        const orderedMoves = [...moves];

        orderedMoves.sort((a, b) =>
            this.GetSearchMoveScore(b) -
            this.GetSearchMoveScore(a)
        );

        const maximizing = color === this.aiColor;

        if (maximizing) {

            let bestScore = -Infinity;

            for (const move of orderedMoves) {

                const undo = this.ApplySearchMove(move);

                const enemyColor = color === "white"
                    ? "black"
                    : "white";

                const score = this.Minimax(
                    depth - 1,
                    alpha,
                    beta,
                    enemyColor
                );

                this.UndoSearchMove(move, undo);

                bestScore = Math.max(bestScore, score);
                alpha = Math.max(alpha, bestScore);

                if (beta <= alpha) {
                    break;
                }
            }

            return bestScore;

        } else {

            let bestScore = Infinity;

            for (const move of orderedMoves) {

                const undo = this.ApplySearchMove(move);

                const enemyColor = color === "white"
                    ? "black"
                    : "white";

                const score = this.Minimax(
                    depth - 1,
                    alpha,
                    beta,
                    enemyColor
                );

                this.UndoSearchMove(move, undo);

                bestScore = Math.min(bestScore, score);
                beta = Math.min(beta, bestScore);

                if (beta <= alpha) {
                    break;
                }
            }

            return bestScore;
        }
    }

    EvaluateBoard() {

        const values = {
            pawn: 100,
            knight: 320,
            bishop: 330,
            rook: 500,
            queen: 900,
            king: 0
        };

        let score = 0;

        for (let row = 0; row < 8; row++) {
            for (let column = 0; column < 8; column++) {

                const piece = this.chessBoard.board[row][column];

                if (piece === null) {
                    continue;
                }

                const sign = piece.color === this.aiColor ? 1 : -1;

                let pieceScore = values[piece.type];

                const centerDistance =
                    Math.abs(3.5 - row) +
                    Math.abs(3.5 - column);

                if (
                    piece.type === "knight" ||
                    piece.type === "bishop"
                ) {
                    pieceScore += (7 - centerDistance) * 5;
                }

                if (piece.type === "pawn") {

                    const advancement = piece.color === "white"
                        ? 6 - row
                        : row - 1;

                    pieceScore += advancement * 8;

                    if (column >= 2 && column <= 5) {
                        pieceScore += 5;
                    }
                }

                score += pieceScore * sign;
            }
        }

        if (this.IsKingInCheck(this.aiColor)) {
            score -= 45;
        }

        const enemyColor = this.aiColor === "white"
            ? "black"
            : "white";

        if (this.IsKingInCheck(enemyColor)) {
            score += 45;
        }

        return score;
    }

    GetSearchMoveScore(move) {

        const board = this.chessBoard.board;

        const piece = board[move.startRow][move.startColumn];
        const target = board[move.endRow][move.endColumn];

        const values = {
            pawn: 100,
            knight: 320,
            bishop: 330,
            rook: 500,
            queen: 900,
            king: 20000
        };

        let score = 0;

        if (target !== null) {
            score += values[target.type] * 10 - values[piece.type];
        }

        //Captura al paso.

        if (
            piece.type === "pawn" &&
            target === null &&
            move.startColumn !== move.endColumn &&
            this.enPassantTarget !== null &&
            this.enPassantTarget.row === move.endRow &&
            this.enPassantTarget.column === move.endColumn
        ) {
            score += values.pawn * 10;
        }

        //Promoción.

        if (
            piece.type === "pawn" &&
            (move.endRow === 0 || move.endRow === 7)
        ) {
            score += 800;
        }

        //Enroque.

        if (
            piece.type === "king" &&
            Math.abs(move.endColumn - move.startColumn) === 2
        ) {
            score += 50;
        }

        return score;
    }

    ApplySearchMove(move) {

        const board = this.chessBoard.board;

        const piece = board[move.startRow][move.startColumn];
        const target = board[move.endRow][move.endColumn];

        const isEnPassant =
            piece.type === "pawn" &&
            move.startColumn !== move.endColumn &&
            target === null &&
            this.enPassantTarget !== null &&
            this.enPassantTarget.row === move.endRow &&
            this.enPassantTarget.column === move.endColumn;

        let capturedPiece = target;
        let capturedRow = move.endRow;
        let capturedColumn = move.endColumn;

        if (isEnPassant) {

            const direction = piece.color === "white" ? -1 : 1;

            capturedRow = move.endRow - direction;
            capturedPiece = board[capturedRow][capturedColumn];
        }

        const isCastling =
            piece.type === "king" &&
            Math.abs(move.endColumn - move.startColumn) === 2;

        let rook = null;
        let rookStart = -1;
        let rookEnd = -1;

        if (isCastling) {

            rookStart = move.endColumn > move.startColumn ? 7 : 0;
            rookEnd = move.endColumn > move.startColumn ? 5 : 3;

            rook = board[move.startRow][rookStart];
        }

        const undo = {
            piece,
            target,
            capturedPiece,
            capturedRow,
            capturedColumn,
            isEnPassant,
            isCastling,
            rook,
            rookStart,
            rookEnd,
            enPassantTarget: this.enPassantTarget,
            kingMoved: { ...this.kingMoved },
            rookMoved: {
                white: { ...this.rookMoved.white },
                black: { ...this.rookMoved.black }
            }
        };

        board[move.startRow][move.startColumn] = null;

        if (isEnPassant) {
            board[capturedRow][capturedColumn] = null;
        }

        let movedPiece = piece;

        if (
            piece.type === "pawn" &&
            (move.endRow === 0 || move.endRow === 7)
        ) {
            movedPiece = {
                ...piece,
                type: "queen"
            };
        }

        board[move.endRow][move.endColumn] = movedPiece;

        if (isCastling) {

            board[move.startRow][rookStart] = null;
            board[move.startRow][rookEnd] = rook;
        }

        if (piece.type === "king") {
            this.kingMoved[piece.color] = true;
        }

        if (piece.type === "rook") {

            if (move.startColumn === 0) {
                this.rookMoved[piece.color].left = true;
            }

            if (move.startColumn === 7) {
                this.rookMoved[piece.color].right = true;
            }
        }

        if (capturedPiece !== null) {

            this.UpdateRookRightsAfterCapture(
                capturedPiece,
                capturedRow,
                capturedColumn
            );
        }

        if (
            piece.type === "pawn" &&
            Math.abs(move.endRow - move.startRow) === 2
        ) {

            this.enPassantTarget = {
                row: (move.startRow + move.endRow) / 2,
                column: move.endColumn
            };

        } else {

            this.enPassantTarget = null;
        }

        return undo;
    }

    UndoSearchMove(move, undo) {

        const board = this.chessBoard.board;

        board[move.startRow][move.startColumn] = undo.piece;
        board[move.endRow][move.endColumn] = undo.target;

        if (undo.isEnPassant) {

            board[undo.capturedRow][undo.capturedColumn] =
                undo.capturedPiece;
        }

        if (undo.isCastling) {

            board[move.startRow][undo.rookEnd] = null;
            board[move.startRow][undo.rookStart] = undo.rook;
        }

        this.enPassantTarget = undo.enPassantTarget;

        this.kingMoved = undo.kingMoved;
        this.rookMoved = undo.rookMoved;
    }
}