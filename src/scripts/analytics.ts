/**
 * Analytics stub. Production uses cookieless Cloudflare Web Analytics or Plausible (spec section 12).
 * Event names match the spec: whatsapp_click, call_click, email_click, form_submit,
 * plot_view, plot_enquiry, filter_used. Plot events carry the reference code.
 * For the prototype, events are only logged to the console.
 */
export type EventName = 'whatsapp_click' | 'call_click' | 'email_click' | 'form_submit' | 'plot_view' | 'plot_enquiry' | 'filter_used';

export function track(name: EventName, props: Record<string, string> = {}) {
  console.debug('[analytics]', name, props);
}

export function initTracking() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a) return;
    const ref = a.dataset.plotRef ?? document.body.dataset.plotRef ?? '';
    if (a.href.includes('wa.me/')) track('whatsapp_click', ref ? { ref } : {});
    else if (a.href.startsWith('tel:')) track('call_click', ref ? { ref } : {});
    else if (a.href.startsWith('mailto:')) track('email_click');
  });
  const ref = document.body.dataset.plotRef;
  if (ref) track('plot_view', { ref });
}
