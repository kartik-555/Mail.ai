import { create } from 'zustand';

export interface Email {
  id: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  snippet: string;
  date: string;
  isRead: boolean;
  body?: string;
}

export type ViewState = 'inbox' | 'sent' | 'compose' | 'emailDetail';

interface ComposeState {
  to: string;
  subject: string;
  body: string;
}

interface MailState {
  currentView: ViewState;
  emails: Email[];
  selectedEmail: Email | null;
  searchQuery: string;
  composeState: ComposeState;
  
  // Actions
  setCurrentView: (view: ViewState) => void;
  setEmails: (emails: Email[]) => void;
  setSelectedEmail: (email: Email | null) => void;
  setSearchQuery: (query: string) => void;
  updateComposeState: (updates: Partial<ComposeState>) => void;
  resetComposeState: () => void;
}

const initialComposeState = { to: '', subject: '', body: '' };

export const useMailStore = create<MailState>((set) => ({
  currentView: 'inbox',
  emails: [],
  selectedEmail: null,
  searchQuery: '',
  composeState: initialComposeState,

  setCurrentView: (view) => set({ currentView: view }),
  setEmails: (emails) => set({ emails }),
  setSelectedEmail: (email) => set({ selectedEmail: email, currentView: email ? 'emailDetail' : 'inbox' }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  updateComposeState: (updates) => set((state) => ({ 
    composeState: { ...state.composeState, ...updates } 
  })),
  resetComposeState: () => set({ composeState: initialComposeState }),
}));
