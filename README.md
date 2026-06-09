# Jira Branch Name Extension

A browser extension for Chrome and Firefox that reads a Jira ticket title and generates a git-flow-compatible branch name from it.

**Branch name format:** `PROJ-123-slugified-ticket-title`

## Getting the files onto your laptop

If you built this on a remote VM, copy it to your local machine first.

From a terminal **on your laptop**, run:

```bash
scp -r <user>@<vm-host>:~/<folder>/jira-branch-name-extension ~/Downloads/jira-branch-name-extension
```

Replace `<user>` and `<vm-host>` with your VM credentials. Replace `<folder>` with the project's folder.

Alternatively, if you are connected via VS Code Remote SSH, right-click the `jira-branch-name-extension` folder in the Explorer sidebar and select **Download…**

## Installation

### Chrome / Edge

1. Open `chrome://extensions` (or `edge://extensions`)
2. Enable **Developer mode** using the toggle in the top-right corner
3. Click **Load unpacked**
4. Select the `jira-branch-name-extension` folder

### Firefox

1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on…**
3. Navigate into the `jira-branch-name-extension` folder and select `manifest.json`

> **Note:** Firefox only keeps temporary add-ons until the browser is closed. For a permanent install you would need to sign the extension via [addons.mozilla.org](https://addons.mozilla.org/en-US/developers/).

## Usage

The extension works in two Jira views:

- **Full ticket tab** — when a ticket is open at `/browse/PROJ-123`
- **Board/backlog panel** — when a ticket is open as a side panel on a board or backlog (the ticket ID is read from the `selectedIssue` query parameter in the URL)

There are two ways to get the branch name:

**Injected button** — a blue "Copy branch name" button appears below the ticket title (in both the full view and the panel). Click it to copy the branch name to your clipboard. It turns green briefly to confirm.

**Toolbar popup** — click the extension icon in the browser toolbar. The popup shows the ticket ID, full title, and the generated branch name, with a copy button.

Once copied, use it in your terminal:

```bash
git flow feature start PROJ-123-my-ticket-title
# or
git checkout -b PROJ-123-my-ticket-title
```

## Updating the extension

After changing any source file, go to your extensions page and click the **reload** button (circular arrow icon) next to the extension. No browser restart needed.
