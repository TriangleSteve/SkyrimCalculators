const $ = (id) => document.getElementById(id);
const numberValue = (id) => Number($(id).value) || 0;
const checked = (id) => $(id).checked;

