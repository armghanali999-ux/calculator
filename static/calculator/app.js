(() => {
  "use strict";

  const calculator = document.getElementById("calculator");
  const currentDisplay = document.getElementById("currentExpression");
  const previousDisplay = document.getElementById("previousExpression");
  const modeSwitch = document.getElementById("modeSwitch");
  const modeLabel = document.getElementById("modeLabel");
  const switchThumb = document.getElementById("switchThumb");
  const scientificPad = document.getElementById("scientificPad");
  const basicPad = document.getElementById("basicPad");
  const degButton = document.getElementById("degButton");
  const radButton = document.getElementById("radButton");
  const historyList = document.getElementById("historyList");
  const clearHistoryButton = document.getElementById("clearHistory");
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-choice]"));
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const operators = new Set(["+", "−", "×", "÷", "^"]);
  const functionNames = [
    "asin",
    "acos",
    "atan",
    "sqrt",
    "sin",
    "cos",
    "tan",
    "log",
    "ln",
  ];

  const scientificKeys = [
    { label: "sin", value: "sin(" },
    { label: "cos", value: "cos(" },
    { label: "tan", value: "tan(" },
    { label: "π", value: "π" },
    { label: "e", value: "e" },
    { label: "log", value: "log(" },
    { label: "ln", value: "ln(" },
    { label: "√", value: "sqrt(", ariaLabel: "Square root" },
    { label: "xʸ", value: "^", ariaLabel: "Power" },
    { label: "n!", value: "!" },
    { label: "(", value: "(" },
    { label: ")", value: ")" },
    { label: "sin⁻¹", value: "asin(" },
    { label: "cos⁻¹", value: "acos(" },
    { label: "tan⁻¹", value: "atan(" },
  ];

  const basicKeys = [
    { label: "AC", action: "clear", type: "danger" },
    { label: "+/−", action: "sign", type: "action" },
    { label: "%", value: "%", type: "action" },
    { label: "÷", value: "÷", type: "operator" },
    { label: "7", value: "7" },
    { label: "8", value: "8" },
    { label: "9", value: "9" },
    { label: "×", value: "×", type: "operator" },
    { label: "4", value: "4" },
    { label: "5", value: "5" },
    { label: "6", value: "6" },
    { label: "−", value: "−", type: "operator" },
    { label: "1", value: "1" },
    { label: "2", value: "2" },
    { label: "3", value: "3" },
    { label: "+", value: "+", type: "operator" },
    { label: "⌫", action: "backspace", type: "action", ariaLabel: "Backspace" },
    { label: "0", value: "0" },
    { label: ".", value: "." },
    { label: "=", action: "equals", type: "equals" },
  ];

  let expression = "";
  let previousExpression = "";
  let angleMode = "deg";
  let mode = "basic";
  let justCalculated = false;
  let hasError = false;
  let history = [];

  function createKey(item, isScientific = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `key ${isScientific ? "science" : item.type || ""}`.trim();
    button.textContent = item.label;
    button.setAttribute("aria-label", item.ariaLabel || item.label);

    if (item.value !== undefined) {
      button.dataset.value = item.value;
    }
    if (item.action) {
      button.dataset.action = item.action;
    }
    return button;
  }

  scientificKeys.forEach((item) => scientificPad.append(createKey(item, true)));
  basicKeys.forEach((item) => basicPad.append(createKey(item)));

  function updateDisplay() {
    currentDisplay.textContent = expression || "0";
    currentDisplay.classList.toggle("error", hasError);
    previousDisplay.textContent = previousExpression || "\u00a0";
    requestAnimationFrame(() => {
      currentDisplay.scrollLeft = currentDisplay.scrollWidth;
    });
  }

  function resetError() {
    if (!hasError) return;
    expression = "";
    previousExpression = "";
    hasError = false;
  }

  function finalCharacter() {
    return expression.slice(-1);
  }

  function needsImplicitMultiply(value) {
    if (!expression) return false;
    const previous = finalCharacter();
    const startsValue =
      /^[0-9πe(]/.test(value) || functionNames.some((name) => value.startsWith(name));
    const endsValue = /[0-9πe)!%]/.test(previous);

    if (!startsValue || !endsValue) return false;
    if (/^[0-9.]/.test(value) && /[0-9.]$/.test(expression)) return false;
    return true;
  }

  function canCloseParenthesis() {
    let depth = 0;
    for (const character of expression) {
      if (character === "(") depth += 1;
      if (character === ")") depth -= 1;
    }
    return (
      depth > 0 &&
      expression.length > 0 &&
      !operators.has(finalCharacter()) &&
      finalCharacter() !== "("
    );
  }

  function appendValue(incomingValue) {
    let value = incomingValue;
    resetError();

    if (justCalculated) {
      if (!operators.has(value) && value !== "%" && value !== "!") {
        expression = "";
        previousExpression = "";
      }
      justCalculated = false;
    }

    if (operators.has(value)) {
      if (!expression && value !== "−") return;
      if (operators.has(finalCharacter())) {
        if (value === "−" && finalCharacter() !== "−") {
          expression += value;
        } else {
          expression = expression.slice(0, -1) + value;
        }
        updateDisplay();
        return;
      }
    }

    if (value === ".") {
      const segment = expression.split(/[+−×÷^()%!]/).pop();
      if (segment.includes(".")) return;
      if (!segment) value = "0.";
    }

    if (value === ")" && !canCloseParenthesis()) return;
    if (
      (value === "%" || value === "!") &&
      (!expression || operators.has(finalCharacter()) || finalCharacter() === "(")
    ) {
      return;
    }

    if (needsImplicitMultiply(value)) expression += "×";
    expression += value;
    updateDisplay();
  }

  function clearAll() {
    expression = "";
    previousExpression = "";
    justCalculated = false;
    hasError = false;
    updateDisplay();
  }

  function backspace() {
    resetError();
    justCalculated = false;
    const matchedFunction = functionNames.find((name) => expression.endsWith(`${name}(`));
    expression = matchedFunction
      ? expression.slice(0, -(matchedFunction.length + 1))
      : expression.slice(0, -1);
    updateDisplay();
  }

  function toggleSign() {
    resetError();
    if (!expression) {
      expression = "−";
    } else {
      const match = expression.match(/(−?(?:\d*\.?\d+(?:e[+−]?\d+)?|π|e))$/i);
      if (!match) {
        expression = `−(${expression})`;
      } else {
        const value = match[1];
        const start = expression.length - value.length;
        expression = value.startsWith("−")
          ? expression.slice(0, start) + value.slice(1)
          : `${expression.slice(0, start)}−${value}`;
      }
    }
    justCalculated = false;
    updateDisplay();
  }

  function formatNumber(value) {
    if (!Number.isFinite(value)) throw new Error("Result is not finite");
    const clean = Math.abs(value) < 1e-12 ? 0 : value;

    if (Math.abs(clean) >= 1e12 || (Math.abs(clean) > 0 && Math.abs(clean) < 1e-9)) {
      return clean.toExponential(9).replace(/\.?0+e/, "e");
    }
    return Number(clean.toPrecision(12)).toString();
  }

  function tokenize(input) {
    const normalized = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    const tokens = [];
    let index = 0;

    while (index < normalized.length) {
      const character = normalized[index];

      if (/\s/.test(character)) {
        index += 1;
        continue;
      }

      if (/[0-9.]/.test(character)) {
        const match = normalized
          .slice(index)
          .match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
        if (!match) throw new Error("Invalid number");
        const value = Number(match[0]);
        if (!Number.isFinite(value)) throw new Error("Invalid number");
        tokens.push({ type: "number", value });
        index += match[0].length;
        continue;
      }

      if (/[a-z]/i.test(character)) {
        const match = normalized.slice(index).match(/^[a-z]+/i);
        tokens.push({ type: "identifier", value: match[0].toLowerCase() });
        index += match[0].length;
        continue;
      }

      if (character === "π") {
        tokens.push({ type: "identifier", value: "pi" });
        index += 1;
        continue;
      }

      if ("+-*/^()!%".includes(character)) {
        tokens.push({ type: "symbol", value: character });
        index += 1;
        continue;
      }

      throw new Error("Unsupported character");
    }

    tokens.push({ type: "eof", value: "" });
    return tokens;
  }

  function factorial(value) {
    if (!Number.isInteger(value) || value < 0) {
      throw new Error("Factorial needs a non-negative integer");
    }
    if (value > 170) throw new Error("Factorial is too large");

    let result = 1;
    for (let number = 2; number <= value; number += 1) result *= number;
    return result;
  }

  function applyFunction(name, value) {
    const toRadians = (angle) =>
      angleMode === "deg" ? (angle * Math.PI) / 180 : angle;
    const fromRadians = (angle) =>
      angleMode === "deg" ? (angle * 180) / Math.PI : angle;

    switch (name) {
      case "sin":
        return Math.sin(toRadians(value));
      case "cos":
        return Math.cos(toRadians(value));
      case "tan":
        return Math.tan(toRadians(value));
      case "asin":
        if (value < -1 || value > 1) throw new Error("asin domain is −1 to 1");
        return fromRadians(Math.asin(value));
      case "acos":
        if (value < -1 || value > 1) throw new Error("acos domain is −1 to 1");
        return fromRadians(Math.acos(value));
      case "atan":
        return fromRadians(Math.atan(value));
      case "log":
        if (value <= 0) throw new Error("Log input must be positive");
        return Math.log10(value);
      case "ln":
        if (value <= 0) throw new Error("Ln input must be positive");
        return Math.log(value);
      case "sqrt":
        if (value < 0) throw new Error("Square root input must be non-negative");
        return Math.sqrt(value);
      default:
        throw new Error("Unknown function");
    }
  }

  function evaluate(input) {
    const tokens = tokenize(input);
    let position = 0;
    const peek = () => tokens[position];
    const consume = (value) => {
      if (peek().value !== value) throw new Error(`Expected ${value}`);
      return tokens[position++];
    };

    function parseExpression() {
      let value = parseTerm();
      while (peek().value === "+" || peek().value === "-") {
        const operator = tokens[position++].value;
        const right = parseTerm();
        value = operator === "+" ? value + right : value - right;
      }
      return value;
    }

    function parseTerm() {
      let value = parseUnary();
      while (peek().value === "*" || peek().value === "/") {
        const operator = tokens[position++].value;
        const right = parseUnary();
        if (operator === "/" && right === 0) throw new Error("Cannot divide by zero");
        value = operator === "*" ? value * right : value / right;
      }
      return value;
    }

    function parseUnary() {
      if (peek().value === "+") {
        position += 1;
        return parseUnary();
      }
      if (peek().value === "-") {
        position += 1;
        return -parseUnary();
      }
      return parsePower();
    }

    function parsePower() {
      let value = parsePostfix();
      if (peek().value === "^") {
        position += 1;
        value = Math.pow(value, parseUnary());
      }
      return value;
    }

    function parsePostfix() {
      let value = parsePrimary();
      while (peek().value === "!" || peek().value === "%") {
        const operator = tokens[position++].value;
        value = operator === "!" ? factorial(value) : value / 100;
      }
      return value;
    }

    function parsePrimary() {
      const token = peek();

      if (token.type === "number") {
        position += 1;
        return token.value;
      }

      if (token.value === "(") {
        position += 1;
        const value = parseExpression();
        consume(")");
        return value;
      }

      if (token.type === "identifier") {
        position += 1;
        if (token.value === "pi") return Math.PI;
        if (token.value === "e") return Math.E;
        if (!functionNames.includes(token.value)) throw new Error("Unknown function");

        consume("(");
        const argument = parseExpression();
        consume(")");
        return applyFunction(token.value, argument);
      }

      throw new Error("Incomplete expression");
    }

    const result = parseExpression();
    if (peek().type !== "eof") throw new Error("Check the expression");
    if (!Number.isFinite(result)) throw new Error("Result is not finite");
    return result;
  }

  function calculate() {
    if (!expression || hasError) return;

    try {
      const source = expression;
      const result = formatNumber(evaluate(source)).replace(/-/g, "−");
      previousExpression = `${source} =`;
      expression = result;
      history.unshift({
        id: `${Date.now()}-${Math.random()}`,
        expression: source,
        result,
      });
      history = history.slice(0, 12);
      justCalculated = true;
      hasError = false;
      renderHistory();
    } catch (error) {
      previousExpression = expression;
      expression = error.message || "Invalid expression";
      justCalculated = false;
      hasError = true;
    }
    updateDisplay();
  }

  function handleAction(action) {
    if (action === "clear") clearAll();
    if (action === "backspace") backspace();
    if (action === "sign") toggleSign();
    if (action === "equals") calculate();
  }

  function renderHistory() {
    historyList.replaceChildren();
    clearHistoryButton.disabled = history.length === 0;

    if (!history.length) {
      const empty = document.createElement("div");
      empty.className = "empty-history";

      const icon = document.createElement("span");
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "↗";

      const message = document.createElement("p");
      message.textContent = "Completed calculations will appear here.";
      empty.append(icon, message);
      historyList.append(empty);
      return;
    }

    history.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "history-item";
      button.title = "Use this result";

      const source = document.createElement("span");
      source.textContent = item.expression;

      const result = document.createElement("strong");
      result.textContent = `= ${item.result}`;

      button.append(source, result);
      button.addEventListener("click", () => {
        expression = item.result;
        previousExpression = `${item.expression} =`;
        hasError = false;
        justCalculated = true;
        updateDisplay();
      });
      historyList.append(button);
    });
  }

  function setAngleMode(nextMode) {
    angleMode = nextMode;
    const isDegrees = nextMode === "deg";
    degButton.classList.toggle("active", isDegrees);
    radButton.classList.toggle("active", !isDegrees);
    degButton.setAttribute("aria-pressed", String(isDegrees));
    radButton.setAttribute("aria-pressed", String(!isDegrees));
  }

  function setTheme(nextTheme) {
    const themeColors = {
      studio: "#f0eee8",
      midnight: "#080b14",
      ocean: "#e8f4f7",
    };
    const theme = themeColors[nextTheme] ? nextTheme : "studio";

    document.documentElement.dataset.theme = theme;
    themeColorMeta.setAttribute("content", themeColors[theme]);
    themeButtons.forEach((button) => {
      const isActive = button.dataset.themeChoice === theme;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    try {
      localStorage.setItem("armaghan-theme", theme);
    } catch {
      // Theme switching still works when browser storage is unavailable.
    }
  }

  function toggleMode() {
    mode = mode === "basic" ? "scientific" : "basic";
    const isScientific = mode === "scientific";
    calculator.classList.toggle("scientific", isScientific);
    calculator.classList.toggle("basic", !isScientific);
    scientificPad.classList.toggle("visible", isScientific);
    scientificPad.setAttribute("aria-hidden", String(!isScientific));
    modeSwitch.setAttribute("aria-pressed", String(isScientific));
    modeSwitch.setAttribute(
      "aria-label",
      `Switch to ${isScientific ? "basic" : "scientific"} mode`,
    );
    modeLabel.textContent = isScientific ? "Scientific" : "Basic";
    switchThumb.textContent = isScientific ? "ƒ" : "01";
  }

  calculator.addEventListener("click", (event) => {
    const button = event.target.closest(".key");
    if (!button) return;
    if (button.dataset.value !== undefined) appendValue(button.dataset.value);
    if (button.dataset.action) handleAction(button.dataset.action);
  });

  modeSwitch.addEventListener("click", toggleMode);
  degButton.addEventListener("click", () => setAngleMode("deg"));
  radButton.addEventListener("click", () => setAngleMode("rad"));
  themeButtons.forEach((button) => {
    button.addEventListener("click", () => setTheme(button.dataset.themeChoice));
  });
  clearHistoryButton.addEventListener("click", () => {
    history = [];
    renderHistory();
  });

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const keyMap = { "*": "×", "/": "÷", "-": "−" };
    const key = keyMap[event.key] || event.key;
    const inputKeys = ["+", "−", "×", "÷", "^", "%", "!", "(", ")"];

    if (/^[0-9.]$/.test(key) || inputKeys.includes(key)) {
      event.preventDefault();
      appendValue(key);
    } else if (event.key === "Enter" || event.key === "=") {
      event.preventDefault();
      calculate();
    } else if (event.key === "Backspace") {
      event.preventDefault();
      backspace();
    } else if (event.key === "Escape" || event.key === "Delete") {
      event.preventDefault();
      clearAll();
    }

    const matchingButton = Array.from(document.querySelectorAll("[data-value]")).find(
      (button) => button.dataset.value === key,
    );
    if (matchingButton) {
      matchingButton.classList.add("pressed");
      setTimeout(() => matchingButton.classList.remove("pressed"), 110);
    }
  });

  let savedTheme = "studio";
  try {
    savedTheme = localStorage.getItem("armaghan-theme") || "studio";
  } catch {
    // Use the default theme when browser storage is unavailable.
  }
  setTheme(savedTheme);
  updateDisplay();
  renderHistory();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/service-worker.js").catch(() => {
        // The calculator remains fully usable when installation is unavailable.
      });
    });
  }
})();
