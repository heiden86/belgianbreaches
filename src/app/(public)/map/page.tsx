import type { Metadata } from 'next';

import { BelgiumMap } from '@/components/map/belgium-map';
import { Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getMapPoints } from '@/lib/db/queries/stats';
import { getFacets } from '@/lib/db/queries/search';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Map',
  description: 'Geolocated cyber incidents affecting Belgian organisations.',
  alternates: { canonical: '/map' },
};

export default async function MapPage() {
  const [points, facets] = await Promise.all([getMapPoints(), getFacets()]);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">Geography</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">Map</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">
          Published incidents with known coordinates. No third-party map provider is configured in
          this prototype, so the outline is a schematic drawn from real coordinates rather than a
          tiled basemap.
        </p>
      </header>

      {points.length === 0 ? (
        <EmptyState
          title="No geolocated incident yet"
          description="Add a city or coordinates to an incident in the admin and it will appear here."
        />
      ) : (
        <BelgiumMap points={points} sectors={facets.sectors} />
      )}
    </Container>
  );
}
