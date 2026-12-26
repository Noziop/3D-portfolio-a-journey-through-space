/**
 * Page d'une rubrique, affichée par-dessus la scène. L'élément <dialog> modal
 * garde le focus à l'intérieur et se ferme avec Échap.
 */
export class PageDialog {
  constructor(onClose) {
    this.dialog = document.createElement('dialog');
    this.dialog.style.cssText = 'width:min(680px,92vw);max-height:85vh;margin:auto;padding:28px 32px;'
      + 'color:#eef;background:rgba(10,14,30,.94);border:1px solid rgba(255,255,255,.25);'
      + 'border-radius:16px;font:15px/1.6 system-ui,sans-serif;overflow-y:auto';
    this.dialog.addEventListener('close', onClose);
    document.body.appendChild(this.dialog);
  }

  get isOpen() {
    return this.dialog.open;
  }

  open(body, page) {
    const title = this.element('h2', `${body.name} · ${page.title}`, 'margin:0 0 12px');
    title.id = 'page-title';
    this.dialog.setAttribute('aria-labelledby', title.id);

    const close = this.element('button', 'Retour à l’espace', 'cursor:pointer;margin-top:24px;'
      + 'padding:8px 18px;color:#fff;background:transparent;border-radius:999px;'
      + 'border:1px solid rgba(255,255,255,.5);font:inherit');
    close.type = 'button';
    close.addEventListener('click', () => this.dialog.close());

    this.dialog.replaceChildren(title, this.element('p', page.intro));
    for (const section of page.sections) this.addSection(section);
    this.dialog.append(close, this.element('p', 'Textures : Solar System Scope (CC BY 4.0)',
      'margin:18px 0 0;font-size:11px;opacity:.6'));
    this.dialog.showModal();
    this.dialog.scrollTop = 0;
  }

  addSection({ heading, text, items, link }) {
    this.dialog.append(this.element('h3', heading, 'margin:20px 0 4px;font-size:16px'));
    if (text) this.dialog.append(this.element('p', text, 'margin:0'));
    if (items) {
      const list = this.element('ul', '', 'margin:0;padding-left:20px');
      for (const item of items) list.append(this.element('li', item));
      this.dialog.append(list);
    }
    if (link) {
      const anchor = this.element('a', link.label, 'color:#8fc7ff');
      anchor.href = link.url;
      anchor.target = '_blank';
      anchor.rel = 'noopener';
      this.dialog.append(anchor);
    }
  }

  element(tag, text, style = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    element.style.cssText = style;
    return element;
  }

  dispose() {
    this.dialog.remove();
  }
}
