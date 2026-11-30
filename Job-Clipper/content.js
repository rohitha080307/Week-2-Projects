
function detectJobDetails() {
    const titleSelectors = [
        "h1",
        "[class*='job-title']",
        "[class*='jobTitle']",
        "[data-testid*='job-title']",
        "[data-testid*='jobTitle']"
    ];

    const companySelectors = [
        "[class*='company-name']",
        "[class*='companyName']",
        "[data-testid*='company-name']",
        "[data-testid*='companyName']"
    ];

    function findText(selectors) {
        for (const selector of selectors) {
            const element = document.querySelector(selector);

            if (element && element.innerText.trim()) {
                return element.innerText.trim();
            }
        }

        return "";
    }

    const title =
        findText(titleSelectors) ||
        document.title;

    const company = findText(companySelectors);

    return {
        title,
        company,
        link: window.location.href
    };
}

// Listen for requests from the extension popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "GET_JOB_DETAILS") {
        sendResponse(detectJobDetails());
    }
});
