
const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");
const buttons = document.querySelectorAll("button");

let expression = "";
let justCalculated = false;

function updateDisplay() {
    resultDisplay.value = expression || "0";
    expressionDisplay.textContent = expression;
}

// Add numbers and operators
function appendValue(value) {
    if (justCalculated) {
        if (!["+", "-", "*", "/", "%"].includes(value)) {
            expression = "";
        }
        justCalculated = false;
    }

    const lastNumber = expression.split(/[+\-*/%]/).pop();

    // Prevent multiple decimal points in one number
    if (value === ".") {
        if (lastNumber.includes(".")) return;
        if (lastNumber === "") expression += "0";
    }

    // Prevent consecutive operators
    if (["+", "-", "*", "/", "%"].includes(value)) {
        if (expression === "" && value !== "-") return;

        if (/[+\-*/%]$/.test(expression)) {
            if (value === "-" && !expression.endsWith("-")) {
                expression += value;
            } else {
                expression = expression.slice(0, -1) + value;
            }
            updateDisplay();
            return;
        }
    }

    expression += value;
    updateDisplay();
}

// Clear calculator
function clearCalculator() {
    expression = "";
    justCalculated = false;
    updateDisplay();
}

// Delete last character
function deleteLast() {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
}

// Custom calculation parser - no eval()
function calculateExpression(input) {
    const tokens = input.match(/\d*\.?\d+|[+\-*/%]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function parseNumber() {
        let sign = 1;

        if (tokens[position] === "-") {
            sign = -1;
            position++;
        }

        const token = tokens[position++];

        if (!token || !/^\d*\.?\d+$/.test(token)) {
            throw new Error("Invalid number");
        }

        return sign * parseFloat(token);
    }

    function parseTerm() {
        let value = parseNumber();

        while (["*", "/", "%"].includes(tokens[position])) {
            const operator = tokens[position++];
            const next = parseNumber();

            if (operator === "*") value *= next;

            if (operator === "/") {
                if (next === 0) throw new Error("Cannot divide by zero");
                value /= next;
            }

            if (operator === "%") {
                if (next === 0) throw new Error("Cannot divide by zero");
                value %= next;
            }
        }

        return value;
    }

    function parseExpression() {
        let value = parseTerm();

        while (tokens[position] === "+" || tokens[position] === "-") {
            const operator = tokens[position++];
            const next = parseTerm();

            if (operator === "+") value += next;
            if (operator === "-") value -= next;
        }

        return value;
    }

    const answer = parseExpression();

    if (position !== tokens.length || !Number.isFinite(answer)) {
        throw new Error("Invalid expression");
    }

    return parseFloat(answer.toPrecision(12));
}

// Calculate result
function calculate() {
    if (!expression) return;

    try {
        const answer = calculateExpression(expression);

        expressionDisplay.textContent = expression + " =";
        expression = String(answer);
        resultDisplay.value = expression;

        justCalculated = true;

    } catch (error) {
        resultDisplay.value = "Error";
        expressionDisplay.textContent = error.message;

        expression = "";
        justCalculated = true;
    }
}

// Event listeners for all buttons
buttons.forEach(button => {
    button.addEventListener("click", () => {
        const value = button.dataset.value;
        const action = button.dataset.action;

        if (action === "clear") {
            clearCalculator();
        } else if (action === "delete") {
            deleteLast();
        } else if (action === "calculate") {
            calculate();
        } else if (value) {
            appendValue(value);
        }
    });
});

// Keyboard support
document.addEventListener("keydown", event => {
    if (/^[0-9.]$/.test(event.key)) {
        appendValue(event.key);
    } else if (["+", "-", "*", "/", "%"].includes(event.key)) {
        appendValue(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    } else if (event.key === "Backspace") {
        deleteLast();
    } else if (event.key === "Escape") {
        clearCalculator();
    }
});

updateDisplay();
