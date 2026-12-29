// Report advice screen: priority score from our PHP, weather from Open-Meteo,
// and AI advice that also comes through our PHP.
(function () {
  const CAMPUS = { latitude: 6.4650, longitude: 100.5050 };
  const id = Number(UI.param('id')) || 0;
  let report = null;

  const $ = (name) => document.getElementById(name);
  if (id) $('back').href = `report-detail.html?id=${id}`;

  // Shows a message, with a "Try again" button when onRetry is given. Empty text hides it.
  function showMessage(box, text, onRetry) {
    box.hidden = !text;
    box.className = 'message';
    box.innerHTML = `<p>${UI.esc(text)}</p>`;
    if (onRetry) {
      const button = document.createElement('ion-button');
      button.textContent = 'Try again';
      button.fill = 'outline';
      button.addEventListener('click', onRetry);
      box.appendChild(button);
    }
  }

  // ---- Priority ----
  async function load() {
    showMessage($('message'), 'Loading report...');
    let data;
    try {
      data = await Api.get('insights/priority.php', { id });
    } catch (error) {
      // Trying again cannot help when the report does not exist
      showMessage($('message'), error.message, error.status === 404 ? null : load);
      return;
    }
    showMessage($('message'), '');
    report = data.report;
    $('insight').hidden = false;
    showPriority(data.priority);
    loadWeather();   // runs on its own, so a weather failure cannot break the priority card
  }

  function showPriority(priority) {
    $('report-title').textContent = report.title;
    $('report-place').textContent = `${UI.label(report.category)} problem at ${report.building}`;
    $('score').textContent = `${priority.score} / 100`;
    $('priority-label').textContent = priority.label;
    $('priority-label').color = priority.color;
    $('score-bar').value = priority.score / 100;
    $('score-bar').color = priority.color;
    $('score-reason').textContent = reason();
  }

  function reason() {
    if (report.status === 'resolved') return 'This report is resolved, so nothing more is needed.';
    const days = `${report.days_open} ${report.days_open === 1 ? 'day' : 'days'} open`;
    const safety = report.category === 'electrical' ? ', plus extra points because electrical faults are a safety risk' : '';
    return `Based on ${report.severity} severity and ${days}${safety}.`;
  }

  // ---- Weather ----
  async function loadWeather() {
    const hasLocation = report.latitude !== null && report.longitude !== null;
    const place = hasLocation ? report : CAMPUS;
    $('weather-title').textContent = hasLocation ? 'Weather at this location' : 'Campus weather';
    $('weather').className = 'message';
    $('weather').innerHTML = '<ion-spinner aria-hidden="true"></ion-spinner><p>Checking the weather...</p>';
    try {
      showWeather(await fetchWeather(place));
    } catch (error) {
      showMessage($('weather'), 'Weather is unavailable right now.', loadWeather);
    }
  }

  async function fetchWeather({ latitude, longitude }) {
    const query = new URLSearchParams({
      latitude,
      longitude,
      current: 'temperature_2m,precipitation,weather_code,wind_speed_10m',
      daily: 'precipitation_probability_max',
      timezone: 'auto',
      forecast_days: 1,
    });

    // Give up after 10 seconds
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal: controller.signal });
      if (!response.ok) throw new Error('Weather request failed');
      const data = await response.json();
      const weather = {
        temperature: data.current?.temperature_2m,
        rainNow: data.current?.precipitation,
        rainChance: data.daily?.precipitation_probability_max?.[0],
      };
      // A missing value counts as unavailable, so "undefined" never reaches the screen
      if (!Object.values(weather).every(Number.isFinite)) throw new Error('Weather value missing');
      return weather;
    } finally {
      clearTimeout(timer);
    }
  }

  function showWeather({ temperature, rainNow, rainChance }) {
    $('weather').className = '';
    $('weather').innerHTML = `
      <div class="weather">
        <div><strong>${temperature}&deg;C</strong>Now</div>
        <div><strong>${rainNow} mm</strong>Rain now</div>
        <div><strong>${rainChance}%</strong>Rain chance today</div>
      </div>
      <p>${UI.esc(weatherTip(rainChance))}</p>`;
  }

  // Selection: the advice depends on the rain chance and on the kind of problem
  function weatherTip(rainChance) {
    if (report.status === 'resolved') {
      return 'This problem is already resolved, so the weather should not affect it.';
    } else if (rainChance >= 60 && report.category === 'electrical') {
      return 'Rain is likely. Keep away from this electrical fault and report it to security now.';
    } else if (rainChance >= 60 && report.category === 'plumbing') {
      return 'Rain is likely and may make this leak or drain worse.';
    } else if (rainChance >= 60) {
      return 'Rain is likely. Protect the area if it is outdoors.';
    }
    return 'Weather is unlikely to make this worse today.';
  }

  // ---- AI advice ----
  // Only runs when tapped, to save the free quota
  async function askAi() {
    const box = $('ai-result');
    $('ask-ai').disabled = true;
    box.hidden = false;
    box.className = 'message';
    box.innerHTML = '<ion-spinner aria-hidden="true"></ion-spinner><p>Thinking about your report...</p>';
    try {
      const { advice } = await Api.post('insights/advice.php', { id });
      box.className = '';
      box.innerHTML = '<p id="ai-text"></p>';
      $('ai-text').textContent = advice;   // textContent, so the reply can never run as HTML
    } catch (error) {
      showMessage(box, error.message, askAi);
    } finally {
      $('ask-ai').disabled = false;
    }
  }

  $('ask-ai').addEventListener('click', askAi);
  load();
})();
