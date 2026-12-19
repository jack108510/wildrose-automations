const form = document.querySelector('form');
if (form) {
  const to = document.querySelector('script[data-to]').dataset.to;
  const path = new URLSearchParams(location.search).get('path');
  const pre = form.querySelector(`input[name=path][value="${CSS.escape(path || '')}"]`);
  if (pre) pre.checked = true;
  form.querySelector('input[name=tools]').checked = true;
  const status = document.getElementById('status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = new FormData(form), v = n => (d.get(n) || '').trim(), who = v('path'), tools = d.getAll('tools');
    const need = ['website', 'business_name', 'business_type', 'contact_name', 'contact_email', 'destination']
      .concat(who === 'agency' ? ['agency_name', 'agency_website', 'ownership', 'contact_route'] : ['role']);
    const label = n => form.querySelector(`label[for="${n}"]`).textContent;
    const missing = need.filter(n => !v(n)).map(label);
    const badSite = ['website'].concat(who === 'agency' ? ['agency_website'] : [])
      .filter(n => v(n) && !/^(https?:\/\/)?[^\s\/]+\.[a-z]{2,}(\/\S*)?$/i.test(v(n))).map(label);
    let error = '';
    if (!who) error = 'Choose agency or business.';
    else if (missing.length) error = 'Please fill in: ' + missing.join(', ');
    else if (badSite.length) error = 'Check this address: ' + badSite.join(', ');
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('contact_email'))) error = 'Enter a valid email address.';
    else if (!tools.length) error = 'Choose at least one tool.';
    status.textContent = error;
    if (error) return;
    if (v('company_fax')) return location.assign('/waitlist/thank-you/');
    const skip = who === 'agency' ? ['role', 'location'] : ['agency_name', 'agency_website', 'ownership', 'contact_route', 'portfolio_size'];
    const notes = [...new Set(d.keys())].filter(k => k !== 'company_fax' && !skip.includes(k))
      .map(k => [k, d.getAll(k).join(', ').trim().slice(0, 500)]).filter(x => x[1])
      .map(([k, x]) => `${k.replaceAll('_', ' ')}: ${x}`).join('\n');
    const button = form.querySelector('button');
    button.disabled = true;
    button.textContent = 'Sending...';
    status.textContent = 'Sending. This can take up to two minutes. Please keep this page open.';
    try {
      const res = await fetch('https://wildrose-widget.wildeautomations.com/api/lead', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, signal: AbortSignal.timeout(150000),
        body: JSON.stringify({source: 'mcp-waitlist', projectType: `MCP pilot waitlist (${who})`, leadDestination: to,
          name: v('contact_name'), email: v('contact_email'), businessName: v('business_name'),
          website: v('website'), page: location.href, notes})
      });
      const data = await res.json();
      if (!res.ok || data.ok !== true) throw new Error('not saved');
      location.assign('/waitlist/thank-you/');
    } catch {
      button.disabled = false;
      button.textContent = 'Join the pilot waitlist';
      status.textContent = `We could not confirm your submission. Please email ${to}.`;
    }
  });
}
