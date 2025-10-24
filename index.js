var height = 6;  // broj pokušaja
var width = 5;   // dužina reči

var row = 0; // trenutni pokušaj
var col = 0; // trenutna kolona

var gameOver = false;

var wordList = ["OLOVO", "SUNCE", "LOPTA", "STENA", "MLADI", "BRAVO", "TRAVA", "KRAVA", "DABAR", "VITEZ"];
var word = wordList[Math.floor(Math.random() * wordList.length)].toUpperCase();
console.log("Tajna reč:", word);

// statistika
let stats = {1:0, 2:0, 3:0, 4:0, 5:0, 6:0, fail:0};

window.onload = function() {
    initialize();
}

function initialize() {
    // pravljenje table
    for (let r = 0; r < height; r++) {
        for (let c = 0; c < width; c++) {
            let tile = document.createElement("span");
            tile.id = r.toString() + "-" + c.toString();
            tile.classList.add("tile");
            tile.innerText = "";
            document.getElementById("board").appendChild(tile);
        }
    }

    // pravljenje tastature
    let keyboard = [
        ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
        ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
        ["Enter", "Z", "X", "C", "V", "B", "N", "M", "⌫"]
    ];

    for (let i = 0; i < keyboard.length; i++) {
        let currRow = keyboard[i];
        let keyboardRow = document.createElement("div");
        keyboardRow.classList.add("keyboard-row");

        for (let j = 0; j < currRow.length; j++) {
            let keyTile = document.createElement("div");
            let key = currRow[j];
            keyTile.innerText = key;

            if (key === "Enter") {
                keyTile.id = "Enter";
                keyTile.classList.add("enter-key-tile");
            } 
            else if (key === "⌫") {
                keyTile.id = "Backspace";
                keyTile.classList.add("enter-key-tile");
            } 
            else {
                keyTile.id = "Key" + key;
                keyTile.classList.add("key-tile");
            }

            keyTile.addEventListener("click", processKey);
            keyboardRow.appendChild(keyTile);
        }
        document.getElementById("keyboard").appendChild(keyboardRow);
    }

    document.addEventListener("keyup", (e) => {
        processInput(e);
    });
}

function processKey() {
    let e = {"code" : this.id};
    processInput(e);
}

function processInput(e) {
    if (gameOver) return;

    if ("KeyA" <= e.code && e.code <= "KeyZ") {
        if (col < width) {
            let currTile = document.getElementById(row.toString() + "-" + col.toString());
            if (currTile.innerText === "") {
                currTile.innerText = e.code[3];
                col++;
            }
        }
    }
    else if (e.code === "Backspace") {
        if (col > 0) {
            col -= 1;
            let currTile = document.getElementById(row.toString() + "-" + col.toString());
            currTile.innerText = "";
        }
    }
    else if (e.code === "Enter") {
        update();
    }

    if (!gameOver && row === height) {
        gameOver = true;
        document.getElementById("answer").innerText = "Reč nije pogođena. Tražena reč je: " + word;
        stats.fail++;
        showStats();
    }
}

function update() {
    let guess = "";
    document.getElementById("answer").innerText = "";

    for (let c = 0; c < width; c++) {
        let currTile = document.getElementById(row.toString() + "-" + c.toString());
        let letter = currTile.innerText;
        guess += letter;
    }

    if (!wordList.includes(guess)) {
        document.getElementById("answer").innerText = "Reč nije u listi";
        return;
    }

    let correct = 0;
    let letterCount = {};
    for (let i = 0; i < word.length; i++) {
        let letter = word[i];
        if (letterCount[letter]) {
            letterCount[letter]++;
        } else {
            letterCount[letter] = 1;
        }
    }

    // prvi prolaz – pogodci na tačnom mestu
    for (let c = 0; c < width; c++) {
        let currTile = document.getElementById(row.toString() + "-" + c.toString());
        let letter = currTile.innerText;

        if (word[c] === letter) {
            currTile.classList.add("correct");

            let keyTile = document.getElementById("Key" + letter);
            keyTile.classList.remove("present");
            keyTile.classList.add("correct");
            correct++;
            letterCount[letter]--;
        }
    }

    if (correct === width) {
        gameOver = true;
        document.getElementById("answer").innerText = "Bravo! Pogodili ste reč.";
        stats[row+1]++;
        showStats();
        return;
    }

    // drugi prolaz – ostala slova
    for (let c = 0; c < width; c++) {
        let currTile = document.getElementById(row.toString() + "-" + c.toString());
        let letter = currTile.innerText;
        if (!currTile.classList.contains("correct")) {
            if (word.includes(letter) && letterCount[letter] > 0) {
                currTile.classList.add("present");
                let keyTile = document.getElementById("Key" + letter);
                if (!keyTile.classList.contains("correct")) {
                    keyTile.classList.add("present");
                }
                letterCount[letter]--;
            } else {
                currTile.classList.add("absent");
                let keyTile = document.getElementById("Key" + letter);
                if (keyTile && !keyTile.classList.contains("correct") && !keyTile.classList.contains("present")) {
                    keyTile.classList.add("absent");
                }
            }
        }
    }

    row++;
    col = 0;
}

document.getElementById("rules-btn").addEventListener("click", () => {
    document.getElementById("rules").classList.toggle("hidden");
});


document.getElementById("stats-btn").addEventListener("click", () => {
    document.getElementById("stats").classList.toggle("hidden");
    showStats();
});

function showStats() {
    let dist = document.getElementById("distribution");
    dist.innerHTML = "";
    for (let i = 1; i <= 6; i++) {
        let li = document.createElement("li");
        li.innerText = `${i}. pokušaj: ${stats[i]}`;
        dist.appendChild(li);
    }
    let li = document.createElement("li");
    li.innerText = `Nije pogođeno: ${stats.fail}`;
    dist.appendChild(li);
}
