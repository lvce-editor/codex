// Reused-page tests use the renderer's immediate checks rather than Playwright's
// waiting assertions. Wait for DOM mutations so deferred menus can finish rendering,
// and for focus changes: views move the focus a few frames after they render,
// which changes no DOM, so toBeFocused would otherwise miss it.

// Newer test workers send numeric condition types that the renderer maps to names.
const implementation = `const getTestConditionName = fnName => {
  return typeof getConditionName === 'function' ? getConditionName(fnName) : fnName;
};
const waitForTestCondition = check => {
  return new Promise((resolve, reject) => {
    const release = () => {
      observer.disconnect();
      document.removeEventListener('focusin', checkCondition, true);
      document.removeEventListener('focusout', checkCondition, true);
      clearTimeout(deadline);
    };
    const finish = error => {
      release();
      resolve({ error });
    };
    const checkCondition = () => {
      try {
        if (check()) {
          finish(false);
        }
      } catch (error) {
        release();
        reject(error);
      }
    };
    const observer = new MutationObserver(checkCondition);
    const deadline = setTimeout(() => finish(true), 2000);
    observer.observe(document.documentElement, { attributes: true, characterData: true, childList: true, subtree: true });
    document.addEventListener('focusin', checkCondition, true);
    document.addEventListener('focusout', checkCondition, true);
    checkCondition();
  });
};
const checkSingleElementCondition = async (locator, fnName, options) => {
  const fn = SingleElementConditions[getTestConditionName(fnName)];
  const parsedSelector = getParsedSelector(locator);
  return waitForTestCondition(() => {
    const element = querySelectorOne(parsedSelector);
    return element && fn(element, options);
  });
};
const checkMultiElementCondition = async (locator, fnName, options) => {
  const fn = MultiElementConditions[getTestConditionName(fnName)];
  const parsedSelector = getParsedSelector(locator);
  return waitForTestCondition(() => fn(querySelector(parsedSelector), options));
};
`

const getStart = (content) => {
  // A bundle patched by an earlier version of this script starts with its helper.
  if (content.includes('const waitForTestCondition =')) {
    return content.indexOf('const getTestConditionName = ')
  }
  return content.indexOf('const checkSingleElementCondition = async ')
}

export const patchWaitingAssertions = (content) => {
  if (content.includes(implementation)) {
    return content
  }
  const start = getStart(content)
  const end = content.indexOf('const checkConditionError =', start)
  if (start === -1 || end === -1) {
    throw new Error('renderer process assertion functions not found')
  }
  return content.slice(0, start) + implementation + content.slice(end)
}
