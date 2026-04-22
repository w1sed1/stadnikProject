document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("booking-form");
  const messageEl = document.getElementById("form-message");
  const subjectSelect = document.getElementById("subject");
  const teacherSelect = document.getElementById("teacher");
  const calendarSection = document.getElementById("calendar-section");
  const calendarGrid = document.getElementById("calendar");
  const timeSection = document.getElementById("time-section");
  const timeSlotsContainer = document.getElementById("time-slots");
  const selectedDateDisplay = document.getElementById("selected-date-display");
  const selectedDateInput = document.getElementById("selected-date");
  const selectedTimeInput = document.getElementById("selected-time");
  const submitBtn = document.getElementById("submit-btn");

  const year = 2026;
  const month = 4;
  const daysInApril = 30;
  const firstDayOfWeek = 3;

  const availableTimes = ["10:00", "12:00", "14:00", "16:00", "18:00"];
  let bookedSlots = [];

  const teachersBySubject = {
    "Англійська мова": ["Олена Вікторівна", "Джон Сміт"],
    "Українська мова": ["Марія Іванівна", "Тарас Григорович"],
    Математика: ["Олександр Петрович", "Анна Сергіївна"],
    Історія: ["Ігор Васильович", "Вікторія Андріївна"],
  };

  async function fetchBookings() {
    const teacher = teacherSelect.value;
    if (!teacher) return;

    try {
      const response = await fetch(
        `/api/get-bookings?teacher=${encodeURIComponent(teacher)}`,
      );
      if (response.ok) {
        bookedSlots = await response.json();
        if (selectedDateInput.value) {
          renderTimeSlots(selectedDateInput.value);
        }
      }
    } catch (error) {
      console.error(error);
    }
  }

  function renderCalendar() {
    calendarGrid.innerHTML = "";

    const daysOfWeek = ["Пн", "Вв", "Ср", "Чт", "Пт", "Сб", "Нд"];
    daysOfWeek.forEach((day) => {
      const dayEl = document.createElement("div");
      dayEl.textContent = day;
      dayEl.style.fontWeight = "bold";
      dayEl.style.textAlign = "center";
      dayEl.style.paddingBottom = "10px";
      dayEl.style.color = "#94a3b8";
      calendarGrid.appendChild(dayEl);
    });

    for (let i = 1; i < firstDayOfWeek; i++) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "day empty";
      calendarGrid.appendChild(emptyDiv);
    }

    for (let i = 1; i <= daysInApril; i++) {
      const dayDiv = document.createElement("div");
      dayDiv.className = "day";
      dayDiv.textContent = i;

      dayDiv.addEventListener("click", () => {
        document
          .querySelectorAll(".day")
          .forEach((d) => d.classList.remove("selected"));
        dayDiv.classList.add("selected");

        const formattedDate = `${year}-${String(month).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
        selectedDateInput.value = formattedDate;
        selectedDateDisplay.textContent = `${i} квітня`;

        selectedTimeInput.value = "";
        submitBtn.disabled = true;

        renderTimeSlots(formattedDate);
        timeSection.style.display = "block";
      });

      calendarGrid.appendChild(dayDiv);
    }
  }

  function renderTimeSlots(dateStr) {
    timeSlotsContainer.innerHTML = "";

    let hasAvailableSlots = false;

    availableTimes.forEach((time) => {
      const isBooked = bookedSlots.some(
        (b) => b.date === dateStr && b.time === time,
      );

      if (isBooked) return;

      hasAvailableSlots = true;

      const slotDiv = document.createElement("div");
      slotDiv.className = "slot green";
      slotDiv.textContent = time;

      slotDiv.addEventListener("click", () => {
        document
          .querySelectorAll(".slot")
          .forEach((s) => s.classList.remove("selected"));
        slotDiv.classList.add("selected");
        selectedTimeInput.value = time;
        submitBtn.disabled = false;
      });

      timeSlotsContainer.appendChild(slotDiv);
    });

    if (!hasAvailableSlots) {
      timeSlotsContainer.innerHTML =
        '<div style="grid-column: span 3; text-align: center; color: #94a3b8;">Немає вільних годин на цей день</div>';
    }
  }

  if (subjectSelect && teacherSelect) {
    subjectSelect.addEventListener("change", () => {
      const teachers = teachersBySubject[subjectSelect.value];
      teacherSelect.innerHTML =
        '<option value="" disabled selected>Оберіть викладача</option>';

      teachers.forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t;
        opt.textContent = t;
        teacherSelect.appendChild(opt);
      });

      teacherSelect.disabled = false;
      calendarSection.style.display = "none";
      timeSection.style.display = "none";
      selectedDateInput.value = "";
      selectedTimeInput.value = "";
      submitBtn.disabled = true;
    });

    teacherSelect.addEventListener("change", () => {
      calendarSection.style.display = "block";
      selectedDateInput.value = "";
      selectedTimeInput.value = "";
      timeSection.style.display = "none";
      submitBtn.disabled = true;
      document
        .querySelectorAll(".day")
        .forEach((d) => d.classList.remove("selected"));
      fetchBookings();
    });
  }

  if (calendarGrid) {
    renderCalendar();
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      submitBtn.textContent = "Відправка...";
      submitBtn.disabled = true;

      const formData = {
        name: document.getElementById("name").value,
        subject: subjectSelect.value,
        teacher: teacherSelect.value,
        date: selectedDateInput.value,
        time: selectedTimeInput.value,
      };

      let isSuccess = false;

      try {
        const response = await fetch("/api/book", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          isSuccess = true;
          messageEl.textContent = "Ви успішно записані на урок!";
          messageEl.className = "form-message success";
          form.reset();
          teacherSelect.disabled = true;
          teacherSelect.innerHTML =
            '<option value="" disabled selected>Оберіть спочатку предмет</option>';
          selectedDateInput.value = "";
          selectedTimeInput.value = "";
          calendarSection.style.display = "none";
          timeSection.style.display = "none";
          document
            .querySelectorAll(".day")
            .forEach((d) => d.classList.remove("selected"));
        } else {
          const errorData = await response.json();
          messageEl.textContent = errorData.error;
          messageEl.className = "form-message error";
        }
      } catch (error) {
        messageEl.textContent = error.message;
        messageEl.className = "form-message error";
      } finally {
        submitBtn.textContent = "Підтвердити запис";
        if (!isSuccess) {
          submitBtn.disabled = false;
        }
      }
    });
  }
});
