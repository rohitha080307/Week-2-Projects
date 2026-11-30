# Style Spy 🎨

**Inspect, collect and reuse website design systems.**

Style Spy is a Chrome extension that analyzes website colours and typography, allowing users to save design kits and export them as reusable CSS variables.

## Features

- Analyze visible website elements.
- Extract colours and rank them by usage frequency.
- Detect font families, weights and sizes.
- Preview typography.
- Copy individual colours and font properties.
- Save multiple design kits.
- Delete saved kits.
- Store kits locally using Chrome Storage.
- Export CSS variables as downloadable CSS files.

## Technologies

- HTML5
- CSS3
- JavaScript
- Chrome Extension Manifest V3
- Chrome Storage API
- Chrome Scripting API
- Chrome Tabs API

## Project Structure

```text
Style-Spy/
├── manifest.json
├── popup.html
├── style.css
├── popup.js
├── content.js
├── README.md
└── prompts.md
```

## Installation

1. Download or clone the repository.
2. Open Google Chrome.
3. Visit `chrome://extensions`.
4. Enable Developer Mode.
5. Select Load unpacked.
6. Choose the Style-Spy folder.
7. Pin the extension.

## How to Use

1. Open a website.
2. Click the Style Spy extension.
3. Select Analyze Website.
4. Explore extracted colours and fonts.
5. Click Copy to copy individual values.
6. Enter a name and save the design kit.
7. Export the kit as a CSS file.

## Storage and Privacy

- Saved kits are stored locally using Chrome Storage.
- Analysis happens when the user clicks the Analyze Website button.
- The extension does not send website information to an external server.
- The extension uses the activeTab permission for user-initiated access.

## Testing

Test the extension on at least five websites.

Verify:
- Colour extraction and ranking.
- Font family, weight and size extraction.
- Copy functionality.
- Saving and deleting kits.
- Saved kits surviving a Chrome restart.
- Exported CSS working in a plain HTML page.

## Future Improvements

- More advanced colour grouping.
- Font classification by heading and body roles.
- Colour palette visualization.
- Better support for shadow DOM and dynamically loaded content.

## Version

Style Spy v1.0