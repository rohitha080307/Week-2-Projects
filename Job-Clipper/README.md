# Job Clipper ✂️

**Your Personal Job & Internship Opportunity Tracker**

Job Clipper is a Chrome extension that helps users save, organize, and track job and internship opportunities directly from their browser.

## Features

- **Save Current Job:** Capture the title and webpage URL of the current tab.
- **Manual Entry:** Add opportunities with company names, deadlines, and application status.
- **Application Board:** Organize opportunities into four stages:
  - Saved
  - Applied
  - Interview
  - Result
- **Drag and Drop:** Move opportunities between application stages.
- **Search:** Find opportunities by job title or company.
- **Dashboard Statistics:** Track total jobs, applications, and interviews.
- **Deadline Reminders:** Receive Chrome notifications for upcoming deadlines.
- **CSV Export:** Export saved opportunities into a spreadsheet-compatible file.
- **Persistent Storage:** Save information using Chrome Local Storage.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Chrome Extension Manifest V3
- Chrome Storage API
- Chrome Tabs API
- Chrome Alarms API
- Chrome Notifications API

## Project Structure

```text
Job-Clipper/
│
├── manifest.json
├── popup.html
├── style.css
├── popup.js
├── background.js
├── content.js
├── icon.png
├── README.md
└── prompts.md
```

## Installation

1. Download or clone this repository.
2. Open Google Chrome.
3. Visit `chrome://extensions`.
4. Enable Developer Mode.
5. Click Load unpacked.
6. Select the Job-Clipper folder.
7. Pin Job Clipper using the Extensions menu.

## How to Use

1. Open the Job Clipper extension.
2. Click **Add Manually** to enter an opportunity.
3. Alternatively, open a job webpage and click **Save Current Job**.
4. Organize opportunities using the four application columns.
5. Drag cards between columns to update their status.
6. Use the search field to find opportunities.
7. Export your opportunities using Export CSV.

## Deadline Reminders

Job Clipper checks upcoming deadlines periodically using Chrome Alarms.

It can notify users when a deadline is within two days. A reminder is recorded for each job and deadline to avoid repeated notifications.

## Data Storage and Privacy

- Opportunity information is stored locally using Chrome Storage.
- No external job-tracking API is required.
- No paid API key or account login is required.
- Job information is not intentionally sent to an external server.

## Future Improvements

- Better job-site detection.
- Application analytics and charts.
- More advanced filtering.
- Improved notification settings.
- Additional dashboard customization.

## Version

**Job Clipper v1.0**

Built as part of the Week 2 internship project collection.