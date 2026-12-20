(() => {
  const picker = document.querySelector(".lang-picker");
  const closePicker = (focusSummary) => {
    picker.open = false;
    if (focusSummary) picker.querySelector("summary").focus();
  };
  document.addEventListener("click", (event) => {
    if (picker.open && !picker.contains(event.target)) closePicker(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && picker.open) closePicker(true);
  });
})();
