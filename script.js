(function () {
  "use strict";

  var IMAGE_COUNT = 100;
  var INPUT_DIR = "input_images/";
  var OUTPUT_DIR = "output_images/";

  function fileNameForIndex(n) {
    return "image (" + n + ").jpg";
  }

  function encodePathSegment(name) {
    return name.split("/").map(encodeURIComponent).join("/");
  }

  var menuEl = document.getElementById("imageMenu");
  var searchEl = document.getElementById("imageSearch");
  var imgInput = document.getElementById("imgInput");
  var imgOutput = document.getElementById("imgOutput");
  var placeholderInput = document.getElementById("placeholderInput");
  var placeholderOutput = document.getElementById("placeholderOutput");
  var inputPathLabel = document.getElementById("inputPathLabel");
  var outputPathLabel = document.getElementById("outputPathLabel");
  var btnPredict = document.getElementById("btnPredict");
  var btnReset = document.getElementById("btnReset");
  var selectionBadge = document.getElementById("selectionBadge");
  var sampleCountEl = document.getElementById("sampleCount");

  var selectedIndex = null;
  var hasPredicted = false;

  function setInputVisible(show) {
    if (show) {
      placeholderInput.hidden = true;
      imgInput.hidden = false;
    } else {
      placeholderInput.hidden = false;
      imgInput.hidden = true;
      imgInput.removeAttribute("src");
    }
  }

  function setOutputVisible(show) {
    if (show) {
      placeholderOutput.hidden = true;
      imgOutput.hidden = false;
    } else {
      placeholderOutput.hidden = false;
      imgOutput.hidden = true;
      imgOutput.removeAttribute("src");
    }
  }

  function updateSelectionUi() {
    var buttons = menuEl.querySelectorAll(".menu-item");
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      var idx = parseInt(b.getAttribute("data-index"), 10);
      b.setAttribute("aria-selected", idx === selectedIndex ? "true" : "false");
    }

    if (selectedIndex === null) {
      selectionBadge.textContent = "No sample";
      selectionBadge.classList.remove("has-selection");
      btnPredict.disabled = true;
      inputPathLabel.textContent = "—";
      outputPathLabel.textContent = "—";
    } else {
      selectionBadge.textContent = "Sample " + selectedIndex;
      selectionBadge.classList.add("has-selection");
      btnPredict.disabled = false;
      var base = fileNameForIndex(selectedIndex);
      inputPathLabel.textContent = INPUT_DIR + base;
      outputPathLabel.textContent = hasPredicted ? OUTPUT_DIR + base : "—";
    }
  }

  function selectIndex(n) {
    selectedIndex = n;
    hasPredicted = false;
    var name = fileNameForIndex(n);
    var src = INPUT_DIR + encodePathSegment(name);
    imgInput.onload = function () {
      imgInput.onload = null;
    };
    imgInput.onerror = function () {
      placeholderInput.hidden = false;
      imgInput.hidden = true;
      placeholderInput.querySelector("p").textContent =
        "Could not load " + src + " — use a local server if opening as file://";
    };
    imgInput.alt = "Input sample " + n;
    imgInput.src = src;
    setInputVisible(true);
    setOutputVisible(false);
    imgOutput.classList.remove("is-output");
    updateSelectionUi();
  }

  function runPredict() {
    if (selectedIndex === null) return;
    hasPredicted = true;
    var name = fileNameForIndex(selectedIndex);
    var src = OUTPUT_DIR + encodePathSegment(name);
    imgOutput.onload = function () {
      imgOutput.onload = null;
      imgOutput.classList.add("is-output");
    };
    imgOutput.onerror = function () {
      hasPredicted = false;
      placeholderOutput.hidden = false;
      imgOutput.hidden = true;
      placeholderOutput.querySelector("p").textContent =
        "Missing output for this sample — check " + OUTPUT_DIR;
    };
    imgOutput.alt = "YOLO26 output " + selectedIndex;
    imgOutput.src = src;
    setOutputVisible(true);
    outputPathLabel.textContent = OUTPUT_DIR + name;
    updateSelectionUi();
  }

  function resetAll() {
    selectedIndex = null;
    hasPredicted = false;
    setInputVisible(false);
    setOutputVisible(false);
    imgOutput.classList.remove("is-output");
    placeholderInput.querySelector("p").textContent = "Select a sample from the menu";
    placeholderOutput.querySelector("p").textContent =
      "Prediction appears after you press Predict";
    searchEl.value = "";
    buildMenu("");
    updateSelectionUi();
  }

  function buildMenu(filter) {
    menuEl.innerHTML = "";
    var q = (filter || "").trim().toLowerCase();
    var shown = 0;
    var stagger = 0;
    for (var i = 1; i <= IMAGE_COUNT; i++) {
      if (q && String(i).indexOf(q) === -1) continue;
      shown++;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-item";
      btn.setAttribute("role", "option");
      btn.setAttribute("data-index", String(i));
      btn.setAttribute("aria-selected", "false");
      btn.style.animationDelay = Math.min(stagger * 0.012, 0.4) + "s";
      stagger++;
      btn.innerHTML =
        '<span>Image <span class="idx">#' + i + "</span></span>" +
        '<span class="chev">›</span>';
      btn.addEventListener("click", function (ev) {
        var el = ev.currentTarget;
        var idx = parseInt(el.getAttribute("data-index"), 10);
        selectIndex(idx);
      });
      menuEl.appendChild(btn);
    }
    sampleCountEl.textContent = String(shown);
  }

  searchEl.addEventListener("input", function () {
    buildMenu(searchEl.value);
    updateSelectionUi();
  });

  btnPredict.addEventListener("click", runPredict);
  btnReset.addEventListener("click", resetAll);

  buildMenu("");
  updateSelectionUi();
})();
