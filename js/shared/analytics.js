// Load Cloudflare Web Analytics only on the published Skyrim Calculators site.
(() => {
  if (location.hostname !== "trianglesteve.github.io" ||
      !location.pathname.startsWith("/SkyrimCalculators/")) return;

  const beacon = document.createElement("script");
  beacon.type = "module";
  beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
  beacon.dataset.cfBeacon = JSON.stringify({ token: "9addc7edab9f437893319b52446f5ee7" });
  document.body.appendChild(beacon);
})();
