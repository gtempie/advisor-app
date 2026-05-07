import { init } from '@instantdb/react-native';

// TODO: Replace with your InstantDB App ID from instantdb.com/dash
const APP_ID = '3868d6e0-a3a1-4bc6-95f9-83ace5502572';

export const db = init({ appId: APP_ID });

// Schema namespaces we use
export const SCHEMA = {
  clients: 'clients',
  deals: 'deals',
  activities: 'activities',
  calendarEvents: 'calendarEvents',
  settings: 'settings',
};
