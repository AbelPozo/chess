import { ChessPiece } from "./ChessPiece.js";

export class ChessBoard {

    constructor() {
        this.size = 8;
        this.board = [];
    }

    CreateBoard() {

        this.board = [];

        for (let row = 0; row < this.size; row++) {

            const currentRow = [];

            for (let column = 0; column < this.size; column++) {
                currentRow.push(null);
            }

            this.board.push(currentRow);
        }
    }

    SetInitialPieces(pieceData) {

        const createPiece = (type, color) => {

            const data = pieceData.find(piece => piece.type === type);

            const image = color === "white"
                ? data.whiteImage
                : data.blackImage;

            return new ChessPiece(type, color, image);
        };

        this.board[0][0] = createPiece("rook", "black");
        this.board[0][1] = createPiece("knight", "black");
        this.board[0][2] = createPiece("bishop", "black");
        this.board[0][3] = createPiece("queen", "black");
        this.board[0][4] = createPiece("king", "black");
        this.board[0][5] = createPiece("bishop", "black");
        this.board[0][6] = createPiece("knight", "black");
        this.board[0][7] = createPiece("rook", "black");

        for (let column = 0; column < 8; column++) {

            this.board[1][column] = createPiece("pawn", "black");
            this.board[6][column] = createPiece("pawn", "white");
        }

        this.board[7][0] = createPiece("rook", "white");
        this.board[7][1] = createPiece("knight", "white");
        this.board[7][2] = createPiece("bishop", "white");
        this.board[7][3] = createPiece("queen", "white");
        this.board[7][4] = createPiece("king", "white");
        this.board[7][5] = createPiece("bishop", "white");
        this.board[7][6] = createPiece("knight", "white");
        this.board[7][7] = createPiece("rook", "white");
    }

    RenderBoard(
        parent,
        onSquareClick,
        selectedSquare,
        possibleMoves,
        lastMoveStart,
        lastMoveEnd,
        checkedKing
    ) {

        parent.innerHTML = "";

        const flipped = document.body.classList.contains(
            "black-perspective"
        );

        for (let displayRow = 0; displayRow < this.size; displayRow++) {

            for (let displayColumn = 0; displayColumn < this.size; displayColumn++) {

                const row = flipped ? 7 - displayRow : displayRow;
                const column = flipped ? 7 - displayColumn : displayColumn;

                const square = document.createElement("div");

                square.classList.add("square");

                if ((row + column) % 2 === 0) {
                    square.classList.add("white");
                } else {
                    square.classList.add("black");
                }

                if (
                    lastMoveStart !== null &&
                    lastMoveStart.row === row &&
                    lastMoveStart.column === column
                ) {
                    square.classList.add("last-move");
                }

                if (
                    lastMoveEnd !== null &&
                    lastMoveEnd.row === row &&
                    lastMoveEnd.column === column
                ) {
                    square.classList.add("last-move");
                }

                if (
                    checkedKing !== null &&
                    checkedKing.row === row &&
                    checkedKing.column === column
                ) {
                    square.classList.add("in-check");
                }

                if (
                    selectedSquare !== null &&
                    selectedSquare.row === row &&
                    selectedSquare.column === column
                ) {
                    square.classList.add("selected");
                }

                const piece = this.board[row][column];

                if (
                    possibleMoves &&
                    possibleMoves.some(move =>
                        move.row === row &&
                        move.column === column
                    )
                ) {

                    if (piece === null) {
                        square.classList.add("possible-move");
                    } else {
                        square.classList.add("possible-capture");
                    }
                }

                square.dataset.row = row;
                square.dataset.column = column;

                square.addEventListener("click", () => {
                    onSquareClick(row, column);
                });

                if (piece !== null) {

                    const image = document.createElement("img");

                    image.src = "./resources/images/" + piece.image;
                    image.alt = piece.color + " " + piece.type;
                    image.classList.add("piece-image");

                    square.appendChild(image);
                }

                parent.appendChild(square);
            }
        }
    }
}