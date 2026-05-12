const barStage = document.getElementById("barStage");
const startButton = document.getElementById("startBtn");
const stopButton = document.getElementById("stopBtn");
const resetButton = document.getElementById("resetBtn");
const randomButton = document.getElementById("randomBtn");
const sizeControl = document.getElementById("sizeControl");
const speedControl = document.getElementById("speedControl");
const swapCountElement = document.getElementById("swapCount");

let array = [];
let originalArray = [];
let bars = [];
let swaps = 0;
let isSorting = false;
let stopRequested = false;

function randomValue() {
    return Math.floor(Math.random() * 91) + 10;
}

function generateArray() {
    if (isSorting) {
        return;
    }

    const size = Number(sizeControl.value);
    array = Array.from({ length: size }, randomValue);
    originalArray = [...array];
    swaps = 0;
    updateSwapCount();
    renderBars();
}

function resetArray() {
    if (isSorting) {
        return;
    }

    array = [...originalArray];
    swaps = 0;
    updateSwapCount();
    renderBars();
}

function renderBars(active = {}) {
    barStage.innerHTML = "";
    const max = Math.max(...array);

    array.forEach((value, index) => {
        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.height = `${(value / max) * 100}%`;
        bar.title = String(value);

        if (active.pivot === index) {
            bar.classList.add("pivot");
        }

        if (active.compare ? .includes(index)) {
            bar.classList.add("compare");
        }

        if (active.swap ? .includes(index)) {
            bar.classList.add("swap");
        }

        if (active.sorted ? .includes(index)) {
            bar.classList.add("sorted");
        }

        barStage.appendChild(bar);
    });

    bars = [...document.querySelectorAll(".bar")];
}

function updateBars(active = {}) {
    const max = Math.max(...array);

    bars.forEach((bar, index) => {
        bar.className = "bar";
        bar.style.height = `${(array[index] / max) * 100}%`;
        bar.title = String(array[index]);

        if (active.pivot === index) {
            bar.classList.add("pivot");
        }

        if (active.compare ? .includes(index)) {
            bar.classList.add("compare");
        }

        if (active.swap ? .includes(index)) {
            bar.classList.add("swap");
        }

        if (active.sorted ? .includes(index)) {
            bar.classList.add("sorted");
        }
    });
}

function getDelay() {
    const speed = Number(speedControl.value);
    return 420 - speed * 3.8;
}

function sleep() {
    return new Promise((resolve) => setTimeout(resolve, getDelay()));
}

function shouldStop() {
    return stopRequested;
}

function updateSwapCount() {
    swapCountElement.textContent = swaps;
}

async function swap(firstIndex, secondIndex, pivotIndex) {
    if (shouldStop()) {
        return false;
    }

    if (firstIndex === secondIndex) {
        updateBars({ pivot: pivotIndex, compare: [firstIndex] });
        await sleep();
        return !shouldStop();
    }

    updateBars({ pivot: pivotIndex, swap: [firstIndex, secondIndex] });
    await sleep();

    if (shouldStop()) {
        return false;
    }

    [array[firstIndex], array[secondIndex]] = [array[secondIndex], array[firstIndex]];
    swaps++;
    updateSwapCount();
    updateBars({ pivot: pivotIndex, swap: [firstIndex, secondIndex] });
    await sleep();
    return !shouldStop();
}

async function partition(low, high) {
    const pivotValue = array[high];
    let smallerIndex = low - 1;

    updateBars({ pivot: high });
    await sleep();

    for (let current = low; current < high; current++) {
        if (shouldStop()) {
            return null;
        }

        updateBars({ pivot: high, compare: [current, smallerIndex + 1] });
        await sleep();

        if (array[current] < pivotValue) {
            smallerIndex++;
            const swapped = await swap(smallerIndex, current, high);

            if (!swapped) {
                return null;
            }
        }
    }

    const swapped = await swap(smallerIndex + 1, high, high);

    if (!swapped) {
        return null;
    }

    return smallerIndex + 1;
}

async function quicksort(low, high) {
    if (shouldStop()) {
        return;
    }

    if (low > high) {
        return;
    }

    if (low === high) {
        updateBars({ sorted: [low] });
        await sleep();
        return;
    }

    const pivotIndex = await partition(low, high);

    if (pivotIndex === null || shouldStop()) {
        return;
    }

    updateBars({ sorted: [pivotIndex] });
    await sleep();

    await quicksort(low, pivotIndex - 1);
    await quicksort(pivotIndex + 1, high);
}

async function startSort() {
    if (isSorting) {
        return;
    }

    isSorting = true;
    stopRequested = false;
    setControlsDisabled(true);
    await quicksort(0, array.length - 1);

    if (!stopRequested) {
        updateBars({ sorted: array.map((_, index) => index) });
    } else {
        updateBars();
    }

    isSorting = false;
    setControlsDisabled(false);
}

function setControlsDisabled(disabled) {
    startButton.disabled = disabled;
    stopButton.disabled = !disabled;
    randomButton.disabled = disabled;
    resetButton.disabled = disabled;
    sizeControl.disabled = disabled;
}

function stopSort() {
    stopRequested = true;
    stopButton.disabled = true;
}

startButton.addEventListener("click", startSort);
stopButton.addEventListener("click", stopSort);
resetButton.addEventListener("click", resetArray);
randomButton.addEventListener("click", generateArray);
sizeControl.addEventListener("input", generateArray);
speedControl.addEventListener("input", () => {});

generateArray();