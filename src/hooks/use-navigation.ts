'use client';
import { usePathname, useRouter } from 'next/navigation';

import { useWorkspaceInit } from './use-query-data';
import { useMemo, useState } from 'react';

const useNavigation = (query?: any) => {
  const pathname = usePathname();
  const router = useRouter();
  const pathArr = pathname?.split('/');

  const workspaceID = pathname.startsWith('/dashboard')
    ? pathArr?.[2]
    : query?.workspaceID || query?.activeWorkspaceID;

  const { data: workspaceInit } = useWorkspaceInit(workspaceID);

  const activeWorkspace =
    query?.activeWorkspace || workspaceInit?.data?.activeWorkspace || {};
  const workspaces = query?.workspaces || workspaceInit?.data?.workspaces || [];

  const dashboardRoute = `/dashboard/${workspaceID}`;
  const settingsPathname = `${dashboardRoute}/settings`;
  const isAccountLevelSettingsRoute = pathname.startsWith('/manage-account');

  const isUserInWorkspace =
    pathname.split('/')[1] == 'dashboard' && pathname.split('/').length >= 3;

  const [customCurrentPath, setCustomCurrentPath] = useState<string | null>(
    null,
  );

  const isProfile =
    settingsPathname == pathname ||
    (pathArr?.length == 4 &&
      pathArr?.[3]?.replaceAll('-', ' ')?.toLowerCase() === 'settings') ||
    pathArr?.[3]?.replaceAll('-', ' ')?.toLowerCase() === 'profile';

  const isSettingsPage = pathname.split('/')[3]?.toLowerCase() == 'settings';
  const isUsersRoute = pathname == '/manage-account/users';

  const computedCurrentPath = useMemo(() => {
    /********************* WORKSPACE NAME ********************** */
    if (
      pathArr.includes('disbursements') &&
      pathArr.includes('batch') &&
      pathArr.length == 6
    ) {
      return 'Batch Details';
    } else if (pathArr?.length >= 4) {
      const lastSegment = pathArr[pathArr?.length - 1]?.replaceAll('-', ' ');
      if (pathArr.includes('disbursements') && pathArr.includes('batch')) {
        return 'Batch Details';
      }
      return lastSegment || 'Overview';
    } else if (pathArr?.[3]) {
      const thirdSegment = pathArr[3]?.replaceAll('-', ' ');
      return thirdSegment || 'Overview';
    } else {
      return 'Overview';
    }
    /***************************************************************** */
  }, [pathname, workspaceID]);

  const currentPath = customCurrentPath || computedCurrentPath;

  const setCurrentPath = (path: string | null) => {
    setCustomCurrentPath(path);
  };

  return {
    pathname,
    router,
    pathArr,
    isProfile,
    isSettingsPage,
    currentPath,
    setCurrentPath,
    dashboardRoute,
    isUsersRoute,
    settingsPathname,
    isAccountLevelSettingsRoute,
    isUserInWorkspace,
    workspaceID,
    activeWorkspace,
    workspaces,
  };
};

export default useNavigation;
