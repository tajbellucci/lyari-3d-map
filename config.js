// Lyari Open Map settings, shared by the map and the report page.
window.LYARI_OPEN_MAP = {
  // Paste the Google Apps Script web app address here once it is deployed.
  // It ends in /exec. While this is empty, the report page runs in test mode
  // and sends nothing anywhere.
  REPORTS_URL: "https://script.google.com/macros/s/AKfycbwQkBoaccYuJ3pPONcQvlAX_yOaORMxN4l4uE1LNFEfbz8iQZcMOVV-pWwfSn_u5802/exec",
  // A street is shown on the public map only once this many people report it.
  MIN_REPORTS_PER_STREET: 3,
  // How many days of reports the map shows by default.
  DEFAULT_DAYS: 30,
  // Frozen copies only (made by tools/freeze.sh). Leave empty on the live map.
  // SNAPSHOT_DATE: the day the copy was frozen, for example "2027-01-20".
  // SNAPSHOT_DATA: the saved totals file inside the frozen folder.
  // LIVE_URL: where the live map is, so the report button still works.
  // Videos shown on the report page, newest campaign first. views is the text shown
  // under each video; update it by hand from the post (no automatic counts).
  VIDEOS: [
    { id: "electricity", title: "بجلی کی ویڈیو دیکھیں اور شیئر کریں",
      url: "https://www.facebook.com/share/v/1ATtqUbo13/",
      // Facebook's own embed address for this reel (from its Embed button).
      embed: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1650933479843048%2F&show_text=0&width=267",
      previewTitle: "بجلی والی ویڈیو دیکھی؟",
      views: "تقریباً 1 لاکھ 40 ہزار بار دیکھی جا چکی ہے" },
    { id: "water", title: "پانی کی ویڈیو دیکھیں اور شیئر کریں", url: "", views: "" }
  ],
  SNAPSHOT_DATE: "",
  SNAPSHOT_DATA: "",
  LIVE_URL: "https://tajbellucci.github.io/lyari-3d-map/",
};
