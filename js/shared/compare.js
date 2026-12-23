function setupComparison({ columns, example, filename, snapshot }) {
  const savedResults = [];
  $("comparison").innerHTML = `
    <details class="compare-details">
      <summary><span>Compare &amp; Export</span><small>Save and export builds</small></summary>
      <div class="compare-body">
        <p class="muted">Save builds to compare here. Download the CSV before leaving this page.</p>
        <label>
          Optional name
          <input id="resultName" type="text" placeholder="${example}" />
        </label>
        <div class="button-grid">
          <button id="saveResult" type="button">Save result</button>
          <button id="downloadCsv" type="button" class="secondary" disabled>Download CSV</button>
          <button id="clearResults" type="button" class="outline contrast" disabled>Clear saved</button>
        </div>

        <div id="savedResultsWrap" class="saved-results hidden">
          <div class="table-wrap">
            <table>
              <thead><tr>${columns.map(key => `<th>${key}</th>`).join("")}</tr></thead>
              <tbody id="savedResults"></tbody>
            </table>
          </div>
        </div>
      </div>
    </details>`;

  function renderSavedResults() {
    const tbody = $("savedResults");
    tbody.replaceChildren();
    savedResults.forEach((result) => {
      const row = document.createElement("tr");
      columns.map(key => result[key]).forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      tbody.appendChild(row);
    });

    const hasResults = savedResults.length > 0;
    $("savedResultsWrap").classList.toggle("hidden", !hasResults);
    $("downloadCsv").disabled = !hasResults;
    $("clearResults").disabled = !hasResults;
  }

  function csvEscape(value) {
    const s = String(value ?? "");
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  }

  function downloadCsv() {
    if (!savedResults.length) return;
    const headers = Object.keys(savedResults[0]);
    const rows = [headers.map(csvEscape).join(","), ...savedResults.map((row) => headers.map((h) => csvEscape(row[h])).join(","))];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  $("saveResult").addEventListener("click", () => {
    const name = $("resultName").value.trim() || `Build ${savedResults.length + 1}`;
    savedResults.push({ Name: name, ...snapshot() });
    renderSavedResults();
  });
  $("downloadCsv").addEventListener("click", downloadCsv);
  $("clearResults").addEventListener("click", () => {
    savedResults.length = 0;
    renderSavedResults();
  });

}
