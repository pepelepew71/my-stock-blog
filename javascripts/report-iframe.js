// 回測報告以 iframe 內嵌，依內容調整高度，避免出現內層捲軸。
// 報告與網站同源，可直接讀取 contentDocument。圖表在 load 之後才繪製完成，
// 視窗寬度改變時內容也會重新換行，因此持續觀察內容高度，而不是只在 load 時量一次。
// iframe 的 load 事件不會冒泡，需在捕獲階段監聽。
document.addEventListener("load", (event) => {
  const frame = event.target;
  if (!(frame instanceof HTMLIFrameElement) || !frame.classList.contains("report")) {
    return;
  }
  const root = frame.contentDocument?.documentElement;
  if (!root) {
    return;
  }
  new ResizeObserver(() => {
    // 主題的 box-sizing 為 border-box，需加上外框；寬表格出現水平捲軸時，
    // 捲軸會佔用可視高度，也需補上
    // 外框與內容高度都取帶小數的實際值：縮放 150% 時 1px 外框會變成 0.667px，
    // offsetHeight、clientHeight 取整後會少算不到 1px，讓 iframe 出現垂直捲軸；
    // 捲軸改變寬度使文字換行、高度改變，高度又被調回，形成持續抖動
    const style = getComputedStyle(frame);
    const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    const scrollbar = frame.contentWindow.innerHeight - root.clientHeight;
    // scrollHeight 不會小於 iframe 可視高度，內容較矮時縮不回來，改量 html 的實際高度
    const content = root.getBoundingClientRect().height;
    // 無條件進位，寧可多 1px 也不要少算
    frame.style.height = Math.ceil(content + border) + scrollbar + "px";
  }).observe(frame.contentDocument.body);
}, true);
