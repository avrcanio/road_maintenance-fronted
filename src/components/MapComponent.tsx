'use client';

import { useEffect, useRef } from 'react';

interface MapComponentProps {
  geometry: {
    route_line: {
      type: string;
      coordinates: number[][][][];
    };
    processed_polygon: any;
  };
}

export default function MapComponent({ geometry }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || !geometry?.route_line) return;

    const initMap = async () => {
      try {
        // @ts-ignore - Ignore TypeScript errors for OpenLayers imports
        const { default: Map } = await import('ol/Map');
        // @ts-ignore
        const { default: View } = await import('ol/View');
        // @ts-ignore
        const { default: TileLayer } = await import('ol/layer/Tile');
        // @ts-ignore
        const { default: VectorLayer } = await import('ol/layer/Vector');
        // @ts-ignore
        const { default: VectorSource } = await import('ol/source/Vector');
        // @ts-ignore
        const { default: OSM } = await import('ol/source/OSM');
        // @ts-ignore
        const { default: GeoJSON } = await import('ol/format/GeoJSON');
        // @ts-ignore
        const { Style, Stroke, Fill } = await import('ol/style');
        // @ts-ignore
        const { fromLonLat } = await import('ol/proj');

        // Clean up existing map
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setTarget(undefined);
        }

        // Create GeoJSON feature from the geometry
        const geoJsonFeature = {
          type: 'Feature',
          geometry: geometry.route_line,
          properties: {}
        };

        // Create vector source and layer
        const vectorSource = new VectorSource({
          features: new GeoJSON().readFeatures(geoJsonFeature, {
            featureProjection: 'EPSG:3857',
            dataProjection: 'EPSG:4326'
          })
        });

        const vectorLayer = new VectorLayer({
          source: vectorSource,
          style: new Style({
            stroke: new Stroke({
              color: '#3399CC',
              width: 3,
            }),
            fill: new Fill({
              color: 'rgba(51, 153, 204, 0.2)',
            }),
          }),
        });

        // Calculate center from first coordinate
        const firstCoord = geometry.route_line.coordinates[0][0][0];
        const center = fromLonLat([firstCoord[0], firstCoord[1]]);

        // Create map
        const map = new Map({
          target: mapRef.current,
          layers: [
            new TileLayer({
              source: new OSM(),
            }),
            vectorLayer,
          ],
          view: new View({
            center: center,
            zoom: 18,
          }),
        });

        // Fit view to geometry extent
        const extent = vectorSource.getExtent();
        if (extent && extent.some((coord: number) => isFinite(coord))) {
          map.getView().fit(extent, {
            padding: [20, 20, 20, 20],
            maxZoom: 20,
          });
        }

        mapInstanceRef.current = map;
      } catch (error) {
        console.error('Error loading map:', error);
      }
    };

    initMap();

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget(undefined);
        mapInstanceRef.current = null;
      }
    };
  }, [geometry]);

  return (
    <div className="w-full h-96 border border-gray-300 rounded-lg overflow-hidden bg-gray-100">
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
}