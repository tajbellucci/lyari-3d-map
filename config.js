// Lyari Open Map settings, shared by the map and the report page.
window.LYARI_OPEN_MAP = {
  // Paste the Google Apps Script web app address here once it is deployed.
  // It ends in /exec. While this is empty, the report page runs in test mode
  // and sends nothing anywhere.
  REPORTS_URL: "",
  // A street is shown on the public map only once this many people report it.
  MIN_REPORTS_PER_STREET: 3,
  // How many days of reports the map shows by default.
  DEFAULT_DAYS: 30,
};
