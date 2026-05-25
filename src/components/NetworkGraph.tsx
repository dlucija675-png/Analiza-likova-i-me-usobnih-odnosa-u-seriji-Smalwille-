import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { CharacterNode, CharacterLink, RelationType } from '../types';

interface NetworkGraphProps {
  nodes: CharacterNode[];
  links: CharacterLink[];
  selectedCharacterId: string | null;
  onSelectCharacter: (id: string | null) => void;
  communityMap: Map<string, number>;
}

const RELATION_COLORS: Record<RelationType, string> = {
  Prijateljstvo: '#10b981',      // Emerald Green
  Romansa: '#f43f5e',           // Ruby Pink/Red
  Rivalstvo: '#f59e0b',         // Gold/Amber
  Obitelj: '#3b82f6',           // Royal Blue
  Savez: '#8b5cf6',             // Purple
  Neprijateljstvo: '#ef4444',    // Bright Red
};

export default function NetworkGraph({
  nodes,
  links,
  selectedCharacterId,
  onSelectCharacter,
  communityMap,
}: NetworkGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 500 });

  // Custom community colors
  const communityColors = [
    '#3b82f6', // Community 0: Blue (e.g. Daily Planet / Watchtower)
    '#f59e0b', // Community 1: Gold/Yellow (e.g. Kent Farm)
    '#ef4444', // Community 2: Red (e.g. LuthorCorp / Villainous)
    '#10b981', // Community 3: Emerald Green (e.g. Heroes Alliance)
    '#8b5cf6', // Community 4: Purple
    '#ec4899', // Community 5: Pink
    '#14b8a6', // Community 6: Teal
  ];

  // Observe container resize
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // Keep dynamic fallback
        setDimensions({
          width: Math.max(width, 300),
          height: Math.max(height, 460),
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous drawing
    const svgElement = d3.select(svgRef.current);
    svgElement.selectAll('*').remove();

    const { width, height } = dimensions;

    // Deep copy nodes and links for d3 simulation (which modifies x, y, vy, vx)
    const d3Nodes = nodes.map((n) => ({ ...n }));
    const d3Links = links.map((l) => {
      // Find source and target objects in d3Nodes
      const srcId = typeof l.source === 'object' ? (l.source as any).id : l.source;
      const tgtId = typeof l.target === 'object' ? (l.target as any).id : l.target;
      return {
        ...l,
        source: srcId,
        target: tgtId,
      };
    });

    // Create marker pointers for directed relationships (though we represent undirected, it can look neat or we can omit arrow heads)
    // We omit arrow heads to keep it cleaner, as relationships are mutual in this network.

    // Group elements
    const g = svgElement.append('g').attr('id', 'graph-g');

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svgElement.call(zoom);

    // D3 Force Simulation
    const simulation = d3.forceSimulation<any>(d3Nodes)
      .force('link', d3.forceLink<any, any>(d3Links).id((d) => d.id).distance((d) => {
        // Higher strength links are tighter
        return Math.max(160 - d.strength * 22, 60);
      }))
      .force('charge', d3.forceManyBody().strength(-350).distanceMax(500))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));

    // Links selection
    const linkLines = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(d3Links)
      .enter()
      .append('line')
      .attr('stroke', (d) => RELATION_COLORS[d.type] || '#ccc')
      .attr('stroke-opacity', (d) => {
        if (!selectedCharacterId) return 0.65;
        const isConnected = d.source === selectedCharacterId || d.target === selectedCharacterId;
        return isConnected ? 1.0 : 0.12;
      })
      .attr('stroke-width', (d) => {
        if (selectedCharacterId) {
          const isConnected = d.source === selectedCharacterId || d.target === selectedCharacterId;
          return isConnected ? d.strength + 2 : 1.5;
        }
        return d.strength * 1.5;
      })
      .attr('stroke-dasharray', (d) => (d.type === 'Neprijateljstvo' || d.type === 'Rivalstvo' ? '4,4' : 'none'));

    // Link labels (optional small descriptions on hover or always, let's keep it clean but show hover title)
    linkLines.append('title')
      .text((d) => `${d.source} ↔ ${d.target} [${d.type} (Snaga: ${d.strength})]\n${d.description}`);

    // Nodes selection
    const nodeGroups = g.append('g')
      .attr('class', 'nodes')
      .selectAll('.node-group')
      .data(d3Nodes)
      .enter()
      .append('g')
      .attr('class', 'node-group')
      .attr('cursor', 'pointer')
      .call(
        d3.drag<any, any>()
          .on('start', dragStarted)
          .on('drag', dragged)
          .on('end', dragEnded)
      );

    // Background circle for glowing selected node
    nodeGroups.append('circle')
      .attr('r', 27)
      .attr('fill', 'none')
      .attr('stroke', (d) => (d.id === selectedCharacterId ? '#f43f5e' : 'none'))
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '3,3')
      .attr('class', 'pulse-glow');

    // Main Circle
    nodeGroups.append('circle')
      .attr('r', 20)
      .attr('fill', (d) => {
        const commId = communityMap.get(d.id) ?? 0;
        return communityColors[commId % communityColors.length];
      })
      .attr('stroke', (d) => {
        if (d.id === selectedCharacterId) return '#ffffff';
        // Base on species
        return d.species === 'Kryptonac' ? '#ef4444' : '#e2e8f0';
      })
      .attr('stroke-width', (d) => (d.id === selectedCharacterId ? 2.5 : 1.5))
      .attr('opacity', (d) => {
        if (!selectedCharacterId) return 1.0;
        if (d.id === selectedCharacterId) return 1.0;
        // Check if neighbor
        const isNeighbor = links.some(
          (l) =>
            (l.source === d.id && l.target === selectedCharacterId) ||
            (l.target === d.id && l.source === selectedCharacterId)
        );
        return isNeighbor ? 1.0 : 0.35;
      });

    // Label texts (Character Names)
    nodeGroups.append('text')
      .attr('dy', 34)
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-weight', (d) => (d.id === selectedCharacterId ? 'bold' : '500'))
      .attr('fill', '#1e293b') // Slate dark text
      .text((d) => d.name)
      .style('pointer-events', 'none')
      .attr('opacity', (d) => {
        if (!selectedCharacterId) return 1.0;
        if (d.id === selectedCharacterId) return 1.0;
        const isNeighbor = links.some(
          (l) =>
            (l.source === d.id && l.target === selectedCharacterId) ||
            (l.target === d.id && l.source === selectedCharacterId)
        );
        return isNeighbor ? 1.0 : 0.35;
      });

    // Character initials inside circle
    nodeGroups.append('text')
      .attr('dy', 4)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('fill', '#ffffff')
      .text((d) => {
        const parts = d.name.split(' ');
        return parts.map((p) => p[0]).join('');
      })
      .style('pointer-events', 'none')
      .attr('opacity', (d) => {
        if (!selectedCharacterId) return 1.0;
        if (d.id === selectedCharacterId) return 1.0;
        const isNeighbor = links.some(
          (l) =>
            (l.source === d.id && l.target === selectedCharacterId) ||
            (l.target === d.id && l.source === selectedCharacterId)
        );
        return isNeighbor ? 1.0 : 0.35;
      });

    // Double click to trigger selection
    nodeGroups.on('click', (event, d) => {
      event.stopPropagation();
      if (d.id === selectedCharacterId) {
        onSelectCharacter(null);
      } else {
        onSelectCharacter(d.id);
      }
    });

    // Background click clears selection
    svgElement.on('click', () => {
      onSelectCharacter(null);
    });

    // Animation ticks
    simulation.on('tick', () => {
      linkLines
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      nodeGroups.attr('transform', (d: any) => {
        // Constrain to container boundaries with buffer
        const r = 24;
        d.x = Math.max(r, Math.min(width - r, d.x));
        d.y = Math.max(r, Math.min(height - r, d.y));
        return `translate(${d.x},${d.y})`;
      });
    });

    function dragStarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragEnded(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Clean up
    return () => {
      simulation.stop();
    };
  }, [nodes, links, selectedCharacterId, dimensions, communityMap]);

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden shadow-sm" id="network-container-wrapper">
      {/* Legend & Controls Overlay */}
      <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-md border border-slate-100 max-w-sm pointer-events-auto text-xs space-y-3" id="network-legend">
        <div>
          <h4 className="font-semibold text-slate-800 text-sm">Legenda veza (Odnosi)</h4>
          <p className="text-slate-400 font-mono text-[10px] mt-0.5">Iscrtkane linije predstavljaju rivalstvo/neprijateljstvo</p>
        </div>
        
        <div className="grid grid-cols-2 gap-2" id="legend-grid">
          {Object.entries(RELATION_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center space-x-2">
              <span className="w-3 h-1 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-slate-600 font-medium">{type}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-1">
          <h5 className="font-semibold text-slate-700 text-[11px]">Zajednice likova (Modul):</h5>
          <div className="flex flex-wrap gap-2 text-[10px] mt-1" id="community-tags">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />Metropolis / Daily Planet</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />Kent Farm / Smallville</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />LuthorCorp / Protivnici</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />Savez Heroja</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 italic">
          💡 Savjet: Povucite kružiće za preslagivanje grafa. Kliknite na lik za mrežne detalje i odnose. Dvoklik na slobodan prostor resetira zumiranje.
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div ref={containerRef} className="flex-1 w-full h-full min-h-[460px] cursor-grab active:cursor-grabbing relative" id="graph-canvas-container">
        <svg ref={svgRef} className="absolute inset-0 w-full h-full" id="d3-network-svg" />
      </div>
    </div>
  );
}
