import { useMutation, useQuery } from '@tanstack/react-query';

import { getRefreshToken } from '@/app/_actions/auth-actions';
import { getGeneralConfigs } from '@/app/_actions/config-actions';
import { getDashboardAnalytics } from '@/app/_actions/dashboard-actions';
import {
  getAllKYCData,
  getAllWorkspaces,
  getUserAccountRoles,
  setupAccountConfig,
  getWorkspaceRoles,
} from '@/app/_actions/merchant-actions';
import { getSubscriptionPacks } from '@/app/_actions/subscription-actions';
import {
  getAllBulkTransactions,
  getBatchDetails,
  getBulkAnalyticReports,
  getCollectionLatestTransactions,
  getCollectionsReport,
  getRecentInvoices,
  getWalletPrefundHistory,
  getWalletStatementReport,
} from '@/app/_actions/transaction-actions';
import { getAllUsers, getUser } from '@/app/_actions/user-actions';
import { getCheckoutURL } from '@/app/_actions/vas-actions';
import {
  getAllWorkspaceTerminals,
  getAssignedWorkspaces,
  getWalletPrefunds,
  getWorkspaceAPIKey,
  getWorkspaceCallback,
  getWorkspaceMembers,
  getWorkspaceTillNumber,
  initializeWorkspace,
} from '@/app/_actions/workspace-actions';
import { AUTH_SESSION, QUERY_KEYS } from '@/lib/constants';
import { DateRangeFilter, Pagination } from '@/types';

export const useGeneralConfigOptions = () =>
  useQuery({
    queryKey: [QUERY_KEYS.CONFIGS],
    queryFn: async () => await getGeneralConfigs(),
    staleTime: Infinity,
  });

export const useSetupConfig = () =>
  useQuery({
    queryKey: [QUERY_KEYS.SETUP],
    queryFn: async () => await setupAccountConfig(),
    staleTime: Infinity,
  });

export const useAllWorkspaces = () =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACES],
    queryFn: async () => await getAllWorkspaces(),
    staleTime: Infinity,
  });

export const useAssignedWorkspaces = () =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACES, AUTH_SESSION],
    queryFn: async () => await getAssignedWorkspaces(),
    staleTime: Infinity,
  });

export const useKYCData = () =>
  useQuery({
    queryKey: ['KYC'],
    queryFn: async () => await getAllKYCData(),
    staleTime: Infinity,
  });

export const useAllUsers = () =>
  useQuery({
    queryKey: [QUERY_KEYS.USERS],
    queryFn: async () => await getAllUsers(),
    staleTime: Infinity,
  });

export const useUserDetails = (userID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.USERS, userID],
    queryFn: async () => await getUser(userID),
    refetchOnMount: true,
    staleTime: 0,
  });

export const useAccountRoles = () =>
  useQuery({
    queryKey: [QUERY_KEYS.USER_ROLES],
    queryFn: async () => await getUserAccountRoles(),
    staleTime: Infinity,
  });

export const useWorkspaceRoles = () =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_ROLES],
    queryFn: async () => await getWorkspaceRoles(),
    staleTime: Infinity,
  });

export const useWorkspaceInit = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_SESSION, workspaceID],
    queryFn: async () => await initializeWorkspace(workspaceID),
    gcTime: 1000 * 60 * 5,
    refetchOnMount: true,
    refetchInterval: 1000 * 60 * 5, // 3minutes
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    retry: 3,
    retryDelay: 3000,
    staleTime: 60 * 1000 * 5,
  });

export const useRefreshToken = (enable: boolean) =>
  useQuery({
    queryKey: ['refresh-token'],
    queryFn: async () => {
      if (!enable) {
        return {
          success: false,
          error: null,
          message: 'Refresh token is disabled',
          data: null,
          status: 200,
          statusText: 'REFRESH_TOKEN_DISABLED',
        };
      }

      const response = await getRefreshToken();

      return response;
    },
    retry: 3,
    retryDelay: 3000,
    refetchInterval: 1000 * 60 * 3, // 4minutes
  });

export const useWorkspaceMembers = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_MEMBERS, workspaceID],
    queryFn: async () => await getWorkspaceMembers(workspaceID),
    refetchOnMount: true,
    staleTime: Infinity,
  });

export const useBulkTransactions = ({
  workspaceID,
  filters,
}: {
  workspaceID: string;
  filters?: DateRangeFilter & Pagination;
}) =>
  useQuery({
    queryKey: [QUERY_KEYS.BULK_TRANSACTIONS, filters, workspaceID],
    queryFn: async () => await getAllBulkTransactions(workspaceID, filters),
    refetchOnMount: true,
  });

export const useBatchDetails = ({
  workspaceID,
  batchID,
  filters,
}: {
  workspaceID: string;
  batchID: string;
  filters?: DateRangeFilter;
}) =>
  useQuery({
    queryKey: [QUERY_KEYS.BATCH_DETAILS, filters, batchID, workspaceID],
    queryFn: async () => await getBatchDetails(workspaceID, batchID, filters),
    refetchOnMount: true,
    staleTime: Infinity,
  });

export const useWalletPrefundHistory = ({
  workspaceID,
  filters,
}: {
  workspaceID: string;
  filters: DateRangeFilter;
}) =>
  useQuery({
    queryKey: [QUERY_KEYS.WALLET_HISTORY, filters, workspaceID],
    queryFn: async () => await getWalletPrefundHistory(workspaceID, filters),
    refetchOnMount: true,
    staleTime: Infinity,
  });

export const useDashboardAnalytics = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.DASHBOARD_ANALYTICS, workspaceID],
    queryFn: async () => await getDashboardAnalytics(workspaceID),
    refetchOnMount: true,
    staleTime: 0,
  });

export const useWorkspaceAPIKey = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_API_KEY, workspaceID],
    queryFn: async () => await getWorkspaceAPIKey(workspaceID),
    staleTime: Infinity,
  });

export const useWorkspaceTerminals = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_TERMINALS, workspaceID],
    queryFn: async () => await getAllWorkspaceTerminals(workspaceID),
    staleTime: Infinity,
    refetchOnMount: true,
  });

export const useTillNumber = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_TILL_NUMBER, workspaceID],
    queryFn: async () => await getWorkspaceTillNumber(workspaceID),
    staleTime: Infinity,
  });

export const useActivePrefunds = ({
  workspaceID,
  pagination,
}: {
  workspaceID: string;
  pagination: Pagination;
}) =>
  useQuery({
    queryKey: [QUERY_KEYS.ACTIVE_PREFUND, pagination, workspaceID],
    queryFn: async () => await getWalletPrefunds(workspaceID, pagination),
    staleTime: 60 * 1000 * 3,
  });

export const useWorkspaceCallbackURL = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_CALLBACK, workspaceID],
    queryFn: async () => await getWorkspaceCallback(workspaceID),
    staleTime: Infinity,
  });

// export const useWorkspaceTypes = () =>
//   useQuery({
//     queryKey: [QUERY_KEYS.WORKSPACE_TYPES],
//     queryFn: async () => await getWorkspaceCallback(),
//     staleTime: Infinity,
//   });

export const useWorkspaceCheckout = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.WORKSPACE_CHECKOUT],
    queryFn: async () => await getCheckoutURL(workspaceID),
    staleTime: Infinity,
  });

export const useWorkspaceSubscriptions = (workspaceID: string) =>
  useQuery({
    queryKey: [QUERY_KEYS.SUBSCRIPTION_PACKS, workspaceID],
    queryFn: async () => await getSubscriptionPacks(workspaceID),
    staleTime: Infinity,
  });

export const useRecentInvoices = ({
  workspaceID,
  filters,
}: {
  workspaceID: string;
  filters: DateRangeFilter;
}) => {
  return useQuery({
    queryKey: [QUERY_KEYS.INVOICES, workspaceID],
    queryFn: () => getRecentInvoices(workspaceID, { ...filters }),
  });
};

/* TRANSACTIONS */
export const useRecentTransactions = ({
  workspaceID,
  service,
  filters,
  queryKeys,
}: {
  workspaceID: string;
  service: string;
  queryKeys: string[];
  filters: DateRangeFilter;
}) => {
  return useQuery({
    queryKey: [...queryKeys, service, filters, workspaceID],
    queryFn: () =>
      getCollectionLatestTransactions(workspaceID, service, filters),
    staleTime: Infinity,
  });
};

export const useCollectionReports = ({
  workspaceID,
  service,
  filters,
}: {
  workspaceID: string;
  service: string;
  filters: DateRangeFilter;
}) => {
  return useQuery({
    queryKey: [QUERY_KEYS.COLLECTION_REPORTS, service, filters, workspaceID],
    queryFn: () => getCollectionsReport(workspaceID, service, filters),
    staleTime: Infinity,
  });
};

export const useDisbursementsReports = ({
  workspaceID,
  service,
  filters,
}: {
  workspaceID: string;
  service: 'direct' | 'voucher';
  filters: DateRangeFilter & Pagination;
}) => {
  return useQuery({
    queryKey: [QUERY_KEYS.DISBURSEMENTS_REPORTS, service, filters, workspaceID],
    queryFn: () => getBulkAnalyticReports(workspaceID, service, filters),
    staleTime: Infinity,
  });
};

export const useWalletReports = ({
  workspaceID,
  filters,
}: {
  workspaceID: string;
  filters: DateRangeFilter;
}) => {
  return useQuery({
    queryKey: [QUERY_KEYS.WALLET_STATEMENT_REPORTS, filters, workspaceID],
    queryFn: () => getWalletStatementReport(workspaceID, filters),
    staleTime: Infinity,
    refetchOnMount: true,
  });
};
