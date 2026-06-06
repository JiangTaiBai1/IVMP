import React, { useState } from 'react';

const MapChart = ({ landPlots = [], onRegionHover, highlightedRegion }) => {
  const [hoveredRegion, setHoveredRegion] = useState(null);

  const plots = [
    {
      id: 'A',
      region: 'A区域',
      x: 60,
      y: 30,
      width: 420,
      height: 200,
      imageUrl: './src/assets/images/plot-a.png'
    },
    {
      id: 'B',
      region: 'B区域',
      x: 460,
      y: 90,
      width: 330,
      height: 200,
      imageUrl: './src/assets/images/plot-b.png'
    },
    {
      id: 'C',
      region: 'C区域',
      x: 20,
      y: 130,
      width: 250,
      height: 200,
      imageUrl: './src/assets/images/plot-c.png'
    },
    {
      id: 'D',
      region: 'D区域',
      x: 250,
      y: 170,
      width: 530,
      height: 200,
      imageUrl: './src/assets/images/plot-d.png'
    }
  ];

  const handleMouseEnter = (regionName) => {
    setHoveredRegion(regionName);
    if (onRegionHover) {
      onRegionHover(regionName);
    }
  };

  const handleMouseLeave = () => {
    setHoveredRegion(null);
    if (onRegionHover) {
      onRegionHover(null);
    }
  };

  const isHighlighted = (plotRegion) => {
    return highlightedRegion === plotRegion;
  };

  const isOtherHighlighted = (plotRegion) => {
    return highlightedRegion && highlightedRegion !== plotRegion && !hoveredRegion;
  };

  return (
    <div style={{ height: '500px', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a2e' }}>
      <div style={{ position: 'relative', width: '800px', height: '500px', backgroundColor: '#1a1a2e' }}>
        {plots.map((plot) => (
          <div
            key={plot.id}
            style={{
              position: 'absolute',
              left: `${plot.x}px`,
              top: `${plot.y}px`,
              width: `${plot.width}px`,
              height: `${plot.height}px`,
              opacity: isOtherHighlighted(plot.region) ? 0.3 : (isHighlighted(plot.region) || hoveredRegion === plot.region) ? 1 : 0.8,
              transition: 'opacity 0.3s ease, transform 0.3s ease',
              cursor: 'pointer',
              backgroundImage: `url(${plot.imageUrl})`,
              backgroundSize: 'contain',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              transform: (isHighlighted(plot.region) || hoveredRegion === plot.region) ? 'scale(1.02)' : 'scale(1)',
              zIndex: isHighlighted(plot.region) || hoveredRegion === plot.region ? 10 : 1
            }}
            onMouseEnter={() => handleMouseEnter(plot.region)}
            onMouseLeave={handleMouseLeave}
          />
        ))}
      </div>
    </div>
  );
};

export default MapChart;