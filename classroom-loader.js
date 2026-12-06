/* Scratch AI Classroom — Auto-load ?project_url= (.sb3) into Stretch3 without recompiling */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var projectUrl = params.get("project_url");
  var projectTitle = params.get("title");
  if (!projectUrl) return;

  var parsed;
  try {
    parsed = new URL(projectUrl, window.location.href);
  } catch (e) {
    return;
  }

  var allowed =
    parsed.origin === "https://nknkliao-git.github.io" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "localhost";
  if (!allowed) return;

  var toast = document.createElement("div");
  toast.id = "classroom-sb3-toast";
  toast.style.cssText = [
    "position:fixed",
    "top:12px",
    "right:12px",
    "z-index:99999",
    "background:#142c45",
    "color:#fff",
    "padding:10px 14px",
    "border-radius:10px",
    "border:1px solid #1698a7",
    "box-shadow:0 8px 24px rgba(0,0,0,0.28)",
    "font:600 13.5px/1.4 system-ui,-apple-system,sans-serif",
    "max-width:360px"
  ].join(";");
  toast.textContent = "正在自動載入課程專案 (.sb3)…";
  document.body.appendChild(toast);

  function findStore() {
    var els = document.body ? document.body.children : [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var root = null;
      if (el._reactRootContainer && el._reactRootContainer._internalRoot) {
        root = el._reactRootContainer._internalRoot.current;
      } else {
        var keys = Object.keys(el);
        for (var k = 0; k < keys.length; k++) {
          if (
            keys[k].indexOf("__reactContainer$") === 0 ||
            keys[k].indexOf("__reactInternalInstance$") === 0
          ) {
            root = el[keys[k]];
            break;
          }
        }
      }
      if (!root) continue;
      var queue = [root];
      var seen = 0;
      while (queue.length && seen < 400) {
        var node = queue.shift();
        seen++;
        if (!node) continue;
        var st =
          (node.memoizedProps && node.memoizedProps.store) ||
          (node.stateNode && node.stateNode.store);
        if (st && typeof st.getState === "function" && typeof st.dispatch === "function") {
          return st;
        }
        if (node.child) queue.push(node.child);
        if (node.sibling) queue.push(node.sibling);
      }
    }
    return null;
  }

  var started = false;
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var store = findStore();
    if (!store) {
      if (tries > 120) {
        clearInterval(timer);
        toast.textContent = "無法定位 Stretch3 專案引擎，請改由「檔案 → 從你的電腦挑選」匯入。";
      }
      return;
    }

    var state = store.getState();
    var gui = state && state.scratchGui;
    var vm = gui && gui.vm;
    var ls = gui && gui.projectState && gui.projectState.loadingState;
    var ready =
      vm &&
      typeof vm.loadProject === "function" &&
      (ls === "SHOWING_WITHOUT_ID" || ls === "SHOWING_WITH_ID");
    if (!ready || started) return;

    started = true;
    clearInterval(timer);

    fetch(parsed.href, { mode: "cors" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.arrayBuffer();
      })
      .then(function (buf) {
        return vm.loadProject(buf);
      })
      .then(function () {
        if (projectTitle) {
          var applyTitle = function () {
            try {
              store.dispatch({ type: "scratch-gui/project-title/SET_PROJECT_TITLE", title: projectTitle });
            } catch (e) {}
          };
          applyTitle();
          setTimeout(applyTitle, 300);
        }
        toast.style.background = "#065f46";
        toast.style.borderColor = "#34d399";
        toast.textContent = "已自動載入課程專案（含 Handpose 積木與角色）✓";
        setTimeout(function () {
          toast.style.transition = "opacity 0.4s";
          toast.style.opacity = "0";
          setTimeout(function () {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
          }, 450);
        }, 4200);
      })
      .catch(function (err) {
        toast.style.background = "#991b1b";
        toast.style.borderColor = "#fca5a5";
        toast.textContent =
          "自動載入失敗（" +
          (err && err.message ? err.message : "網路錯誤") +
          "），請改用手動匯入。";
      });
  }, 200);
})();
