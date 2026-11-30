
if (!window.__styleSpyInstalled) {
  window.__styleSpyInstalled = true;

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === "ANALYZE_PAGE") {
      try {
        sendResponse(analyzePage());
      } catch (error) {
        sendResponse({ error: error.message });
      }
    }

    return true;
  });
}

function analyzePage() {
  const elements = Array.from(
    document.body.querySelectorAll("*")
  );

  const colorCounts = new Map();
  const fontCounts = new Map();

  let visibleElements = 0;

  elements.slice(0, 2500).forEach((element) => {
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    const visible =
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) > 0;

    if (!visible) return;

    visibleElements++;

    // COLLECT COLOURS
    const colors = [
      style.color,
      style.backgroundColor,
      style.borderTopColor,
      style.borderRightColor,
      style.borderBottomColor,
      style.borderLeftColor
    ];

    const uniqueColors = new Set(colors);

    uniqueColors.forEach((color) => {
      if (
        color &&
        color !== "transparent" &&
        color !== "rgba(0, 0, 0, 0)"
      ) {
        colorCounts.set(
          color,
          (colorCounts.get(color) || 0) + 1
        );
      }
    });

    // COLLECT TYPOGRAPHY
    const fontKey = JSON.stringify({
      family: style.fontFamily,
      weight: style.fontWeight,
      size: style.fontSize
    });

    if (!fontCounts.has(fontKey)) {
      fontCounts.set(fontKey, {
        family: style.fontFamily,
        weight: style.fontWeight,
        size: style.fontSize,
        count: 0
      });
    }

    fontCounts.get(fontKey).count++;
  });

  // SORT COLOURS BY USAGE
  const colors = Array.from(colorCounts.entries())
    .map(([value, count]) => ({
      value: value,
      count: count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // SORT FONTS BY USAGE
  const fonts = Array.from(fontCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  return {
    title: document.title,
    url: window.location.href,
    colors: colors,
    fonts: fonts,
    visibleElements: visibleElements
  };
}
