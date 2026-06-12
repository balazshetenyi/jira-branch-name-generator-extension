// Selectors to try for the ticket title, in order of preference.
// Jira Cloud panel + full page (new UI), Jira Cloud (classic), Jira Server/DC.
const TITLE_SELECTORS = [
  '[data-testid="issue.views.issue-base.foundation.summary.heading"]',
  '[data-testid="issue-field-heading-title"]',
  '[data-testid="issue.views.issue-base.foundation.summary.heading-field"]',
  '#summary-val',
  '.issue-summary h1',
  'h1.issue-header-summary',
];

function getTicketId() {
  // Full ticket page: /browse/PROJ-123
  const browseMatch = window.location.pathname.match(/\/browse\/([A-Z][A-Z0-9]+-\d+)/i);
  if (browseMatch) return browseMatch[1].toLowerCase();

  // Board/backlog panel: ?selectedIssue=PROJ-123
  const selectedIssue = new URLSearchParams(window.location.search).get('selectedIssue');
  if (selectedIssue && /^[A-Z][A-Z0-9]+-\d+$/i.test(selectedIssue)) {
    return selectedIssue.toLowerCase();
  }

  return null;
}

function getTicketTitle() {
  for (const sel of TITLE_SELECTORS) {
    const el = document.querySelector(sel);
    if (el?.textContent?.trim()) return el.textContent.trim();
  }
  return null;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

function generateBranchName(ticketId, title) {
  const slug = slugify(title);
  return slug ? `${ticketId}-${slug}` : ticketId;
}

function getBranchInfo() {
  const ticketId = getTicketId();
  if (!ticketId) return null;
  const title = getTicketTitle();
  return {
    ticketId,
    title: title || '',
    branchName: generateBranchName(ticketId, title || ''),
  };
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for environments where clipboard API is restricted
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

function injectButton() {
  if (document.getElementById('jira-branch-btn')) return;

  const info = getBranchInfo();
  if (!info) return;

  const btn = document.createElement('button');
  btn.id = 'jira-branch-btn';
  btn.title = info.branchName;
  btn.textContent = 'Copy branch name';
  btn.style.cssText = [
    'display:inline-flex',
    'align-items:center',
    'padding:4px 10px',
    'font-size:12px',
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
    'background:#0052cc',
    'color:#fff',
    'border:none',
    'border-radius:3px',
    'cursor:pointer',
    'margin:4px 0 4px 8px',
    'vertical-align:middle',
    'flex-shrink:0',
    'z-index:9999',
  ].join(';');

  btn.addEventListener('mouseenter', () => {
    if (!btn.classList.contains('copied')) btn.style.background = '#0065ff';
  });
  btn.addEventListener('mouseleave', () => {
    if (!btn.classList.contains('copied')) btn.style.background = '#0052cc';
  });

  btn.addEventListener('click', async () => {
    const current = getBranchInfo();
    if (!current) return;
    const ok = await copyToClipboard(current.branchName);
    if (ok) {
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
      btn.style.background = '#36b37e';
      setTimeout(() => {
        btn.textContent = 'Copy branch name';
        btn.classList.remove('copied');
        btn.style.background = '#0052cc';
      }, 2000);
    }
  });

  // Insert after the first matching title element
  for (const sel of TITLE_SELECTORS) {
    const el = document.querySelector(sel);
    if (el) {
      el.insertAdjacentElement('afterend', btn);
      return;
    }
  }
}

// Listen for requests from the popup
chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === 'GET_BRANCH_INFO') {
    sendResponse(getBranchInfo());
  }
});

// Inject on load, retrying a few times for Jira's deferred rendering
function tryInject(retries = 8, interval = 1000) {
  injectButton();
  let count = 0;
  const id = setInterval(() => {
    injectButton();
    if (++count >= retries) clearInterval(id);
  }, interval);
}

// Re-inject when Jira SPA navigates to a different ticket or opens/closes the panel
let lastUrl = location.href;
new MutationObserver(() => {
  if (location.href === lastUrl) return;
  lastUrl = location.href;
  const old = document.getElementById('jira-branch-btn');
  if (old) old.remove();
  if (getTicketId()) setTimeout(() => tryInject(), 500);
}).observe(document.body, { subtree: true, childList: true });

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => tryInject());
} else {
  tryInject();
}
