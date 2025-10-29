const NUM_DISKS = 5;
let towers = [[], [], []];
let selectedDisk = null;
let selectedPeg = null;
let moveCount = 0;
let isAnimating = false;
let minMoves = Math.pow(2, NUM_DISKS) - 1;

let pickSound, dropSound, errorSound, solvedSound;
let isMuted = false;

function initAudio() {
    pickSound = document.getElementById('pickSound');
    dropSound = document.getElementById('dropSound');
    errorSound = document.getElementById('errorSound');
    solvedSound = document.getElementById('solvedSound');
}

function playPickSound() {
    if (pickSound && !isMuted) {
        pickSound.currentTime = 0;
        pickSound.play();
    }
}

function playDropSound() {
    if (dropSound && !isMuted) {
        dropSound.currentTime = 0;
        dropSound.play();
    }
}

function playErrorSound() {
    if (errorSound && !isMuted) {
        errorSound.currentTime = 0;
        errorSound.play();
    }
}

function playSolvedSound() {
    if (solvedSound && !isMuted) {
        solvedSound.currentTime = 0;
        solvedSound.play();
    }
}

function initGame() {
    towers = [[], [], []];
    for (let i = NUM_DISKS; i >= 1; i--) {
        towers[0].push(i);
    }
    selectedDisk = null;
    selectedPeg = null;
    moveCount = 0;
    isAnimating = false;
    updateDisplay();
    updateMoves();
    document.getElementById('message').textContent = '';
}

function updateDisplay() {
    for (let i = 0; i < 3; i++) {
        const pegElement = document.getElementById(`peg-${i}`);
        pegElement.innerHTML = '';
        
        towers[i].forEach((diskSize, index) => {
            const disk = document.createElement('div');
            disk.className = `disk disk-${diskSize}`;
            disk.dataset.size = diskSize;
            disk.dataset.peg = i;
            
            const isTopDisk = index === towers[i].length - 1;
            
            if (!isTopDisk) {
                disk.classList.add('not-selectable');
            }
            
            disk.addEventListener('click', (e) => {
                e.stopPropagation();
                if (isTopDisk) {
                    handleDiskClick(i, diskSize);
                }
            });
            
            if (selectedPeg === i && towers[i][towers[i].length - 1] === diskSize) {
                disk.classList.add('selected');
            }
            
            pegElement.appendChild(disk);
        });
    }
    
    for (let i = 0; i < 3; i++) {
        const pegContainer = document.querySelector(`#peg-${i}`).parentElement;
        pegContainer.onclick = (e) => {
            if (e.target === pegContainer || e.target.classList.contains('peg') || e.target.classList.contains('peg-label')) {
                handlePegClick(i);
            }
        };
    }
}

function handleDiskClick(pegIndex, diskSize) {
    if (isAnimating) {
        return;
    }

    if (selectedDisk === null) {
        if (towers[pegIndex][towers[pegIndex].length - 1] === diskSize) {
            selectedDisk = diskSize;
            selectedPeg = pegIndex;
            playPickSound();
            updateDisplay();
        }
    } else {
        if (selectedPeg === pegIndex) {
            selectedDisk = null;
            selectedPeg = null;
            updateDisplay();
        }
    }
}

function handlePegClick(pegIndex) {
    if (isAnimating) {
        return;
    } 
    
    if (selectedDisk !== null && selectedPeg !== pegIndex) {
        if (isValidMove(selectedPeg, pegIndex)) {
            moveDisk(selectedPeg, pegIndex);
            selectedDisk = null;
            selectedPeg = null;
            moveCount++;
            updateMoves();
            updateDisplay();
            checkWin();
        } else {
            playErrorSound();
            showMessage('Невалиден ход! Не може да слагате по-голям диск върху по-малък.');
            setTimeout(() => {
                if (document.getElementById('message').textContent.includes('Невалиден')) {
                    document.getElementById('message').textContent = '';
                }
            }, 2000);
        }
    } else if (selectedDisk !== null && selectedPeg === pegIndex) {
        selectedDisk = null;
        selectedPeg = null;
        updateDisplay();
    }
}

function isValidMove(fromPeg, toPeg) {
    if (towers[fromPeg].length === 0) {
        return false;
    } 

    if (towers[toPeg].length === 0) {
        return true;
    } 
    
    const diskToMove = towers[fromPeg][towers[fromPeg].length - 1];
    const topDisk = towers[toPeg][towers[toPeg].length - 1];
    
    return diskToMove < topDisk;
}

function moveDisk(fromPeg, toPeg) {
    const disk = towers[fromPeg].pop();
    towers[toPeg].push(disk);
    playDropSound();
}

function updateMoves() {
    document.getElementById('moves').textContent = moveCount;
    document.getElementById('minMoves').textContent = minMoves;
}

function showMessage(msg, isSuccess = false) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = msg;
    messageEl.className = isSuccess ? 'message success' : 'message';
}

function checkWin() {
    if (towers[2].length === NUM_DISKS) {
        playSolvedSound();
        const message = moveCount === minMoves 
            ? `✓ Браво! Решихте играта с ${moveCount} хода (перфектно решение)!`
            : `✓ Честито! Решихте играта с ${moveCount} хода!`;
        showMessage(message, true);
    }
}

// Рекурсивен алгоритъм за решение на Кулата на Ханой
function solveTowerOfHanoi(n, fromPeg, toPeg, helperPeg, moves) {
    // Базов случай(base case): ако имаме само един диск
    if (n === 1) {
        moves.push([fromPeg, toPeg]); // Преместваме директно
        // от единият стълб на другия
        return;
    }

    // Рекурсивно преместване на n-1 диска върху помощния стълб
    solveTowerOfHanoi(n - 1, fromPeg, helperPeg, toPeg, moves);
    
    // Преместване на най-големия диск
    moves.push([fromPeg, toPeg]);

    // Рекурсивно преместване на n-1 диска върху целевия стълб
    solveTowerOfHanoi(n - 1, helperPeg, toPeg, fromPeg, moves);
}

async function showSolution() {
    if (isAnimating) {
        return;
    } 
    
    isAnimating = true;
    document.getElementById('solveBtn').disabled = true;
    
    initGame();
    showMessage('Гледайте решението...');
    
    const moves = [];
    solveTowerOfHanoi(NUM_DISKS, 0, 2, 1, moves);
    
    for (const [from, to] of moves) {
        await sleep(1000);
        moveDisk(from, to);
        moveCount++;
        updateMoves();
        updateDisplay();
    }
    
    await sleep(1000);
    showMessage(`✓ Решението е завършено с ${moveCount} хода!`, true);
    playSolvedSound();
    isAnimating = false;
    document.getElementById('solveBtn').disabled = false;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

document.getElementById('solveBtn').addEventListener('click', showSolution);
document.getElementById('resetBtn').addEventListener('click', initGame);


document.getElementById('closeModalBtn').addEventListener('click', () => {
    document.getElementById('rulesModal').classList.add('hidden');
});

document.getElementById('rulesBtn').addEventListener('click', () => {
    const modal = document.getElementById('rulesModal');
    modal.classList.remove('hidden');
    const modalContent = modal.querySelector('.modal-content');
    modalContent.scrollTop = 0;
});

function toggleMute() {
    isMuted = !isMuted;
    const muteBtn = document.getElementById('muteBtn');
    const icon = muteBtn.querySelector('i');
    
    if (isMuted) {
        icon.className = 'fa-solid fa-volume-xmark';
        muteBtn.classList.add('muted');
    } else {
        icon.className = 'fa-solid fa-volume-high';
        muteBtn.classList.remove('muted');
    }
}

window.addEventListener('load', () => {
    const modal = document.getElementById('rulesModal');
    modal.classList.remove('hidden');
    const modalContent = modal.querySelector('.modal-content');
    modalContent.scrollTop = 0;
    initAudio();
    
    document.getElementById('muteBtn').addEventListener('click', toggleMute);
});

initGame();

