// Dashboard screen: shows the numbers from insights/summary.php as cards and a bar chart.
(function () {
  const messageBox = document.getElementById('message');
  const summaryBox = document.getElementById('summary');
  let chart = null;

  // Shows a message, with a "Try again" button when onRetry is given. Empty text hides it.
  function showMessage(text, onRetry) {
    messageBox.hidden = !text;
    messageBox.innerHTML = `<p>${UI.esc(text)}</p>`;
    if (onRetry) {
      const button = document.createElement('ion-button');
      button.textContent = 'Try again';
      button.fill = 'outline';
      button.addEventListener('click', onRetry);
      messageBox.appendChild(button);
    }
  }

  async function load() {
    // On a refresh the old numbers stay visible until the new ones arrive
    if (summaryBox.hidden) showMessage('Loading summary...');
    try {
      const summary = await Api.get('insights/summary.php');
      showMessage('');
      summaryBox.hidden = false;   // must be visible first, so Chart.js can measure its box
      render(summary);
    } catch (error) {
      summaryBox.hidden = true;    // never leave old numbers next to an error
      showMessage(error.message, load);
    }
  }

  function render(summary) {
    document.getElementById('health-card').color = summary.health.level;
    document.getElementById('health').textContent = summary.health.message;

    const numbers = [
      ['Total reports', summary.total],
      ['Pending', summary.pending],
      ['In progress', summary.in_progress],
      ['Resolved', summary.resolved],
      ['Resolution rate', `${summary.resolution_rate}%`],
      ['Average days open', summary.average_open_days],
    ];
    document.getElementById('numbers').innerHTML = numbers.map(([label, value]) => `
      <ion-card><ion-card-content>
        <strong>${UI.esc(value)}</strong>${UI.esc(label)}
      </ion-card-content></ion-card>`).join('');

    // Without reports there is nothing to draw
    document.getElementById('category-card').hidden = summary.total === 0;
    document.getElementById('counts').innerHTML = summary.by_category.map((row) => `
      <li><span>${UI.esc(UI.label(row.category))}</span><span>${row.count}</span></li>`).join('');
    drawChart(summary.by_category);
  }

  function drawChart(rows) {
    // Chart.js cannot reuse a canvas until the old chart is removed
    if (chart) chart.destroy();
    chart = null;

    // If Chart.js did not load, the list still shows the numbers.
    const canvas = document.getElementById('chart');
    canvas.parentElement.hidden = !window.Chart;
    if (!window.Chart || rows.length === 0) return;

    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: rows.map((row) => UI.label(row.category)),
        datasets: [{
          label: 'Reports',
          data: rows.map((row) => row.count),
          backgroundColor: '#14171c',
          borderRadius: 4,
          maxBarThickness: 20,
        }],
      },
      options: {
        indexAxis: 'y',              // sideways bars leave room for the category names on a phone
        maintainAspectRatio: false,  // fill the fixed-height box instead
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#d5d9df' } },
          y: { grid: { display: false } },
        },
      },
    });
  }

  document.getElementById('refresher').addEventListener('ionRefresh', async (event) => {
    await load();
    event.target.complete();
  });

  load();
})();
