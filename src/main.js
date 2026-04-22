document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search-input");
  const subjectFilter = document.getElementById("subject-filter");
  const subjectGroups = document.querySelectorAll(".subject-group");

  function filterTeachers() {
    if (!searchInput || !subjectFilter) return;

    const searchTerm = searchInput.value.toLowerCase();
    const selectedSubject = subjectFilter.value;

    subjectGroups.forEach((group) => {
      const groupSubject = group.getAttribute("data-subject");
      const cards = group.querySelectorAll(".teacher-card");
      let hasVisibleCards = false;

      const subjectMatch =
        selectedSubject === "all" || groupSubject === selectedSubject;

      if (!subjectMatch) {
        group.style.display = "none";
        return;
      }

      cards.forEach((card) => {
        const name = card.getAttribute("data-name").toLowerCase();
        const cardSubject = card.getAttribute("data-subject").toLowerCase();

        const searchMatch =
          name.includes(searchTerm) || cardSubject.includes(searchTerm);

        if (searchMatch) {
          card.style.display = "flex";
          hasVisibleCards = true;
        } else {
          card.style.display = "none";
        }
      });

      group.style.display = hasVisibleCards ? "block" : "none";
    });
  }

  if (searchInput && subjectFilter) {
    searchInput.addEventListener("input", filterTeachers);
    subjectFilter.addEventListener("change", filterTeachers);
  }
});
