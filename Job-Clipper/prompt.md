# Job Clipper – AI Prompts

This file documents the AI prompts used as guidance while developing the Job Clipper Chrome extension.

## Prompt 1: Project Planning

"Help me build a Chrome extension called Job Clipper. It should help users save job opportunities and internships, track application statuses, and organize opportunities in a dashboard. Use HTML, CSS, JavaScript, and Chrome Extension Manifest V3."

## Prompt 2: Extension Structure

"Create the required Chrome extension project structure with manifest.json, popup.html, style.css, popup.js, background.js, and content.js. Explain the responsibility of each file."

## Prompt 3: Job Management

"Implement functionality to manually add job opportunities with job title, company name, URL, deadline, and application status. Store the information using Chrome Storage API."

## Prompt 4: Automatic Job Detection

"Create a content script that attempts to detect the job title, company name, and webpage URL from the currently opened job webpage."

## Prompt 5: Application Dashboard

"Create a dashboard that displays total jobs, applied jobs, and interviews. Add search, delete, status updates, and CSV export functionality."

## Prompt 6: Kanban Board

"Upgrade the job dashboard into four columns: Saved, Applied, Interview, and Result. Display opportunities in their respective columns and add drag-and-drop functionality to change their status."

## Prompt 7: Deadline Notifications

"Use Chrome Alarms API and Chrome Notifications API to check upcoming job deadlines and notify users about deadlines approaching within two days. Prevent repeated notifications for the same job and deadline."

## Prompt 8: Documentation

"Create a README file explaining the project's features, technologies, folder structure, installation instructions, usage, and future improvements."

## Prompt 9: Testing and Debugging

"Help test the Chrome extension, identify errors, verify that saved opportunities persist after reopening the extension, and ensure that dashboard features work correctly."

## Development Note

The prompts above summarize the AI-assisted development tasks and requirements used to guide the project. The implementation was tested and refined during development.