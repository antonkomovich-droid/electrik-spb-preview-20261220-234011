(() => {
  const links = document.querySelectorAll('.el-hero-nav a');
  const actions = document.querySelectorAll('.el-primary-action, .el-full-price-button');

  function labelWithMotion(text) {
    const label = document.createElement('span');
    label.className = 'el-letter-label';
    label.setAttribute('aria-hidden', 'true');
    let index = 0;

    for (const word of text.split(/\s+/)) {
      if (index) label.append(' ');
      const group = document.createElement('span');
      group.className = 'el-letter-word';

      for (const character of word) {
        const letter = document.createElement('span');
        letter.className = 'el-letter-window';
        letter.style.setProperty('--letter-delay', Math.min(index++, 24) * 13 + 'ms');
        const reel = document.createElement('span');
        reel.className = 'el-letter-reel';
        const echo = document.createElement('span');
        echo.setAttribute('aria-hidden', 'true');
        echo.textContent = character;
        reel.append(character, echo);
        letter.append(reel);
        group.append(letter);
      }

      label.append(group);
    }

    const accessibleLabel = document.createElement('span');
    accessibleLabel.className = 'el-letter-accessible';
    accessibleLabel.textContent = text;
    const result = document.createDocumentFragment();
    result.append(accessibleLabel, label);
    return result;
  }

  for (const link of links) {
    const previousLabel = link.querySelector('.el-menu-flip-text')?.firstChild;
    const text = (previousLabel?.textContent ?? link.textContent).trim();
    if (text) link.replaceChildren(labelWithMotion(text));
  }

  for (const action of actions) {
    const label = action.matches('[data-request-services]') ? action.lastElementChild : action;
    const textNodes = [...label.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (textNodes.length === 1) textNodes[0].replaceWith(labelWithMotion(textNodes[0].textContent.trim()));
  }
})();