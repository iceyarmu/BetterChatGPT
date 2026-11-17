import { StoreApi, create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChatSlice, createChatSlice } from './chat-slice';
import { ConfigSlice, createConfigSlice } from './config-slice';
import { PromptSlice, createPromptSlice } from './prompt-slice';
import { ToastSlice, createToastSlice } from './toast-slice';
import {
  LocalStorageInterfaceV0ToV1,
  LocalStorageInterfaceV3ToV4,
  LocalStorageInterfaceV4ToV5,
  LocalStorageInterfaceV7oV8,
} from '@type/chat';
import {
  migrateV0,
  migrateV3,
  migrateV4,
  migrateV7,
  migrateV8,
  migrateV10,
  migrateV13,
  fix11,
} from './migrate';

export type StoreState = ChatSlice &
  ConfigSlice &
  PromptSlice &
  ToastSlice;

export type StoreSlice<T> = (
  set: StoreApi<StoreState>['setState'],
  get: StoreApi<StoreState>['getState']
) => T;

export const createPartializedState = (state: StoreState) => ({
  chats: state.chats,
  currentChatIndex: state.currentChatIndex,
  theme: state.theme,
  prompts: state.prompts,
  defaultChatConfig: state.defaultChatConfig,
  defaultSystemMessage: state.defaultSystemMessage,
  hideMenuOptions: state.hideMenuOptions,
  hideSideMenu: state.hideSideMenu,
  folders: state.folders,
  enterToSubmit: state.enterToSubmit,
  markdownMode: state.markdownMode,
  notificationEnabled: state.notificationEnabled,
});

const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...createChatSlice(set, get),
      ...createConfigSlice(set, get),
      ...createPromptSlice(set, get),
      ...createToastSlice(set, get),
    }),
    {
      name: 'free-chat-gpt',
      partialize: (state) => createPartializedState(state),
      version: 14,
      migrate: (persistedState, version) => {
        switch (version) {
          case 0:
            migrateV0(persistedState as LocalStorageInterfaceV0ToV1);
          case 1:
          case 2:
          case 3:
            migrateV3(persistedState as LocalStorageInterfaceV3ToV4);
          case 4:
            migrateV4(persistedState as LocalStorageInterfaceV4ToV5);
          case 5:
          case 6:
          case 7:
            migrateV7(persistedState as LocalStorageInterfaceV7oV8);
          case 8:
            migrateV8(persistedState as LocalStorageInterfaceV7oV8);
          case 9:
          case 10:
            migrateV10(persistedState as LocalStorageInterfaceV7oV8);
          case 11:
          case 12:
          case 13:
            migrateV13(persistedState as LocalStorageInterfaceV7oV8);
            break;
        }
        return persistedState as StoreState;
      },
      onRehydrateStorage: (state) => {
        return (persistedState) => {
          if (persistedState) {
            fix11(persistedState);
          }
        };
      },
    }
  )
);

export default useStore;
