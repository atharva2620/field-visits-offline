import { createNavigationContainerRef } from '@react-navigation/native';

export type RootTabParamList = {
  Today: undefined;
  Log: { visitId?: string } | undefined;
  Profile: undefined;
  Sync: undefined;
};

/** Shared nav ref so AppHeader (outside Tab.Navigator) can open Sync. */
export const navigationRef = createNavigationContainerRef<RootTabParamList>();

