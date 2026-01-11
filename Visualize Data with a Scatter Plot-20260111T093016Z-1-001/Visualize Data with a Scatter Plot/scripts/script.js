
const dateFromTime = (time) => {
    const minutes = time.slice(0,2);
    const seconds = time.slice(3,5);

    const date = new Date(0);
    date.setMinutes(minutes);
    date.setSeconds(seconds);

    return date;

};

const dateFromYear = (year) => {
    const date = new Date(0);
    date.setFullYear(year);

    return date;
};

const fetchData = async (url) => {

    try{

    const response = await fetch(url);

    if (!response.ok){
        console.log(`Error found`)
    };

    const data = await response.json();


    const formattedData = data.map(item=>{
        return {
            time : dateFromTime(item.Time),
            name : item.Name,
            year : dateFromYear(item.Year),
            nationality : item.Nationality,
            doping : item.Doping?true:false,
            allegation : item.Doping
        }
    });

    drawChart(formattedData);

    }

    catch(error) {
        console.log(`Error found : ${error}`)
    }

};

const drawChart = (data) => {

    console.log(data);

    const totalHeight = 900;
    const totalWidth = 1500;
    let padding = 100;

    let svg = d3.select("#container")
                .append("svg")
                .attr("height",totalHeight)
                .attr("width",totalWidth)
                .attr("id","svg");

    let title = svg.append("g")
                   .attr("id","title")
                   .attr("transform",`translate(${totalWidth/2},${padding})`)
                   .append("text")
                   .attr("text-anchor","middle")
                   .text("Doping in Professional Cycling");

    let subtitle = title.append("g")
                        .attr("id","subtitle")
                        .attr("transform",`translate(0,30)`)
                        .append("text")
                        .attr("text-anchor","middle")
                        .text("35 fastest times up Alpe d'Huez");


    const chartHeight = totalHeight*0.7;
    const chartWidth = totalWidth*0.7;
    const chartPadding = padding*1.5;
    const leftPadding = 30;
    const topPadding = 30;

    const xScale = d3.scaleTime()
                     .domain(d3.extent(data,d=>d.year))
                     .range([leftPadding,chartWidth])
                     .nice();

    const yScale = d3.scaleTime()
                     .domain([d3.max(data,d=>d.time),d3.min(data,d=>d.time)])
                     .range([chartHeight,topPadding])
                     .nice();

    const xAxis = d3.axisBottom(xScale)
                    .tickFormat(d3.timeFormat("%Y"));

    const yAxis = d3.axisLeft(yScale)
                    .tickFormat(d3.timeFormat("%M:%S"));

    let drawXAxis = svg.append("g")
                       .attr("id","x-axis")
                       .attr("transform",`translate(${chartPadding},${chartHeight+chartPadding})`)
                       .call(xAxis);

    let drawYAxis = svg.append("g")
                       .attr("id","y-axis")
                       .attr("transform",`translate(${chartPadding + leftPadding}, ${chartPadding})`)
                       .call(yAxis);

    
    let plot = svg.append("g")
                  .attr("id","scatter")
                  .selectAll(".dot")
                  .data(data)
                  .enter()
                  .append("circle")
                  .attr("class","dot")
                  .attr("cx",d=>chartPadding + xScale(d.year))
                  .attr("cy",d=>chartPadding + yScale(d.time))
                  .attr("r",7)
                  .attr("data-xvalue",d=>d.year)
                  .attr("data-yvalue",d=>d.time)
                  .attr("fill",d=>d.doping?"#DC3C22":"#4A88D3")
                  .style("stroke","black")
                  .style("stroke-width",1);

    let legend = svg.append("g")
                    .attr("id","legend")
                    .attr("transform",`translate(${chartWidth},${chartHeight/2})`);

    const legendData = [
        {label: "Has doping allegations", color:"#DC3C22"},
        {label: "No doping allegations", color:"#4A88D3"}
    ];

    let legendItems = legend.selectAll(".legend-items")
                            .data(legendData)
                            .enter()
                            .append("g")
                            .attr("class","legend-item")
                            .attr("transform",(d,i)=>`translate(0,${i*30})`);

    legendItems.append("circle")
               .attr("cx",0)
               .attr("cy",0)
               .attr("r",7)
               .attr("fill",d=>d.color)
               .attr("stroke","black");

    legendItems.append("text")
               .attr("x",20)
               .attr("y",5)
               .attr("text-anchor","right")
               .text(d=>d.label);


    let tooltip = d3.select("#tooltip");

    plot.on("mouseover",(event,d)=>{
        d3.select(event.currentTarget)
          .attr("fill",d=>d.doping?"#E49589":"#0050B1");

        const xPosition = chartPadding + xScale(d.year);
        const yPosition = chartPadding + yScale(d.time);


        tooltip.style("opacity",1)
            .attr("data-year",d.year)
            .attr("data-time",d.time)
            .style("left",`${xPosition+50}px`)
            .style("top",`${yPosition}px`)
            .html(`
                <p>${d.name} : ${d.nationality}</p>
                <p>Year: ${d.year.getFullYear()}, Time ${d3.timeFormat("%M:%S")(d.time)}</p>
                <p>${d.allegation}</p>
                `);
               
        })
        .on("mouseout",(event,d)=>{
            d3.select(event.currentTarget)
              .attr("fill",d=>d.doping?"#DC3C22":"#4A88D3");

        tooltip.style("opacity",0);

        });

}


const url = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json"

fetchData(url);

