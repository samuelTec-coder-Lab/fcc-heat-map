const url = 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json';

const width = 1050;
const height = 520;
const padding = { top: 20, right: 30, bottom: 95, left: 85 };

const svg = d3.select('#grafica')
  .append('svg')
  .attr('width', width)
  .attr('height', height);

const tooltip = d3.select('#tooltip');

d3.json(url).then(datos => {
  const tempBase = datos.baseTemperature;
  const registros = datos.monthlyVariance;

  const anios = [...new Set(registros.map(d => d.year))];
  const meses = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const nombresMeses = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const xScale = d3.scaleBand()
    .domain(anios)
    .range([padding.left, width - padding.right]);

  const yScale = d3.scaleBand()
    .domain(meses)
    .range([padding.top, height - padding.bottom]);

  const temperaturas = registros.map(d => tempBase + d.variance);
  const colores = ['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027'];

  const colorScale = d3.scaleQuantize()
    .domain([d3.min(temperaturas), d3.max(temperaturas)])
    .range(colores);

  const xAxis = d3.axisBottom(xScale)
    .tickValues(anios.filter(anio => anio % 10 === 0));

  const yAxis = d3.axisLeft(yScale)
    .tickFormat(mes => nombresMeses[mes]);

  svg.append('g')
    .attr('id', 'x-axis')
    .attr('transform', `translate(0, ${height - padding.bottom})`)
    .call(xAxis);

  svg.append('g')
    .attr('id', 'y-axis')
    .attr('transform', `translate(${padding.left}, 0)`)
    .call(yAxis);

  svg.selectAll('rect.cell')
    .data(registros)
    .enter()
    .append('rect')
    .attr('class', 'cell')
    .attr('data-month', d => d.month - 1)
    .attr('data-year', d => d.year)
    .attr('data-temp', d => tempBase + d.variance)
    .attr('x', d => xScale(d.year))
    .attr('y', d => yScale(d.month - 1))
    .attr('width', xScale.bandwidth())
    .attr('height', yScale.bandwidth())
    .style('fill', d => colorScale(tempBase + d.variance))
    .on('mouseover', (event, d) => {
      const tempTotal = (tempBase + d.variance).toFixed(2);
      const variacion = d.variance > 0 ? `+${d.variance.toFixed(2)}` : d.variance.toFixed(2);

      tooltip
        .style('opacity', 0.95)
        .attr('data-year', d.year)
        .html(
          `<strong>${d.year} - ${nombresMeses[d.month - 1]}</strong><br>` +
          `Temp: ${tempTotal} ℃<br>` +
          `Variación: ${variacion} ℃`
        )
        .style('left', `${event.pageX + 12}px`)
        .style('top', `${event.pageY - 36}px`);
    })
    .on('mouseout', () => {
      tooltip.style('opacity', 0);
    });

  const anchoCeldaLeyenda = 38;
  const legend = svg.append('g')
    .attr('id', 'legend')
    .attr('transform', `translate(${padding.left}, ${height - 45})`);

  legend.selectAll('rect')
    .data(colores)
    .enter()
    .append('rect')
    .attr('x', (d, i) => i * anchoCeldaLeyenda)
    .attr('y', 0)
    .attr('width', anchoCeldaLeyenda)
    .attr('height', 18)
    .style('fill', d => d)
    .style('stroke', '#1f2937')
    .style('stroke-width', 0.5);

  const legendScale = d3.scaleLinear()
    .domain([d3.min(temperaturas), d3.max(temperaturas)])
    .range([0, colores.length * anchoCeldaLeyenda]);

  const umbrales = [d3.min(temperaturas), ...colorScale.thresholds(), d3.max(temperaturas)];
  const legendAxis = d3.axisBottom(legendScale)
    .tickValues(umbrales)
    .tickFormat(d3.format('.1f'));

  legend.append('g')
    .attr('transform', 'translate(0, 18)')
    .call(legendAxis);
});