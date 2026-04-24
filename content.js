console.log("✅ CodeVisualizer loaded");

// ------------------------------
// GET CODE FROM LEETCODE
// ------------------------------
function getLeetCodeCode() {
  const lines = document.querySelectorAll(".view-lines .view-line");

  if (!lines.length) return null;

  let code = "";
  lines.forEach((line) => {
    code += line.innerText + "\n";
  });

  return code;
}

// ------------------------------
// CREATE FLOATING PANEL
// ------------------------------
function createPanel() {
  const panel = document.createElement("div");

  panel.id = "codeviz-panel";
  panel.innerHTML = `
        <div id="codeviz-header">⚡ Code Visualizer</div>
        <button id="visualize-btn">Visualize Code</button>
        <pre id="code-output"></pre>
    `;

  // Styles
  panel.style.position = "fixed";
  panel.style.top = "100px";
  panel.style.right = "20px";
  panel.style.width = "300px";
  panel.style.height = "400px";
  panel.style.background = "#1e1e1e";
  panel.style.color = "#fff";
  panel.style.border = "1px solid #444";
  panel.style.borderRadius = "10px";
  panel.style.zIndex = "9999";
  panel.style.padding = "10px";
  panel.style.fontSize = "12px";
  panel.style.overflow = "hidden";

  // Header style
  const header = panel.querySelector("#codeviz-header");
  header.style.cursor = "move";
  header.style.fontWeight = "bold";
  header.style.marginBottom = "10px";

  // Button style
  const button = panel.querySelector("#visualize-btn");
  button.style.width = "100%";
  button.style.marginBottom = "10px";
  button.style.padding = "5px";
  button.style.background = "#4CAF50";
  button.style.border = "none";
  button.style.color = "white";
  button.style.cursor = "pointer";

  // Output style
  const output = panel.querySelector("#code-output");
  output.style.height = "300px";
  output.style.overflowY = "auto";
  output.style.background = "#111";
  output.style.padding = "5px";

  document.body.appendChild(panel);

  makeDraggable(panel, header);

  // Button click
  button.addEventListener("click", () => {
    const code = getLeetCodeCode();

    if (!code) {
      output.textContent = "No code detected";
      return;
    }

    const steps = simulateJavaScript(code);

    console.log("🔥 STEPS:", steps); // debug

    output.textContent = steps.join("\n");
  });
}

// ------------------------------
// DRAG FUNCTIONALITY
// ------------------------------
function makeDraggable(panel, header) {
  let offsetX = 0,
    offsetY = 0,
    isDragging = false;

  header.addEventListener("mousedown", (e) => {
    isDragging = true;
    offsetX = e.clientX - panel.offsetLeft;
    offsetY = e.clientY - panel.offsetTop;
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    panel.style.left = e.clientX - offsetX + "px";
    panel.style.top = e.clientY - offsetY + "px";
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
  });
}

// ------------------------------
// INIT
// ------------------------------
setTimeout(() => {
  createPanel();
}, 3000);

// ------------------------------
// SIMPLE JS EXECUTION ENGINE
// ------------------------------
function simulateJavaScript(code) {
  // ------------------------------
  // REMOVE COMMENTS (/** */)
  // ------------------------------
  code = code.replace(/\/\*\*[\s\S]*?\*\//g, "");

  // ------------------------------
  // REMOVE FUNCTION WRAPPER (ANY PARAMS)
  // ------------------------------
  code = code.replace(/var\s+\w+\s*=\s*function\s*\(.*?\)\s*{/, "");
  code = code.replace(/};?$/, "");

  // ------------------------------
  // SPLIT LINES
  // ------------------------------
  const lines = code.split("\n").filter((line) => line.trim() !== "");

  let variables = {};
  let steps = [];

  lines.forEach((line, index) => {
    try {
      line = line.replace(/;/g, "").replace(/\s+/g, " ").trim();

      if (
        line.startsWith("let ") ||
        line.startsWith("var ") ||
        line.startsWith("const ")
      ) {
        line = line.replace(/let |var |const /g, "");
      }

      if (line.includes("=")) {
        let parts = line.split("=");

        if (parts.length < 2) return;

        let left = parts[0].trim();

        // Remove let/var/const properly
        left = left.replace(/^(let|var|const)\s+/, "").trim();

        if (!left) {
          console.log("❌ Skipping invalid variable:", parts[0]);
          return;
        }

        let right = parts.slice(1).join("=").trim();

        // Replace variables
        for (let varName in variables) {
          right = right.split(varName).join(variables[varName]);
        }

        console.log("Evaluating:", right);

        let value;

        try {
          value = Function(`"use strict"; return (${right})`)();
        } catch (e) {
          value = eval(right);
        }

        variables[left] = value;

        steps.push(`Step ${steps.length + 1}: ${left} = ${value}`);
      }
    } catch (err) {
      console.log("❌ ERROR LINE:", line);
      steps.push(`Step ${steps.length + 1}: Error`);
    }
  });

  return steps;
}
