const container = document.getElementById("container");
const generateBtn = document.getElementById("generate-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");
const speedSlider = document.getElementById("speed-slider");
const sizeSlider = document.getElementById("size-slider");
const algoButtons = document.querySelectorAll(".btn-algo");

// Metric DOM targets
const currentAlgoText = document.getElementById("current-algo");
const comparisonText = document.getElementById("comparison-count");
const swapText = document.getElementById("swap-count");
const timeCompText = document.getElementById("time-complexity");
const spaceCompText = document.getElementById("space-complexity");

let dataset = [];
let isSorting = false;
let isPaused = false;
let stopRequested = false;

// Complexities Profiles
const metadata = {
    bubble: { name: "Bubble Sort", time: "O(n²)", space: "O(1)" },
    selection: { name: "Selection Sort", time: "O(n²)", space: "O(1)" },
    insertion: { name: "Insertion Sort", time: "O(n²)", space: "O(1)" },
    merge: { name: "Merge Sort", time: "O(n log n)", space: "O(n)" },
    quick: { name: "Quick Sort", time: "O(n log n)", space: "O(log n)" },
    heap: { name: "Heap Sort", time: "O(n log n)", space: "O(1)" }
};

let metrics = { comparisons: 0, swaps: 0 };

function updateMetricsDisplay() {
    comparisonText.innerText = metrics.comparisons;
    swapText.innerText = metrics.swaps;
}

function generateRandomDataset() {
    if (isSorting) return;
    container.innerHTML = "";
    dataset = [];
    metrics = { comparisons: 0, swaps: 0 };
    updateMetricsDisplay();
    
    const size = parseInt(sizeSlider.value);
    for (let i = 0; i < size; i++) {
        let randomHeight = Math.floor(Math.random() * 300) + 20;
        dataset.push(randomHeight);

        const bar = document.createElement("div");
        bar.classList.add("bar");
        bar.style.height = `${randomHeight}px`;
        container.appendChild(bar);
    }
}

// State Control System
async function executionDelay() {
    while (isPaused) {
        if (stopRequested) return;
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    return new Promise(resolve => setTimeout(resolve, parseInt(speedSlider.value)));
}

function toggleControls(sortingActive) {
    isSorting = sortingActive;
    generateBtn.disabled = sortingActive;
    sizeSlider.disabled = sortingActive;
    algoButtons.forEach(btn => btn.disabled = sortingActive);
    pauseBtn.disabled = !sortingActive;
    
    if (!sortingActive) {
        pauseBtn.innerText = "Pause";
        isPaused = false;
    }
}

function setVisuals(index, color, height = null) {
    let bars = document.getElementsByClassName("bar");
    if (!bars[index]) return;
    if (color) bars[index].style.backgroundColor = color;
    if (height !== null) bars[index].style.height = `${height}px`;
}

function setAlgorithmMeta(key) {
    currentAlgoText.innerText = metadata[key].name;
    timeCompText.innerText = metadata[key].time;
    spaceCompText.innerText = metadata[key].space;
}

// PLAYBACK INTERACTION ACTIONS
pauseBtn.addEventListener("click", () => {
    if (!isSorting) return;
    isPaused = !isPaused;
    pauseBtn.innerText = isPaused ? "Resume" : "Pause";
});

resetBtn.addEventListener("click", async () => {
    if (isSorting) {
        stopRequested = true;
        isPaused = false; 
        // Small buffer delay to allow loops to terminate naturally
        await new Promise(resolve => setTimeout(resolve, 150));
    }
    stopRequested = false;
    toggleControls(false);
    generateRandomDataset();
});

// 1. BUBBLE SORT ROUTINE
async function runBubbleSort() {
    toggleControls(true);
    setAlgorithmMeta("bubble");
    let bars = document.getElementsByClassName("bar");

    for (let i = 0; i < dataset.length - 1; i++) {
        for (let j = 0; j < dataset.length - i - 1; j++) {
            if (stopRequested) return;
            
            setVisuals(j, "var(--color-compare)");
            setVisuals(j + 1, "var(--color-compare)");
            metrics.comparisons++;
            updateMetricsDisplay();

            await executionDelay();

            if (dataset[j] > dataset[j + 1]) {
                let temp = dataset[j];
                dataset[j] = dataset[j + 1];
                dataset[j + 1] = temp;

                setVisuals(j, "var(--color-swap)", dataset[j]);
                setVisuals(j + 1, "var(--color-swap)", dataset[j + 1]);
                metrics.swaps++;
                updateMetricsDisplay();
                await executionDelay();
            }

            setVisuals(j, "var(--color-default)");
            setVisuals(j + 1, "var(--color-default)");
        }
        setVisuals(dataset.length - 1 - i, "var(--color-sorted)");
    }
    setVisuals(0, "var(--color-sorted)");
    toggleControls(false);
}

// 2. SELECTION SORT ROUTINE
async function runSelectionSort() {
    toggleControls(true);
    setAlgorithmMeta("selection");

    for (let i = 0; i < dataset.length; i++) {
        let minIndex = i;
        setVisuals(i, "var(--color-compare)");

        for (let j = i + 1; j < dataset.length; j++) {
            if (stopRequested) return;

            setVisuals(j, "var(--color-compare)");
            metrics.comparisons++;
            updateMetricsDisplay();
            await executionDelay();

            if (dataset[j] < dataset[minIndex]) {
                if (minIndex !== i) setVisuals(minIndex, "var(--color-default)");
                minIndex = j;
                setVisuals(minIndex, "var(--color-swap)");
            } else {
                setVisuals(j, "var(--color-default)");
            }
        }

        if (minIndex !== i) {
            let temp = dataset[i];
            dataset[i] = dataset[minIndex];
            dataset[minIndex] = temp;

            setVisuals(i, "var(--color-swap)", dataset[i]);
            setVisuals(minIndex, "var(--color-swap)", dataset[minIndex]);
            metrics.swaps++;
            updateMetricsDisplay();
            await executionDelay();
            setVisuals(minIndex, "var(--color-default)");
        }
        setVisuals(i, "var(--color-sorted)");
    }
    toggleControls(false);
}

// 3. INSERTION SORT ROUTINE
async function runInsertionSort() {
    toggleControls(true);
    setAlgorithmMeta("insertion");

    setVisuals(0, "var(--color-sorted)");
    for (let i = 1; i < dataset.length; i++) {
        let key = dataset[i];
        let j = i - 1;
        
        setVisuals(i, "var(--color-compare)");
        await executionDelay();

        while (j >= 0 && dataset[j] > key) {
            if (stopRequested) return;

            setVisuals(j, "var(--color-compare)");
            metrics.comparisons++;
            dataset[j + 1] = dataset[j];
            setVisuals(j + 1, "var(--color-swap)", dataset[j + 1]);
            
            metrics.swaps++;
            updateMetricsDisplay();
            await executionDelay();
            
            setVisuals(j, "var(--color-sorted)");
            j--;
        }
        if (j >= 0) {
            metrics.comparisons++; 
            updateMetricsDisplay();
        }
        
        dataset[j + 1] = key;
        setVisuals(j + 1, "var(--color-swap)", key);
        await executionDelay();

        for (let k = 0; k <= i; k++) {
            setVisuals(k, "var(--color-sorted)");
        }
    }
    toggleControls(false);
}

// 4. MERGE SORT ROUTINE
async function runMergeSort() {
    toggleControls(true);
    setAlgorithmMeta("merge");
    await mergeSortDivide(0, dataset.length - 1);
    if (!stopRequested) {
        for (let i = 0; i < dataset.length; i++) setVisuals(i, "var(--color-sorted)");
    }
    toggleControls(false);
}

async function mergeSortDivide(start, end) {
    if (start >= end || stopRequested) return;
    const mid = Math.floor((start + end) / 2);
    await mergeSortDivide(start, mid);
    await mergeSortDivide(mid + 1, end);
    await mergeSortConquer(start, mid, end);
}

async function mergeSortConquer(start, mid, end) {
    if (stopRequested) return;
    let leftArr = dataset.slice(start, mid + 1);
    let rightArr = dataset.slice(mid + 1, end + 1);
    
    let i = 0, j = 0, k = start;
    
    while (i < leftArr.length && j < rightArr.length) {
        if (stopRequested) return;
        setVisuals(start + i, "var(--color-compare)");
        setVisuals(mid + 1 + j, "var(--color-compare)");
        metrics.comparisons++;
        updateMetricsDisplay();
        await executionDelay();
        
        if (leftArr[i] <= rightArr[j]) {
            dataset[k] = leftArr[i];
            setVisuals(k, "var(--color-swap)", dataset[k]);
            i++;
        } else {
            dataset[k] = rightArr[j];
            setVisuals(k, "var(--color-swap)", dataset[k]);
            j++;
        }
        metrics.swaps++;
        updateMetricsDisplay();
        setVisuals(k, "var(--color-default)");
        k++;
    }
    
    while (i < leftArr.length) {
        if (stopRequested) return;
        dataset[k] = leftArr[i];
        setVisuals(k, "var(--color-swap)", dataset[k]);
        metrics.swaps++;
        updateMetricsDisplay();
        await executionDelay();
        setVisuals(k, "var(--color-default)");
        i++;
        k++;
    }
    
    while (j < rightArr.length) {
        if (stopRequested) return;
        dataset[k] = rightArr[j];
        setVisuals(k, "var(--color-swap)", dataset[k]);
        metrics.swaps++;
        updateMetricsDisplay();
        await executionDelay();
        setVisuals(k, "var(--color-default)");
        j++;
        k++;
    }
}

// 5. QUICK SORT ROUTINE
async function runQuickSort() {
    toggleControls(true);
    setAlgorithmMeta("quick");
    await quickSortHelper(0, dataset.length - 1);
    if (!stopRequested) {
        for (let i = 0; i < dataset.length; i++) setVisuals(i, "var(--color-sorted)");
    }
    toggleControls(false);
}

async function quickSortHelper(low, high) {
    if (low < high && !stopRequested) {
        let pivotIndex = await quickPartition(low, high);
        await quickSortHelper(low, pivotIndex - 1);
        await quickSortHelper(pivotIndex + 1, high);
    }
}

async function quickPartition(low, high) {
    let pivot = dataset[high];
    setVisuals(high, "var(--color-compare)");
    let i = low - 1;

    for (let j = low; j < high; j++) {
        if (stopRequested) return;
        setVisuals(j, "var(--color-compare)");
        metrics.comparisons++;
        updateMetricsDisplay();
        await executionDelay();

        if (dataset[j] < pivot) {
            i++;
            let temp = dataset[i];
            dataset[i] = dataset[j];
            dataset[j] = temp;
            
            setVisuals(i, "var(--color-swap)", dataset[i]);
            setVisuals(j, "var(--color-swap)", dataset[j]);
            metrics.swaps++;
            updateMetricsDisplay();
            await executionDelay();
        }
        setVisuals(j, "var(--color-default)");
    }
    
    let temp = dataset[i + 1];
    dataset[i + 1] = dataset[high];
    dataset[high] = temp;
    
    setVisuals(i + 1, "var(--color-swap)", dataset[i + 1]);
    setVisuals(high, "var(--color-swap)", dataset[high]);
    metrics.swaps++;
    updateMetricsDisplay();
    await executionDelay();
    
    setVisuals(high, "var(--color-default)");
    return i + 1;
}

// 6. HEAP SORT ROUTINE
async function runHeapSort() {
    toggleControls(true);
    setAlgorithmMeta("heap");
    let n = dataset.length;

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        if (stopRequested) return;
        await heapify(n, i);
    }

    for (let i = n - 1; i > 0; i--) {
        if (stopRequested) return;
        let temp = dataset[0];
        dataset[0] = dataset[i];
        dataset[i] = temp;

        setVisuals(0, "var(--color-swap)", dataset[0]);
        setVisuals(i, "var(--color-swap)", dataset[i]);
        metrics.swaps++;
        updateMetricsDisplay();
        await executionDelay();

        setVisuals(i, "var(--color-sorted)");
        await heapify(i, 0);
    }
    setVisuals(0, "var(--color-sorted)");
    toggleControls(false);
}

async function heapify(n, i) {
    if (stopRequested) return;
    let largest = i;
    let left = 2 * i + 1;
    let right = 2 * i + 2;

    if (left < n) {
        metrics.comparisons++;
        setVisuals(left, "var(--color-compare)");
        setVisuals(largest, "var(--color-compare)");
        await executionDelay();
        if (dataset[left] > dataset[largest]) largest = left;
        setVisuals(left, "var(--color-default)");
        setVisuals(largest, "var(--color-default)");
    }

    if (right < n) {
        metrics.comparisons++;
        setVisuals(right, "var(--color-compare)");
        setVisuals(largest, "var(--color-compare)");
        await executionDelay();
        if (dataset[right] > dataset[largest]) largest = right;
        setVisuals(right, "var(--color-default)");
        setVisuals(largest, "var(--color-default)");
    }

    if (largest !== i) {
        let swap = dataset[i];
        dataset[i] = dataset[largest];
        dataset[largest] = swap;

        setVisuals(i, "var(--color-swap)", dataset[i]);
        setVisuals(largest, "var(--color-swap)", dataset[largest]);
        metrics.swaps++;
        updateMetricsDisplay();
        await executionDelay();

        setVisuals(i, "var(--color-default)");
        setVisuals(largest, "var(--color-default)");

        await heapify(n, largest);
    }
}

// Bound Event listeners
generateBtn.addEventListener("click", generateRandomDataset);
sizeSlider.addEventListener("input", generateRandomDataset);

document.getElementById("bubble-btn").addEventListener("click", runBubbleSort);
document.getElementById("selection-btn").addEventListener("click", runSelectionSort);
document.getElementById("insertion-btn").addEventListener("click", runInsertionSort);
document.getElementById("merge-btn").addEventListener("click", runMergeSort);
document.getElementById("quick-btn").addEventListener("click", runQuickSort);
document.getElementById("heap-btn").addEventListener("click", runHeapSort);

// Initial call
generateRandomDataset();