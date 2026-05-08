let size = 3;
let tiles = [];
let emptyIndex = 0;
let moves = 0;
let time = 0;
let timerInterval;
let moveHistory = [];
let playerName = "";
let pendingLevel = 3;

const board = document.getElementById("board");
const movesText = document.getElementById("moves");
const timeText = document.getElementById("time");
const popup = document.getElementById("popup");
const leaderboard = document.getElementById("leaderboard");


// ================= START GAME =================
function startGame(level){

    size = level;

    document.getElementById("home").classList.remove("active");
    document.getElementById("game").classList.add("active");

    moves = 0;
    time = 0;
    moveHistory = [];

    movesText.innerText = 0;
    timeText.innerText = 0;

    board.style.gridTemplateColumns = `repeat(${size},1fr)`;

    createBoard();
    shuffleBoard();
    startTimer();
}


// ================= BOARD =================
function createBoard(){

    board.innerHTML = "";
    tiles = [];

    for(let i=1;i<size*size;i++){
        createTile(i);
    }

    createTile(""); // empty
    emptyIndex = tiles.length-1;
}

function createTile(num){

    const div = document.createElement("div");
    div.className = "tile";
    div.innerText = num;

    if(num === "") div.classList.add("empty");

    div.onclick = () => move(div);

    board.appendChild(div);
    tiles.push(div);
}


// ================= MOVE =================
function move(tile, record=true){

    const index = tiles.indexOf(tile);
    const diff = Math.abs(index-emptyIndex);

    const sameRow = Math.floor(index/size) === Math.floor(emptyIndex/size);

    if(diff===size || (diff===1 && sameRow)){

        if(record){
            moveHistory.push(tile.innerText);
            moves++;
            movesText.innerText = moves;
        }

        swap(index, emptyIndex);
        emptyIndex = index;

        checkWin();
    }
}

function swap(a,b){

    [tiles[a].innerText, tiles[b].innerText] =
    [tiles[b].innerText, tiles[a].innerText];

    tiles[a].classList.toggle("empty");
    tiles[b].classList.toggle("empty");
}


// ================= SHUFFLE =================
function shuffleBoard(){

    for(let i=0;i<1000;i++){
        const neighbors = getNeighbors(emptyIndex);
        const rand = neighbors[Math.floor(Math.random()*neighbors.length)];
        swap(rand, emptyIndex);
        emptyIndex = rand;
    }
}

function getNeighbors(i){
    const n=[];
    if(i%size!==0) n.push(i-1);
    if(i%size!==size-1) n.push(i+1);
    if(i-size>=0) n.push(i-size);
    if(i+size<tiles.length) n.push(i+size);
    return n;
}


// ================= TIMER =================
function startTimer(){
    clearInterval(timerInterval);

    timerInterval=setInterval(()=>{
        time++;
        timeText.innerText=time;
    },1000);
}


// ================= WIN =================
function checkWin(){

    for(let i=0;i<tiles.length-1;i++){
        if(tiles[i].innerText != i+1) return;
    }

    clearInterval(timerInterval);
    saveScore();
    popup.classList.remove("hidden");
}


// ================= POPUP =================
function nextLevel(){
    popup.classList.add("hidden");
    if(size<5) startGame(size+1);
    else goHome();
}

function restart(){
    popup.classList.add("hidden");
    startGame(size);
}

function goHome(){

    clearInterval(timerInterval);

    // hide ALL popups first
    popup.classList.add("hidden");
    document.getElementById("namePopup").classList.add("hidden");

    // switch pages
    document.getElementById("game").classList.remove("active");
    document.getElementById("home").classList.add("active");

    loadScores();
}

// ================= LEADERBOARD =================
function saveScore(){

    let scores=JSON.parse(localStorage.getItem("scores"))||[];

    scores.push({
        name:playerName,
        level:size+"x"+size,
        time:time
    });

    localStorage.setItem("scores",JSON.stringify(scores));
}

function loadScores(){

    leaderboard.innerHTML="";

    let scores=JSON.parse(localStorage.getItem("scores"))||[];

    scores.sort((a,b)=>a.time-b.time);

    scores.forEach(s=>{
        const li=document.createElement("li");
        li.innerText=`${s.name} | ${s.level} | ${s.time}s`;
        leaderboard.appendChild(li);
    });
}

function clearLeaderboard(){
    localStorage.removeItem("scores");
    loadScores();
}


// ================= NAME =================
function askName(level){

    pendingLevel = level;

    const input = document.getElementById("playerName");

    input.value = "";        // clear old name
    input.focus();           // cursor auto ready

    document.getElementById("namePopup").classList.remove("hidden");
}

function confirmName(){

const name = document.getElementById("playerName").value.trim();

if(name === ""){
alert("Please enter your name");
return;
}

playerName = name;

document.getElementById("namePopup").classList.add("hidden");

startGame(pendingLevel);

}

loadScores();

//================= load window =================
window.onload = function(){

setTimeout(function(){

document.getElementById("welcomePage").style.display = "none";
document.getElementById("home").classList.add("active");

},5000);

};