import React, { useEffect, useState } from 'react';
import CreatorPage from './pages/CreatorPage.jsx';
import ViewerPage from './pages/ViewerPage.jsx';

function parseHashRoute() {
  const hash = window.location.hash || '#/';
  const match = hash.match(/^#\/r\/([^/?#]+)/);

  if (match) {
    return { view: 'viewer', rideId: decodeURIComponent(match[1]) };
  }

  return { view: 'creator', rideId: null };
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (route.view === 'viewer') {
    return <ViewerPage rideId={route.rideId} />;
  }

  return <CreatorPage />;
}