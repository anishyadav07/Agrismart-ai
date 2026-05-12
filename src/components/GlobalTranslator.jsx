import { useEffect } from "react";
import { globalHindiText } from "../translations";

const originalText = new WeakMap();
const originalAttrs = new WeakMap();
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);
const ATTRIBUTES = ["placeholder", "title", "aria-label"];
const englishByHindiText = Object.entries(globalHindiText).reduce((acc, [english, hindi]) => {
  if (typeof hindi === "string" && hindi.trim()) acc[hindi.trim()] = english;
  return acc;
}, {});

function preserveSpacing(original, translated) {
  const start = original.match(/^\s*/)?.[0] || "";
  const end = original.match(/\s*$/)?.[0] || "";
  return `${start}${translated}${end}`;
}

function canonicalEnglish(value = "") {
  const trimmed = String(value).trim();
  return englishByHindiText[trimmed] || trimmed;
}

function matchesStoredTranslation(value = "", canonical = "") {
  const trimmed = String(value).trim();
  return trimmed === canonical || trimmed === globalHindiText[canonical];
}

function translatedValue(canonical, language) {
  if (language === "hi") return globalHindiText[canonical] || canonical;
  return canonical;
}

function translateNode(node, language) {
  if (!node?.parentElement || SKIP_TAGS.has(node.parentElement.tagName)) return;
  const current = node.nodeValue || "";
  if (!current.trim()) return;

  const stored = originalText.get(node);
  if (!stored || !matchesStoredTranslation(current, stored)) {
    originalText.set(node, canonicalEnglish(current));
  }

  const canonical = originalText.get(node);
  const nextValue = preserveSpacing(current, translatedValue(canonical, language));
  if (node.nodeValue !== nextValue) {
    node.nodeValue = nextValue;
  }
}

function translateAttributes(element, language) {
  if (!element || SKIP_TAGS.has(element.tagName)) return;
  ATTRIBUTES.forEach((attr) => {
    if (!element.hasAttribute(attr)) return;
    if (!originalAttrs.has(element)) originalAttrs.set(element, {});
    const store = originalAttrs.get(element);
    const current = element.getAttribute(attr) || "";
    if (!current.trim()) return;

    if (!store[attr] || !matchesStoredTranslation(current, store[attr])) {
      store[attr] = canonicalEnglish(current);
    }

    const nextValue = translatedValue(store[attr], language);
    if (element.getAttribute(attr) !== nextValue) {
      element.setAttribute(attr, nextValue);
    }
  });
}

function translateTree(root, language) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    translateNode(root, language);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root !== document.body) return;
  translateAttributes(root, language);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (node.nodeType === Node.ELEMENT_NODE && SKIP_TAGS.has(node.tagName)) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let node = walker.currentNode;
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) translateNode(node, language);
    if (node.nodeType === Node.ELEMENT_NODE) translateAttributes(node, language);
    node = walker.nextNode();
  }
}

export default function GlobalTranslator({ language }) {
  useEffect(() => {
    document.documentElement.lang = language === "hi" ? "hi" : "en";
    document.documentElement.dataset.language = language === "hi" ? "hi" : "en";
    translateTree(document.body, language);
    const timer = window.setTimeout(() => translateTree(document.body, language), 50);
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "characterData") translateTree(mutation.target, language);
        if (mutation.type === "attributes") translateAttributes(mutation.target, language);
        mutation.addedNodes.forEach((node) => translateTree(node, language));
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [language]);

  return null;
}
