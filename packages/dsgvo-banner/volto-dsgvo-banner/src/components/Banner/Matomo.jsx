import { useEffect } from 'react';
import { useCookies } from 'react-cookie';
import { injectLazyLibs } from '@plone/volto/helpers/Loadable/Loadable';
import useSettings from '../useSettings';

const Matomo = ({ matomoTracker }) => {
  const [cookies] = useCookies();
  const confirmTracking = !!Number(cookies.confirm_tracking);
  const settings = useSettings();
  const urlBase = settings.tracker?.urlBase;
  const siteId = settings.tracker?.id;

  // Creating the tracker loads Matomo's script, which sets a cookie, so it has
  // to wait for the consent.
  useEffect(() => {
    if (confirmTracking) {
      const tracker = new matomoTracker.default({ urlBase, siteId });
      tracker.trackPageView();
    }
  }, [confirmTracking, matomoTracker, urlBase, siteId]);

  return null;
};

export default injectLazyLibs(['matomoTracker'])(Matomo);
