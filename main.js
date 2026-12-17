var previous = "";         
var operator = "";         
var current = "";          
var justCalculated = false;
var errorcolor = false;
var historyArr = JSON.parse(localStorage.getItem("history")) || [];


function updateDisplay() {
    var displayValue = previous + operator + current;
    document.getElementById("display").value = displayValue;
    localStorage.setItem("lastDisplay", displayValue);
}

var savedDisplay = localStorage.getItem("lastDisplay");
if (savedDisplay) {
    current = savedDisplay;
    document.getElementById("display").value = savedDisplay;
}

function clearError() {
    errorcolor = false;
    document.getElementById("display").classList.remove("error");
}
function showError(message) {
    previous = "";
    operator = "";
    current = "";
    justCalculated = false;
    errorcolor = true;
    const display = document.getElementById("display");
    display.value = message;
    display.classList.add("error");
    return false;
}

function addNumber(value) {
    if (errorcolor) {
        clearError();
    }
    value = String(value);
    var operators = ["+", "-", "*", "/"];

    if (operators.includes(value)) {
        if (chooseOperator(value) === false) return;   
    } else if (value === ".") {
        addDot();
    } else {
        addDigit(value);
    }

    updateDisplay();
}

function addDigit(d) {
    if (justCalculated) {
        current = "";
        justCalculated = false;
    }
    current = current === "0" ? d : current + d;    
}

function addDot() {
    if (justCalculated) {
        current = "";
        justCalculated = false;
    }
    if (current.includes(".")) return;               

    current = (current === "" || current === "-") ? current + "0." : current + ".";
}

function chooseOperator(op) {
    if (current === "" && previous === "") {
        if (op === "-") current = "-";
        return;
    }
    if (current === "-") return;

    if (current === "") {
        operator = op;
        return;
    }

    if (previous !== "" && operator !== "") {
        if (!calculate()) return false;
    }

    previous = current;
    current = "";
    operator = op;
    justCalculated = false;
}

function calculate() {
    if (operator === "" || previous === "" || current === "" || current === "-") return true;

    var a = Number(previous);
    var b = Number(current);
    var result;

    switch (operator) {
        case "+":
            result = a + b;
            break;
        case "-":
            result = a - b;
            break;
        case "*":
            result = a * b;
            break;
        case "/":
            if (b === 0) return showError("Cannot divide by 0");
            result = a / b;
            break;
    }

    if (!Number.isFinite(result)) return showError("Error");

    var expr = a + " " + operator + " " + b;
    current = String(parseFloat(result.toFixed(8)));
    previous = "";
    operator = "";
    justCalculated = true;
    updateDisplay();
    addToHistory(expr + " = " + current);
    return true;
}

function percent() {
    if (current === "" || current === "-") return;
    current = String(parseFloat((Number(current) / 100).toFixed(8)));
    updateDisplay();
}

function toggleSign() {
    if (current === "" || current === "-") return;
    current = current.startsWith("-") ? current.slice(1) : "-" + current;
    updateDisplay();
}

function deleteLast() {
    if (errorcolor) clearError();
    if (current !== "") {
        current = current.slice(0, -1);
        if (current === "-") current = "";
    } else if (operator !== "") {
        current = previous;
        previous = "";
        operator = "";
    }
    justCalculated = false;
    updateDisplay();
}

function clearDisplay() {
    previous = "";
    operator = "";
    current = "";
    justCalculated = false;
    clearError();
    updateDisplay();
}




document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;

    var key = e.key;

    if ((key.length === 1 && key >= "0" && key <= "9") || ["+", "-", "*", "/", "."].includes(key)) {
        e.preventDefault();
        addNumber(key);
    } else if (key === "=" || key === "Enter") {
        e.preventDefault();
        calculate();
    } else if (key === "%") {
        e.preventDefault();
        percent();
    } else if (key === "Backspace") {
        e.preventDefault();
        deleteLast();
    } else if (key === "Escape") {
        e.preventDefault();
        clearDisplay();
    }
});



function darkmode() {
    var element = document.body;
    element.classList.toggle("dark-mode");

    var isDark = element.classList.contains("dark-mode");
    document.getElementById("dark-mod").innerHTML = isDark ? "☀️" : "🌙";
    localStorage.setItem("theme", isDark ? "dark" : "light");
}


if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    var btn = document.getElementById("dark-mod");
    if (btn) btn.innerHTML = "☀️";
}



function addToHistory(text) {
    historyArr.unshift(text);
    localStorage.setItem("history", JSON.stringify(historyArr));
    showHistory();
}

function showHistory() {
    var list = document.getElementById("history-select");
        list.innerHTML = '<option value="">History</option>'; 

    for (var i = 0; i < historyArr.length; i++) {
        var opt = document.createElement("option");
        opt.value = historyArr[i].split(" = ")[1];
        opt.textContent = historyArr[i];
        list.appendChild(opt);
    }
}

function selectHistoryItem() {
    var list = document.getElementById("history-select");
    if (list.value === "") return;

    current = list.value;
    previous = "";
    operator = "";
    justCalculated = true;
    updateDisplay();
    list.value = "";
    clearError();
}

function clearHistory() {
    historyArr = [];
    localStorage.removeItem("history");
    showHistory();
}

showHistory();