function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  const content = document.getElementById('content');

  if (!tab?.url || (!/\/browse\/[A-Z][A-Z0-9]+-\d+/i.test(tab.url) && !/[?&]selectedIssue=[A-Z][A-Z0-9]+-\d+/i.test(tab.url))) {
    content.innerHTML = '<p class="error">Open a Jira ticket page first.</p>';
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: 'GET_BRANCH_INFO' }, (info) => {
    if (chrome.runtime.lastError || !info) {
      content.innerHTML =
        '<p class="error">Could not read ticket info.<br>Try refreshing the Jira page.</p>';
      return;
    }

    content.innerHTML = `
      <div class="row">
        <div class="label">Ticket</div>
        <div class="value">${escapeHtml(info.ticketId)}${info.title ? ` &mdash; ${escapeHtml(info.title)}` : ''}</div>
      </div>
      <div class="row">
        <div class="label">Branch name</div>
        <div class="value mono">${escapeHtml(info.branchName)}</div>
      </div>
      <button class="copy-btn" id="copy-btn">Copy to clipboard</button>
    `;

    document.getElementById('copy-btn').addEventListener('click', () => {
      navigator.clipboard.writeText(info.branchName).then(() => {
        const btn = document.getElementById('copy-btn');
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copy to clipboard';
          btn.classList.remove('copied');
        }, 2000);
      });
    });
  });
});
