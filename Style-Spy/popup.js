
let currentKit = null;
let savedKits = [];

document.addEventListener("DOMContentLoaded", () => {
  loadSavedKits();

  document.getElementById("analyzeBtn")
    .addEventListener("click", analyzeWebsite);

  document.getElementById("saveKitBtn")
    .addEventListener("click", saveCurrentKit);

  document.getElementById("exportBtn")
    .addEventListener("click", exportCurrentKit);
});

// ------------------------------
// MESSAGE
// ------------------------------

function showMessage(message, isError = false) {
  const messageBox = document.getElementById("message");

  messageBox.textContent = message;
  messageBox.style.color = isError ? "#dc2626" : "#15803d";
}

// ------------------------------
// ANALYZE WEBSITE
// ------------------------------

async function analyzeWebsite() {
  const analyzeBtn = document.getElementById("analyzeBtn");

  try {
    analyzeBtn.disabled = true;
    showMessage("Analysing website...");

    const tabs = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    const tab = tabs[0];

    if (!tab || !tab.id || !tab.url) {
      throw new Error("Could not access the active tab.");
    }

    if (!tab.url.startsWith("http://") &&
        !tab.url.startsWith("https://")) {
      throw new Error("Open a normal website before analysing.");
    }

    // Inject content.js
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });

    // Request website analysis
    const result = await chrome.tabs.sendMessage(tab.id, {
      type: "ANALYZE_PAGE"
    });

    if (!result || result.error) {
      throw new Error(result?.error || "Analysis failed.");
    }

    currentKit = {
      name: "",
      title: result.title || "Untitled Website",
      url: result.url || tab.url,
      colors: Array.isArray(result.colors) ? result.colors : [],
      fonts: Array.isArray(result.fonts) ? result.fonts : [],
      visibleElements: result.visibleElements || 0,
      createdAt: new Date().toISOString()
    };

    document.getElementById("websiteName").textContent =
      currentKit.title;

    displayColors(currentKit.colors);
    displayFonts(currentKit.fonts);

    showMessage(
      `Analysis complete! Checked ${currentKit.visibleElements} visible elements.`
    );

  } catch (error) {
    console.error("Analysis error:", error);
    showMessage(error.message, true);

  } finally {
    analyzeBtn.disabled = false;
  }
}

// ------------------------------
// COLOR VALUE NORMALIZATION
// ------------------------------

function getColorValue(item) {
  if (typeof item === "string") {
    return item;
  }

  if (item && typeof item === "object") {
    return (
      item.value ||
      item.color ||
      item.rgb ||
      item.hex ||
      ""
    );
  }

  return "";
}

// ------------------------------
// DISPLAY COLORS
// ------------------------------

function displayColors(colors) {
  const colorList = document.getElementById("colorList");
  const colorCount = document.getElementById("colorCount");

  colorList.replaceChildren();
  colorCount.textContent = colors.length;

  colors.forEach((item) => {
    const color = getColorValue(item);

    if (!color) return;

    const count = item?.count || 0;

    const card = document.createElement("div");
    card.className = "color-card";

    const preview = document.createElement("div");
    preview.className = "color-preview";
    preview.style.backgroundColor = color;

    const details = document.createElement("div");
    details.className = "color-details";

    const value = document.createElement("strong");
    value.textContent = color;

    const usage = document.createElement("small");
    usage.textContent = `Used ${count} times`;

    details.append(value, usage);
    card.append(preview, details);

    card.title = "Click to copy colour";

    card.addEventListener("click", () => {
      copyText(color);
    });

    colorList.appendChild(card);
  });
}

// ------------------------------
// DISPLAY FONTS
// ------------------------------

function displayFonts(fonts) {
  const fontList = document.getElementById("fontList");
  const fontCount = document.getElementById("fontCount");

  fontList.replaceChildren();
  fontCount.textContent = fonts.length;

  fonts.forEach((font) => {
    const card = document.createElement("div");
    card.className = "font-card";

    const family = document.createElement("strong");
    family.textContent = font.family || "Unknown font";

    const weight = document.createElement("p");
    weight.textContent = `Weight: ${font.weight || "Normal"}`;

    const size = document.createElement("p");
    size.textContent = `Size: ${font.size || "16px"}`;

    const sample = document.createElement("p");
    sample.textContent = "The quick brown fox";
    sample.style.fontFamily = font.family || "Arial";
    sample.style.fontWeight = font.weight || "400";
    sample.style.fontSize = font.size || "16px";

    card.append(family, weight, size, sample);

    card.title = "Click to copy font details";

    card.addEventListener("click", () => {
      copyText(
        `font-family: ${font.family};\n` +
        `font-weight: ${font.weight};\n` +
        `font-size: ${font.size};`
      );
    });

    fontList.appendChild(card);
  });
}

// ------------------------------
// COPY TEXT
// ------------------------------

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showMessage("Copied successfully!");

  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = text;

    document.body.appendChild(textarea);
    textarea.select();

    const successful = document.execCommand("copy");
    textarea.remove();

    showMessage(
      successful ? "Copied successfully!" : "Copy failed.",
      !successful
    );
  }
}

// ------------------------------
// SAVE CURRENT KIT
// ------------------------------

async function saveCurrentKit() {
  if (!currentKit) {
    showMessage("Analyse a website first.", true);
    return;
  }

  const nameInput = document.getElementById("kitName");
  const name = nameInput.value.trim();

  if (!name) {
    showMessage("Enter a name for your kit.", true);
    return;
  }

  const kit = {
    ...currentKit,
    name,
    id: crypto.randomUUID(),
    colors: currentKit.colors.map(item => ({ ...item })),
    fonts: currentKit.fonts.map(item => ({ ...item }))
  };

  savedKits.push(kit);

  try {
    await chrome.storage.local.set({
      savedKits
    });

    nameInput.value = "";
    renderSavedKits();

    showMessage("Kit saved successfully!");

  } catch (error) {
    savedKits = savedKits.filter(item => item.id !== kit.id);
    showMessage("Could not save kit: " + error.message, true);
  }
}

// ------------------------------
// LOAD SAVED KITS
// ------------------------------

async function loadSavedKits() {
  try {
    const data = await chrome.storage.local.get("savedKits");

    savedKits = Array.isArray(data.savedKits)
      ? data.savedKits
      : [];

    renderSavedKits();

  } catch (error) {
    console.error("Loading kits failed:", error);
    showMessage("Could not load saved kits.", true);
  }
}

// ------------------------------
// DISPLAY SAVED KITS
// ------------------------------

function renderSavedKits() {
  const container = document.getElementById("savedKits");
  const kitCount = document.getElementById("kitCount");

  container.replaceChildren();
  kitCount.textContent = savedKits.length;

  savedKits.forEach((kit) => {
    const card = document.createElement("div");
    card.className = "kit-card";

    const heading = document.createElement("strong");
    heading.textContent = kit.name || "Unnamed Kit";

    const website = document.createElement("p");
    website.textContent = kit.title || kit.url || "";

    const exportButton = document.createElement("button");
    exportButton.textContent = "Export CSS";

    exportButton.addEventListener("click", () => {
      downloadCSS(kit);
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      deleteKit(kit.id);
    });

    card.append(
      heading,
      website,
      exportButton,
      deleteButton
    );

    container.appendChild(card);
  });
}

// ------------------------------
// DELETE KIT
// ------------------------------

async function deleteKit(id) {
  savedKits = savedKits.filter(kit => kit.id !== id);

  try {
    await chrome.storage.local.set({
      savedKits
    });

    renderSavedKits();
    showMessage("Kit deleted.");

  } catch (error) {
    showMessage("Could not delete kit.", true);
  }
}

// ------------------------------
// CREATE CSS
// ------------------------------

function createCSS(kit) {
  if (!kit || !Array.isArray(kit.colors) ||
      !Array.isArray(kit.fonts)) {
    throw new Error("Invalid kit data.");
  }

  const colors = kit.colors
    .map(getColorValue)
    .filter(Boolean);

  let css = ":root {\n";

  // Colour variables
  colors.forEach((color, index) => {
    css += `  --color-${index + 1}: ${color};\n`;
  });

  // Typography variables
  kit.fonts.forEach((font, index) => {
    const n = index + 1;

    css += `  --font-family-${n}: ${font.family || "Arial, sans-serif"};\n`;
    css += `  --font-weight-${n}: ${font.weight || "400"};\n`;
    css += `  --font-size-${n}: ${font.size || "16px"};\n`;
  });

  css += "}\n\n";

  // Select theme values
  const primaryColor = colors[0] || "#333333";
  const textColor = colors[1] || primaryColor;

  const whiteColor = colors.find(
    color => color.trim().toLowerCase() === "rgb(255, 255, 255)"
  );

  const backgroundColor = whiteColor || "#ffffff";

  const primaryFont =
    kit.fonts[0]?.family || "Arial, sans-serif";

  const heading =
    kit.fonts.find(font => Number(font.weight) >= 600) ||
    kit.fonts[0];

  const headingFont =
    heading?.family || primaryFont;

  const headingWeight =
    heading?.weight || "700";

  const bodySize =
    kit.fonts[0]?.size || "16px";

  // Automatically apply the theme
  css += `
/* AUTOMATIC THEME APPLICATION */

body {
  background-color: ${backgroundColor};
  color: ${textColor};
  font-family: ${primaryFont};
  font-size: ${bodySize};
}

h1, h2, h3, h4, h5, h6 {
  color: ${primaryColor};
  font-family: ${headingFont};
  font-weight: ${headingWeight};
}

button, .button {
  background-color: ${primaryColor};
  color: #ffffff;
  font-family: ${primaryFont};
}

a {
  color: ${primaryColor};
}
`;

  return css;
}

// ------------------------------
// DOWNLOAD CSS
// ------------------------------

function downloadCSS(kit) {
  try {
    const css = createCSS(kit);

    const blob = new Blob([css], {
      type: "text/css"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download =
      `${(kit.name || "style-kit").replace(/[^a-z0-9-_]/gi, "-")}.css`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showMessage("CSS exported successfully!");

  } catch (error) {
    console.error("CSS export failed:", error);
    showMessage(error.message, true);
  }
}

// ------------------------------
// EXPORT CURRENT KIT
// ------------------------------

function exportCurrentKit() {
  if (!currentKit) {
    showMessage("Analyse a website first.", true);
    return;
  }

  downloadCSS(currentKit);
}
