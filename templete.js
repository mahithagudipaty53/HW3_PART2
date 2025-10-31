// Load the data
const socialMedia = d3.csv("socialMedia.csv");

// Once the data is loaded, proceed with plotting
socialMedia.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.Likes = +d.Likes;
    });

    // Define the dimensions and margins for the SVG
    const margin = { top: 40, right: 30, bottom: 60, left: 70 };
    const width = 800;
    const height = 450;
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;


    // Create the SVG container
    const svg = d3.select("#boxplot")
        .append("svg")
        .attr("width", width)
        .attr("height", height);

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);


    // Set up scales for x and y axes
    // You can use the range 0 to 1000 for the number of Likes, or if you want, you can use
    // d3.min(data, d => d.Likes) to achieve the min value and
    // d3.max(data, d => d.Likes) to achieve the max value
    // For the domain of the xscale, you can list all three age groups or use
    // [...new Set(data.map(d => d.AgeGroup))] to achieve a unique list of the age group
    const ageGroups = [...new Set(data.map(d => d.AgeGroup))].sort();
    const xScale = d3.scaleBand()
        .domain(ageGroups)
        .range([0, innerW])
        .paddingInner(0.35)
        .paddingOuter(0.2);

    const yMin = 0;
    const yMax = d3.max(data, d => d.Likes);
    const yScale = d3.scaleLinear()
        .domain([yMin, yMax * 1.05])
        .range([innerH, 0])
        .nice();


    // Add scales
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append("g")
        .attr("transform", `translate(0,${innerH})`)
        .call(xAxis);

    g.append("g")
        .call(yAxis);


    // Add x-axis label
    g.append("text")
        .attr("x", innerW / 2)
        .attr("y", innerH + 40)
        .attr("text-anchor", "middle")
        .attr("font-size", 12)
        .text("Age Group");


    // Add y-axis label
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -innerH / 2)
        .attr("y", -50)
        .attr("text-anchor", "middle")
        .attr("font-size", 12)
        .text("Likes");


    const rollupFunction = function(groupData) {
        const values = groupData.map(d => d.Likes).sort(d3.ascending);
        const min = d3.min(values);
        const q1 = d3.quantile(values, 0.25);
        const median = d3.quantile(values, 0.5);
        const q3 = d3.quantile(values, 0.75);
        const max = d3.max(values);
        return {min, q1, median, q3, max};
    };

    const quantilesByGroups = d3.rollup(data, rollupFunction, d => d.AgeGroup);

    quantilesByGroups.forEach((quantiles, AgeGroup) => {
        const x = xScale(AgeGroup);
        const boxWidth = xScale.bandwidth();

        // Draw vertical lines
        const cx = x + boxWidth / 2;
        g.append("line")
            .attr("x1", cx)
            .attr("x2", cx)
            .attr("y1", yScale(quantiles.min))
            .attr("y2", yScale(quantiles.max))
            .attr("stroke", "#1f4b57")
            .attr("stroke-width", 2);

        const cap = Math.max(10, boxWidth * 0.45);
        g.append("line")
            .attr("x1", x + (boxWidth - cap) / 2)
            .attr("x2", x + (boxWidth + cap) / 2)
            .attr("y1", yScale(quantiles.min))
            .attr("y2", yScale(quantiles.min))
            .attr("stroke", "#1f4b57")
            .attr("stroke-width", 2);

        g.append("line")
            .attr("x1", x + (boxWidth - cap) / 2)
            .attr("x2", x + (boxWidth + cap) / 2)
            .attr("y1", yScale(quantiles.max))
            .attr("y2", yScale(quantiles.max))
            .attr("stroke", "#1f4b57")
            .attr("stroke-width", 2);


        // Draw box
        const boxHeight = Math.abs(yScale(quantiles.q3) - yScale(quantiles.q1));
        g.append("rect")
            .attr("x", x)
            .attr("y", yScale(quantiles.q3))
            .attr("width", boxWidth)
            .attr("height", boxHeight)
            .attr("fill", "#94c6cf")
            .attr("fill-opacity", 0.85)
            .attr("stroke", "#1f4b57")
            .attr("stroke-width", 1.5);


        // Draw median line
        g.append("line")
            .attr("x1", x)
            .attr("x2", x + boxWidth)
            .attr("y1", yScale(quantiles.median))
            .attr("y2", yScale(quantiles.median))
            .attr("stroke", "#333")
            .attr("stroke-width", 2.5);

    });
});

// Prepare you data and load the data again.
// This data should contains three columns, platform, post type and average number of likes.
const socialMediaAvg = d3.csv("socialMediaAvg.csv");

socialMediaAvg.then(function(data) {
    // Convert string values to numbers
    data.forEach(d => { d.AvgLikes = +d.AvgLikes; });


    // Define the dimensions and margins for the SVG
    const margin = { top: 50, right: 30, bottom: 70, left: 70 };
    const width = 900;
    const height = 460;
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;


    // Create the SVG container
    const svg = d3.select("#barplot")
        .append("svg")
        .attr("width", width)
        .attr("height", height);

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);


    // Define four scales
    // Scale x0 is for the platform, which divide the whole scale into 4 parts
    // Scale x1 is for the post type, which divide each bandwidth of the previous x0 scale into three part for each post type
    // Recommend to add more spaces for the y scale for the legend
    // Also need a color scale for the post type

    const x0 = d3.scaleBand()
      .domain([...new Set(data.map(d => d.Platform))])
      .range([0, innerW])
      .paddingInner(0.2)
      .paddingOuter(0.05);

    const x1 = d3.scaleBand()
      .domain([...new Set(data.map(d => d.PostType))])
      .range([0, x0.bandwidth()])
      .padding(0.1);


    const y = d3.scaleLinear()
      .domain([0, (d3.max(data, d => d.AvgLikes) || 0) * 1.1])
      .range([innerH, 0])
      .nice();


    const color = d3.scaleOrdinal()
      .domain([...new Set(data.map(d => d.PostType))])
      .range(["#1f77b4", "#ff7f0e", "#2ca02c"]);

    // Add scales x0 and y
    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x0));

    g.append("g")
      .call(d3.axisLeft(y));


    // Add x-axis label
    g.append("text")
      .attr("x", innerW / 2)
      .attr("y", innerH + 50)
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .text("Platform");


    // Add y-axis label
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -50)
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .text("Average Likes");


  // Group container for bars
    const barGroups = g.selectAll("bar")
      .data([...new Set(data.map(d => d.Platform))])
      .enter()
      .append("g")
      .attr("transform", d => `translate(${x0(d)},0)`);

  // Draw bars
    barGroups.selectAll("rect")
      .data(p => data.filter(d => d.Platform === p))
      .enter()
      .append("rect")
      .attr("x", d => x1(d.PostType))
      .attr("y", d => y(d.AvgLikes))
      .attr("width", x1.bandwidth())
      .attr("height", d => innerH - y(d.AvgLikes))
      .attr("fill", d => color(d.PostType));


    // Add the legend
    const legend = svg.append("g")
      .attr("transform", `translate(${width - 150}, ${margin.top})`);

    const types = [...new Set(data.map(d => d.PostType))];

    types.forEach((type, i) => {

    // Alread have the text information for the legend.
    // Now add a small square/rect bar next to the text with different color.
      legend.append("rect")
          .attr("x", 0)
          .attr("y", i * 20)
          .attr("width", 12)
          .attr("height", 12)
          .attr("fill", color(type));

      legend.append("text")
          .attr("x", 20)
          .attr("y", i * 20 + 12)
          .text(type)
          .attr("alignment-baseline", "middle");
  });

});

// Prepare you data and load the data again.
// This data should contains two columns, date (3/1-3/7) and average number of likes.

const socialMediaTime = d3.csv("socialMediaTime.csv");

socialMediaTime.then(function(data) {
    // Convert string values to numbers
    data.forEach(d => { d.AvgLikes = +d.AvgLikes; });


    // Define the dimensions and margins for the SVG
    const margin = { top: 40, right: 30, bottom: 70, left: 70 };
    const width = 800;
    const height = 420;
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;


    // Create the SVG container
    const svg = d3.select("#lineplot")
      .append("svg")
      .attr("width", width)
      .attr("height", height);

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);


    // Set up scales for x and y axes
    const dates = data.map(d => d.Date);
    const x = d3.scalePoint()
      .domain(dates)
      .range([0, innerW])
      .padding(0.5);

    const y = d3.scaleLinear()
      .domain([0, (d3.max(data, d => d.AvgLikes) || 0) * 1.1])
      .range([innerH, 0])
      .nice();


    // Draw the axis, you can rotate the text in the x-axis here
    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .attr("transform", "rotate(-45)")
      .style("text-anchor", "end");

    g.append("g")
      .call(d3.axisLeft(y));


    // Add x-axis label
    g.append("text")
      .attr("x", innerW / 2)
      .attr("y", innerH + 55)
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .text("Date");


    // Add y-axis label
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -50)
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .text("Average Likes");


    // Draw the line and path. Remember to use curveNatural.
    const line = d3.line()
      .x(d => x(d.Date))
      .y(d => y(d.AvgLikes))
      .curve(d3.curveNatural);

    g.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#1f4b57")
      .attr("stroke-width", 2.5)
      .attr("d", line);

});
