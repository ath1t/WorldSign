(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  const global = typeof globalThis !== "undefined" ? globalThis : root;
  global.WorldSign = Object.assign(global.WorldSign || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function isSafeHttpUrl(value) {
    if (typeof value !== "string") return false;
    if (/[\u0000-\u001F\u007F]/.test(value)) return false;
    const text = value.trim();
    if (!text || !text.startsWith("https://")) return false;
    let url;
    try {
      url = new URL(text);
    } catch (error) {
      return false;
    }
    if (url.protocol !== "https:" || url.username || url.password) return false;
    return url.origin !== "null";
  }

  return { isSafeHttpUrl };
});
